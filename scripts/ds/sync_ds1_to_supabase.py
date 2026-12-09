#!/usr/bin/env python3
"""
Phase DS-1 Enhancement: Batch Upsert DS-1 Enrichments to Supabase (`pgvector` tables)
Upserts:
  1. `public.ds_question_nlp_features` (from `question_nlp_features.json` + `twin_question_index.json` + optional 384-d `embeddings_pgvector_seed.jsonl`)
  2. `public.ds_vocab_corpus_stats` (from `vocab_corpus_stats.json`)

Usage:
  python scripts/ds/sync_ds1_to_supabase.py --dry-run
  python scripts/ds/sync_ds1_to_supabase.py
"""

import json
import os
import sys
import urllib.request
import urllib.error
from pathlib import Path

ROOT = Path(os.getcwd())
DS_DIR = ROOT / "data" / "ds"
BATCH_SIZE = 200

def load_env_local():
    env_path = ROOT / ".env.local"
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v

def postgrest_upsert(base_url: str, service_key: str, table: str, rows: list[dict], on_conflict: str):
    url = f"{base_url.rstrip('/')}/rest/v1/{table}?on_conflict={on_conflict}"
    data = json.dumps(rows, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={
            "apikey": service_key,
            "Authorization": f"Bearer {service_key}",
            "Content-Type": "application/json",
            "Prefer": "resolution=merge-duplicates,return=minimal",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"HTTP {e.code} on {table}: {body}") from e

def build_payloads():
    nlp_path = DS_DIR / "question_nlp_features.json"
    twin_path = DS_DIR / "twin_question_index.json"
    vocab_path = DS_DIR / "vocab_corpus_stats.json"
    seed_path = DS_DIR / "embeddings_pgvector_seed.jsonl"

    nlp_items = json.loads(nlp_path.read_text(encoding="utf-8")).get("items", {}) if nlp_path.exists() else {}
    twin_idx = json.loads(twin_path.read_text(encoding="utf-8")).get("index", {}) if twin_path.exists() else {}
    vocab_fc = json.loads(vocab_path.read_text(encoding="utf-8")).get("flashcards", {}) if vocab_path.exists() else {}

    vec_map = {}
    if seed_path.exists():
        for line in seed_path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            obj = json.loads(line)
            if obj.get("question_id") and isinstance(obj.get("semantic_vec"), list):
                vec_map[obj["question_id"]] = obj["semantic_vec"]

    q_rows = []
    for qid, m in nlp_items.items():
        tw = twin_idx.get(qid, {})
        row = {
            "question_id": qid,
            "series": m.get("series", "UNKNOWN"),
            "test_num": int(m.get("test", 1)),
            "part": int(m.get("part", 5)),
            "topic_id": m.get("topic_id") or None,
            "word_count": int(m.get("word_count", 0)),
            "dep_tree_depth": int(m.get("dep_tree_depth", 0)),
            "clause_density": float(m.get("clause_density", 0)),
            "sv_distance": int(m.get("sv_distance", 0)),
            "passive_ratio": float(m.get("passive_ratio", 0)),
            "flesch_kincaid_grade": float(m.get("flesch_kincaid_grade", 0)),
            "complexity_score": float(m.get("complexity_score", 0)),
            "pos_signature": m.get("pos_signature") or None,
            "twin_question_ids": tw.get("twins", []),
            "semantic_neighbor_ids": tw.get("semantic_neighbors", []),
        }
        if qid in vec_map:
            row["semantic_vec"] = vec_map[qid]
        q_rows.append(row)

    v_rows = []
    for cid, m in vocab_fc.items():
        try:
            fid = int(cid)
        except ValueError:
            continue
        v_rows.append({
            "flashcard_id": fid,
            "word": m.get("word", ""),
            "toeic_corpus_freq": int(m.get("toeic_corpus_freq", 0)),
            "corpus_percentile": float(m.get("corpus_percentile", 0)),
            "priority_tier": m.get("priority_tier", "B_STANDARD"),
            "top_collocations": m.get("top_collocations", []),
        })

    return q_rows, v_rows, len(vec_map)

def main():
    dry_run = "--dry-run" in sys.argv
    load_env_local()

    q_rows, v_rows, vec_count = build_payloads()
    print(f"🧠 [DS-1 Sync] Prepared {len(q_rows)} NLP question rows ({vec_count} with 384-d vectors) & {len(v_rows)} vocab PMI rows.")

    if dry_run:
        if q_rows:
            print("   Sample question row:", {k: v for k, v in q_rows[0].items() if k != "semantic_vec"})
        if v_rows:
            print("   Sample vocab row:", v_rows[0])
        print("✅ [DS-1 Sync] DRY-RUN PASS (no Supabase writes).")
        return

    base_url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not base_url or not service_key:
        print("❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local")
        sys.exit(1)

    for i in range(0, len(q_rows), BATCH_SIZE):
        chunk = q_rows[i : i + BATCH_SIZE]
        postgrest_upsert(base_url, service_key, "ds_question_nlp_features", chunk, "question_id")
        print(f"   Upserted ds_question_nlp_features: {min(i + BATCH_SIZE, len(q_rows))}/{len(q_rows)}")

    for i in range(0, len(v_rows), BATCH_SIZE):
        chunk = v_rows[i : i + BATCH_SIZE]
        postgrest_upsert(base_url, service_key, "ds_vocab_corpus_stats", chunk, "flashcard_id")
        print(f"   Upserted ds_vocab_corpus_stats: {min(i + BATCH_SIZE, len(v_rows))}/{len(v_rows)}")

    print("🎉 [DS-1 Sync] Completed Supabase pgvector & PMI sync!")

if __name__ == "__main__":
    main()
