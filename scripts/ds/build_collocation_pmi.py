#!/usr/bin/env python3
"""
Phase DS-1 (Step 3): TOEIC Statistical Collocation Graph (PMI) & FSRS Priority Ranker
- Scans all 40 TOEIC tests (`reading.json` passages & stems + `listening.json` / `dictation.json` full_text)
- Computes unigram & bigram frequencies and Pointwise Mutual Information (PMI):
      PMI(w1, w2) = log2( P(w1, w2) / (P(w1) * P(w2)) )
- Maps corpus frequency + top 3 high-PMI collocations onto all 1,919 FSRS flashcards (`data/toeic/flashcards_lite.json`)
- Outputs non-destructive sidecar: `data/ds/vocab_corpus_stats.json`
"""

import json
import math
import os
import re
from collections import Counter, defaultdict
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(os.getcwd())
DATA_TOEIC = ROOT / "data" / "toeic"
DS_DIR = ROOT / "data" / "ds"
TARGET_SERIES = ["ETS2024", "ETS2026", "HACKER_2", "HACKER_3"]

STOPWORDS = {
    "the", "a", "an", "and", "or", "but", "if", "then", "else", "when", "at", "by", "for", "with",
    "about", "against", "between", "into", "through", "during", "before", "after", "to", "from",
    "in", "out", "on", "off", "over", "under", "of", "is", "am", "are", "was", "were", "be", "been",
    "being", "have", "has", "had", "do", "does", "did", "will", "would", "shall", "should", "can",
    "could", "may", "might", "must", "this", "that", "these", "those", "it", "its", "he", "she",
    "they", "them", "their", "his", "her", "we", "our", "you", "your", "i", "my", "me", "not", "no",
    "as", "so", "than", "too", "very", "just", "there", "here", "who", "which", "what", "where"
}

def tokenize_sentences(text: str) -> list[list[str]]:
    clean = re.sub(r"-{3,}|_{3,}", " ", text or "")
    sents = re.split(r"[.!?\n;]+", clean)
    out = []
    for s in sents:
        words = [w.lower() for w in re.findall(r"[A-Za-z]{2,}", s)]
        if len(words) >= 2:
            out.append(words)
    return out

def stem_variants(word: str) -> list[str]:
    w = word.lower().strip()
    variants = {w}
    if w.endswith("y") and len(w) > 3:
        variants.add(w[:-1] + "ies")
        variants.add(w[:-1] + "ied")
    if w.endswith("e"):
        variants.add(w + "d")
        variants.add(w + "s")
        variants.add(w[:-1] + "ing")
    else:
        variants.add(w + "s")
        variants.add(w + "es")
        variants.add(w + "ed")
        variants.add(w + "ing")
    return list(variants)

def collect_corpus_texts() -> list[str]:
    texts = []
    for series in TARGET_SERIES:
        sdir = DATA_TOEIC / series
        if not sdir.exists():
            continue
        for t in range(1, 11):
            tdir = sdir / f"Test_{t:02d}"
            r_path = tdir / "reading.json"
            if r_path.exists():
                with open(r_path, "r", encoding="utf-8") as f:
                    d = json.load(f)
                for p in d.get("passages", []):
                    if p.get("text"):
                        texts.append(p["text"])
                for q in d.get("questions", []):
                    if q.get("context_sentence"):
                        texts.append(q["context_sentence"])
                    elif q.get("stem"):
                        texts.append(q["stem"])
            d_path = tdir / "dictation.json"
            if d_path.exists():
                with open(d_path, "r", encoding="utf-8") as f:
                    d = json.load(f)
                for tr in d.get("tracks", []):
                    if tr.get("full_text"):
                        texts.append(tr["full_text"])
    return texts

def main():
    DS_DIR.mkdir(parents=True, exist_ok=True)
    texts = collect_corpus_texts()
    print(f"📚 [DS-1.3] Scanning {len(texts)} corpus text blocks for PMI Collocations...")

    unigrams = Counter()
    bigrams = Counter()
    total_tokens = 0
    total_bigrams = 0

    for txt in texts:
        for sent in tokenize_sentences(txt):
            for w in sent:
                unigrams[w] += 1
                total_tokens += 1
            for i in range(len(sent) - 1):
                w1, w2 = sent[i], sent[i + 1]
                # Keep meaningful business collocations (at least both non-stopword, or verb/noun + prep)
                if w1 in STOPWORDS and w2 in STOPWORDS:
                    continue
                if w1 in STOPWORDS or w2 in STOPWORDS:
                    continue
                bigrams[(w1, w2)] += 1
                total_bigrams += 1

    # Compute PMI for bigrams occurring >= 3 times
    word_collocations = defaultdict(list)
    top_global_collocations = []

    for (w1, w2), cnt in bigrams.items():
        if cnt < 3:
            continue
        p_xy = cnt / max(1, total_bigrams)
        p_x = unigrams[w1] / max(1, total_tokens)
        p_y = unigrams[w2] / max(1, total_tokens)
        pmi = math.log2(p_xy / max(1e-12, p_x * p_y))
        # Weighted score balances PMI specificity with corpus frequency
        weighted = round(pmi * math.log2(cnt + 1), 3)
        entry = {"phrase": f"{w1} {w2}", "freq": cnt, "pmi": round(pmi, 2), "score": weighted}
        word_collocations[w1].append(entry)
        word_collocations[w2].append(entry)
        top_global_collocations.append(entry)

    top_global_collocations.sort(key=lambda x: (-x["score"], -x["freq"]))

    # Map onto data/toeic/flashcards_lite.json
    fc_path = DATA_TOEIC / "flashcards_lite.json"
    vocab_stats = {}
    if fc_path.exists():
        with open(fc_path, "r", encoding="utf-8") as f:
            fc_db = json.load(f)
        cards = fc_db.get("flashcards", [])

        raw_freqs = []
        card_records = []
        for c in cards:
            cid = str(c.get("id"))
            word = str(c.get("word") or "").strip()
            w_low = word.lower()
            # Aggregate frequency across inflection variants
            if " " in w_low:
                parts = w_low.split()
                freq = bigrams.get((parts[0], parts[1]), 0) if len(parts) == 2 else 0
                colls = []
            else:
                variants = stem_variants(w_low)
                freq = sum(unigrams.get(v, 0) for v in variants)
                coll_map = {}
                for v in variants:
                    for col in word_collocations.get(v, []):
                        ph = col["phrase"]
                        if ph not in coll_map or col["score"] > coll_map[ph]["score"]:
                            coll_map[ph] = col
                colls = sorted(coll_map.values(), key=lambda x: (-x["score"], -x["freq"]))[:3]

            raw_freqs.append(freq)
            card_records.append((cid, word, freq, colls))

        sorted_freqs = sorted(raw_freqs)
        n_cards = max(1, len(sorted_freqs))
        for cid, word, freq, colls in card_records:
            # Percentile rank (0..100)
            rank_idx = next((i for i, v in enumerate(sorted_freqs) if v >= freq), n_cards - 1)
            pct = round((rank_idx / n_cards) * 100.0, 1)
            tier = "S_CORE_2027" if pct >= 80 else ("A_HIGH_FREQ" if pct >= 45 else "B_STANDARD")
            vocab_stats[cid] = {
                "word": word,
                "toeic_corpus_freq": freq,
                "corpus_percentile": pct,
                "priority_tier": tier,
                "top_collocations": colls,
            }

    out_path = DS_DIR / "vocab_corpus_stats.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(
            {
                "schema_version": "ds1-pmi-v1.0",
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "total_tokens_scanned": total_tokens,
                "total_unique_bigrams": len(bigrams),
                "total_flashcards_ranked": len(vocab_stats),
                "top_200_toeic_collocations": top_global_collocations[:200],
                "flashcards": vocab_stats,
            },
            f,
            ensure_ascii=False,
        )

    size_kb = out_path.stat().st_size / 1024
    print(f"✅ [DS-1.3] Saved {out_path.relative_to(ROOT)} ({size_kb:.1f} KB, {len(vocab_stats)} flashcards ranked)")

if __name__ == "__main__":
    main()
