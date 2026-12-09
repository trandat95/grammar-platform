#!/usr/bin/env python3
"""
Phase DS-1 (Step 2): Dual-Space Embeddings & Structural Twin Drilling Index
- Space 1 (Structural): Embeds `pos_signature` (content-masked POS + function words) via
  TF-IDF word n-grams (1,3) -> finds grammatical "Twin Questions" with identical trap structure
  but completely different vocabulary.
- Space 2 (Semantic): Embeds raw question stems using `sentence-transformers` (`all-MiniLM-L6-v2`, 384-d)
  with automatic TF-IDF + TruncatedSVD fallback if sentence-transformers is not installed.
- Outputs:
    1. `data/ds/twin_question_index.json` (lightweight O(1) lookup for Web Twin Drilling)
    2. `data/ds/embeddings_pgvector_seed.jsonl` (optional batch upload to Supabase `pgvector`)
"""

import json
import os
from pathlib import Path
from datetime import datetime, timezone
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.preprocessing import normalize

ROOT = Path(os.getcwd())
DATA_TOEIC = ROOT / "data" / "toeic"
DS_DIR = ROOT / "data" / "ds"
NLP_PATH = DS_DIR / "question_nlp_features.json"
TARGET_SERIES = ["ETS2024", "ETS2026", "HACKER_2", "HACKER_3"]

def load_stems() -> dict:
    stems = {}
    for series in TARGET_SERIES:
        sdir = DATA_TOEIC / series
        if not sdir.exists():
            continue
        for t in range(1, 11):
            r_path = sdir / f"Test_{t:02d}" / "reading.json"
            if not r_path.exists():
                continue
            with open(r_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            for q in data.get("questions", []):
                qid = q.get("id")
                if qid:
                    stems[qid] = (q.get("context_sentence") or q.get("stem") or "").strip()
    return stems

def compute_semantic_vectors(texts: list[str]) -> tuple[np.ndarray, str]:
    try:
        from sentence_transformers import SentenceTransformer
        model_name = "all-MiniLM-L6-v2"
        print(f"🧠 Loading SentenceTransformer: {model_name} ...")
        model = SentenceTransformer(model_name)
        vecs = model.encode(texts, batch_size=64, show_progress_bar=False, normalize_embeddings=True)
        return np.asarray(vecs, dtype=np.float32), model_name
    except Exception as exc:
        print(f"⚠️  sentence-transformers unavailable ({exc}). Using TF-IDF + SVD(128) semantic fallback.")
        vec = TfidfVectorizer(ngram_range=(1, 2), max_features=8000, stop_words="english")
        X = vec.fit_transform(texts)
        n_comp = min(128, max(2, min(X.shape) - 1))
        svd = TruncatedSVD(n_components=n_comp, random_state=42)
        Z = normalize(svd.fit_transform(X))
        return np.asarray(Z, dtype=np.float32), f"tfidf_svd_{n_comp}"

def main():
    if not NLP_PATH.exists():
        raise FileNotFoundError("Missing data/ds/question_nlp_features.json. Run extract_nlp_features.py first.")

    with open(NLP_PATH, "r", encoding="utf-8") as f:
        nlp_db = json.load(f)

    items = nlp_db.get("items", {})
    stems_map = load_stems()

    # Focus Twin Drilling on Part 5 & Part 6 grammar/cloze questions
    target_ids = [
        qid for qid, meta in items.items()
        if int(meta.get("part") or 0) in (5, 6) and meta.get("pos_signature")
    ]
    print(f"🧬 [DS-1.2] Building Dual-Space Index for {len(target_ids)} Part 5 & Part 6 questions...")

    if len(target_ids) < 2:
        print("⚠️  Not enough Part 5/6 questions to build index.")
        return

    pos_corpus = [items[qid]["pos_signature"] for qid in target_ids]
    sem_corpus = [stems_map.get(qid, "") or items[qid]["pos_signature"] for qid in target_ids]

    # 1. Structural Space (POS + function-word 1-3 grams)
    struct_vec = TfidfVectorizer(
        lowercase=False,
        token_pattern=r"\[?[A-Za-z0-9_:]+\]?",
        ngram_range=(1, 3),
        max_features=12000,
    )
    S_mat = normalize(struct_vec.fit_transform(pos_corpus))

    # 2. Semantic Space
    E_mat, sem_engine = compute_semantic_vectors(sem_corpus)

    # Compute chunked cosine similarity to keep RAM low
    top_k = 5
    twin_index = {}
    batch_size = 500
    n = len(target_ids)

    for start in range(0, n, batch_size):
        end = min(n, start + batch_size)
        s_sim = (S_mat[start:end] @ S_mat.T).toarray()
        e_sim = E_mat[start:end] @ E_mat.T

        for local_i in range(end - start):
            global_i = start + local_i
            qid = target_ids[global_i]
            q_meta = items[qid]
            q_topic = q_meta.get("topic_id", "")

            # Structural twins: High structural similarity, penalize exact same lexical copy (>0.92 semantic)
            # and boost matching primary_grammar_topic_id
            scores = s_sim[local_i].copy()
            scores[global_i] = -1.0

            # Exclude near-identical duplicates & prefer different vocabulary
            sem_row = e_sim[local_i]
            scores[sem_row > 0.90] -= 0.5

            # Boost same grammar topic slightly (+0.18) so twins stay pedagogically accurate
            if q_topic:
                for j in np.argpartition(scores, -30)[-30:]:
                    if items[target_ids[j]].get("topic_id") == q_topic:
                        scores[j] += 0.18

            top_struct_idx = np.argsort(scores)[::-1][:top_k]
            twins = [
                {
                    "id": target_ids[j],
                    "struct_sim": round(float(s_sim[local_i, j]), 3),
                    "sem_sim": round(float(sem_row[j]), 3),
                }
                for j in top_struct_idx
                if scores[j] > 0.1
            ]

            # Semantic neighbors (top 3 same workplace context)
            sem_scores = sem_row.copy()
            sem_scores[global_i] = -1.0
            top_sem_idx = np.argsort(sem_scores)[::-1][:3]
            sem_neighbors = [target_ids[j] for j in top_sem_idx if sem_scores[j] > 0.25]

            twin_index[qid] = {
                "twins": [t["id"] for t in twins],
                "twin_scores": twins,
                "semantic_neighbors": sem_neighbors,
            }

    out_path = DS_DIR / "twin_question_index.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(
            {
                "schema_version": "ds1-dual-space-v1.0",
                "semantic_engine": sem_engine,
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "total_indexed": len(twin_index),
                "index": twin_index,
            },
            f,
            ensure_ascii=False,
        )

    # Export JSONL for Supabase pgvector batch upsert if 384-d neural embeddings were generated
    if E_mat.shape[1] == 384:
        seed_path = DS_DIR / "embeddings_pgvector_seed.jsonl"
        with open(seed_path, "w", encoding="utf-8") as f:
            for i, qid in enumerate(target_ids):
                row = {
                    "question_id": qid,
                    "semantic_vec": [round(float(x), 5) for x in E_mat[i]],
                    "twin_question_ids": twin_index[qid]["twins"],
                }
                f.write(json.dumps(row) + "\n")
        print(f"📦 [DS-1.2] Exported 384-d pgvector seed: {seed_path.relative_to(ROOT)}")

    size_kb = out_path.stat().st_size / 1024
    print(f"✅ [DS-1.2] Saved {out_path.relative_to(ROOT)} ({size_kb:.1f} KB, {len(twin_index)} indexed)")

if __name__ == "__main__":
    main()
