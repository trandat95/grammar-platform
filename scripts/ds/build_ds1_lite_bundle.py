#!/usr/bin/env python3
"""
Phase DS-1 Enhancement (Step 4): Build Ultra-Lite Runtime Sidecar Indexes
Compresses the 2.88 MB full DS-1 JSON artifacts into compact runtime-optimized sidecars
so Serverless / API routes stay fast and lightweight (~70% smaller):
  1. data/ds/nlp_complexity_lite.json     -> { id: [complexity, dep_depth, sv_dist, clause_density, fk_grade] }
  2. data/ds/twin_question_index_lite.json -> { id: [twin1, twin2, twin3, twin4, twin5] }
  3. data/ds/vocab_corpus_stats_lite.json  -> { id: { f, p, t, c: [[phrase, freq, pmi], ...] } }
"""

import json
import os
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(os.getcwd())
DS_DIR = ROOT / "data" / "ds"

TIER_CODE = {
    "S_CORE_2027": "S",
    "A_HIGH_FREQ": "A",
    "B_STANDARD": "B",
}

def main():
    nlp_path = DS_DIR / "question_nlp_features.json"
    twin_path = DS_DIR / "twin_question_index.json"
    vocab_path = DS_DIR / "vocab_corpus_stats.json"

    total_before = 0
    total_after = 0

    # 1. NLP Complexity Lite
    if nlp_path.exists():
        total_before += nlp_path.stat().st_size
        with open(nlp_path, "r", encoding="utf-8") as f:
            nlp = json.load(f)
        lite_items = {}
        for qid, m in nlp.get("items", {}).items():
            # [complexity_score, dep_tree_depth, sv_distance, clause_density, flesch_kincaid_grade]
            lite_items[qid] = [
                round(float(m.get("complexity_score", 0)), 1),
                int(m.get("dep_tree_depth", 0)),
                int(m.get("sv_distance", 0)),
                round(float(m.get("clause_density", 0)), 2),
                round(float(m.get("flesch_kincaid_grade", 0)), 1),
            ]
        out_nlp = DS_DIR / "nlp_complexity_lite.json"
        with open(out_nlp, "w", encoding="utf-8") as f:
            json.dump(
                {
                    "v": "ds1-lite-1",
                    "engine": nlp.get("engine", "unknown"),
                    "n": len(lite_items),
                    "fields": ["complexity", "dep_depth", "sv_dist", "clause_density", "fk_grade"],
                    "d": lite_items,
                },
                f,
                separators=(",", ":"),
                ensure_ascii=False,
            )
        sz = out_nlp.stat().st_size
        total_after += sz
        print(f"✅ [DS-1 Lite] {out_nlp.name}: {nlp_path.stat().st_size/1024:.1f} KB -> {sz/1024:.1f} KB ({len(lite_items)} items)")

    # 2. Twin Question Index Lite
    if twin_path.exists():
        total_before += twin_path.stat().st_size
        with open(twin_path, "r", encoding="utf-8") as f:
            tw = json.load(f)
        lite_twins = {}
        for qid, entry in tw.get("index", {}).items():
            tlist = entry.get("twins", [])
            if tlist:
                lite_twins[qid] = tlist[:5]
        out_tw = DS_DIR / "twin_question_index_lite.json"
        with open(out_tw, "w", encoding="utf-8") as f:
            json.dump(
                {
                    "v": "ds1-lite-1",
                    "engine": tw.get("semantic_engine", "unknown"),
                    "n": len(lite_twins),
                    "d": lite_twins,
                },
                f,
                separators=(",", ":"),
                ensure_ascii=False,
            )
        sz = out_tw.stat().st_size
        total_after += sz
        print(f"✅ [DS-1 Lite] {out_tw.name}: {twin_path.stat().st_size/1024:.1f} KB -> {sz/1024:.1f} KB ({len(lite_twins)} items)")

    # 3. Vocab Corpus Stats Lite
    if vocab_path.exists():
        total_before += vocab_path.stat().st_size
        with open(vocab_path, "r", encoding="utf-8") as f:
            vb = json.load(f)
        lite_fc = {}
        for cid, m in vb.get("flashcards", {}).items():
            colls = [
                [c["phrase"], int(c["freq"]), round(float(c["pmi"]), 1)]
                for c in m.get("top_collocations", [])[:3]
            ]
            lite_fc[cid] = {
                "f": int(m.get("toeic_corpus_freq", 0)),
                "p": round(float(m.get("corpus_percentile", 0)), 1),
                "t": TIER_CODE.get(m.get("priority_tier", "B_STANDARD"), "B"),
                "c": colls,
            }
        top_colls = [
            [c["phrase"], int(c["freq"]), round(float(c["pmi"]), 1)]
            for c in vb.get("top_200_toeic_collocations", [])[:100]
        ]
        out_vb = DS_DIR / "vocab_corpus_stats_lite.json"
        with open(out_vb, "w", encoding="utf-8") as f:
            json.dump(
                {
                    "v": "ds1-lite-1",
                    "generated_at": datetime.now(timezone.utc).isoformat(),
                    "n": len(lite_fc),
                    "top100": top_colls,
                    "d": lite_fc,
                },
                f,
                separators=(",", ":"),
                ensure_ascii=False,
            )
        sz = out_vb.stat().st_size
        total_after += sz
        print(f"✅ [DS-1 Lite] {out_vb.name}: {vocab_path.stat().st_size/1024:.1f} KB -> {sz/1024:.1f} KB ({len(lite_fc)} flashcards)")

    if total_before > 0:
        reduction = (1.0 - (total_after / total_before)) * 100.0
        print(f"\n📦 [DS-1 Lite Summary] Total: {total_before/1024:.1f} KB -> {total_after/1024:.1f} KB (-{reduction:.1f}% size reduction)")

if __name__ == "__main__":
    main()
