#!/usr/bin/env python3
"""
Phase DS-3A (Static): Empirical Q-Matrix & Knowledge Dependency Graph Builder
- Scans all 40 TOEIC tests (`data/toeic/{ETS2024,ETS2026,HACKER_2,HACKER_3}`) + Master Grammar Bank
- Builds a compact Q-Matrix & Prerequisite Graph sidecar (`data/ds/qmatrix_graph_lite.json`):
    * topic_counts: exact question count per `GRM_*` / `VOC_*` / `RC_*` topic
    * cooccurrence_edges: top co-occurring secondary topic weights
    * prerequisite_dag: static prerequisite edges enriched with corpus coverage
    * sample_qids_by_topic: up to 8 representative Part 5/6 IDs per topic
"""

import json
import os
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(os.getcwd())
DATA_TOEIC = ROOT / "data" / "toeic"
DS_DIR = ROOT / "data" / "ds"
TARGET_SERIES = ["ETS2024", "ETS2026", "HACKER_2", "HACKER_3"]

PREREQUISITE_DAG = {
    "GRM_POS_NOUN": [],
    "GRM_POS_VERB": [],
    "GRM_PRON_CASE": ["GRM_POS_NOUN"],
    "GRM_POS_ADJ": ["GRM_POS_NOUN"],
    "GRM_POS_ADV": ["GRM_POS_ADJ", "GRM_POS_VERB"],
    "GRM_VERB_TENSE": ["GRM_POS_VERB"],
    "GRM_VERB_SVA": ["GRM_POS_NOUN", "GRM_POS_VERB"],
    "GRM_PREP_TIME_PLACE": ["GRM_POS_NOUN"],
    "GRM_CONN_PREP_MEANING": ["GRM_POS_NOUN"],
    "GRM_COMP_QUANTIFIER": ["GRM_POS_NOUN"],
    "GRM_VERB_PASSIVE": ["GRM_VERB_TENSE", "GRM_POS_VERB"],
    "GRM_VERB_INFINITIVE_GERUND": ["GRM_POS_VERB", "GRM_POS_NOUN"],
    "GRM_PRON_RELATIVE": ["GRM_PRON_CASE", "GRM_POS_NOUN"],
    "GRM_REL_CLAUSE": ["GRM_PRON_CASE", "GRM_POS_NOUN"],
    "GRM_CONN_PREP_VS_CONJ": ["GRM_POS_NOUN", "GRM_POS_VERB"],
    "GRM_CONN_CORRELATIVE_COORD": ["GRM_POS_NOUN", "GRM_POS_ADJ"],
    "GRM_MOD_COMPARISON": ["GRM_POS_ADJ", "GRM_POS_ADV"],
    "GRM_VERB_PARTICIPLE": ["GRM_VERB_PASSIVE", "GRM_PRON_RELATIVE", "GRM_POS_ADJ"],
    "GRM_MOD_CONDITIONAL": ["GRM_VERB_TENSE", "GRM_POS_VERB"],
    "GRM_COND_INVERSION": ["GRM_MOD_CONDITIONAL", "GRM_VERB_TENSE"],
    "GRM_CONN_TRANSITION": ["GRM_CONN_PREP_VS_CONJ"],
}

def main():
    DS_DIR.mkdir(parents=True, exist_ok=True)
    topic_counts = Counter()
    cooccur = Counter()
    sample_qids = defaultdict(list)
    seen_qids = set()

    def ingest_question(q):
        qid = q.get("id")
        if not qid or qid in seen_qids:
            return
        seen_qids.add(qid)
        primary = str(q.get("primary_grammar_topic_id") or "").strip().upper()
        if not primary:
            return
        topic_counts[primary] += 1
        if int(q.get("part") or 0) in (5, 6) and len(sample_qids[primary]) < 8:
            sample_qids[primary].append(qid)
        secs = q.get("secondary_topic_ids") or []
        if isinstance(secs, list):
            for s in secs:
                sc = str(s or "").strip().upper()
                if sc and sc != primary:
                    pair = tuple(sorted([primary, sc]))
                    cooccur[pair] += 1

    for series in TARGET_SERIES:
        sdir = DATA_TOEIC / series
        if not sdir.exists():
            continue
        for t in range(1, 11):
            r_path = sdir / f"Test_{t:02d}" / "reading.json"
            if not r_path.exists():
                continue
            data = json.loads(r_path.read_text(encoding="utf-8"))
            for q in data.get("questions", []):
                ingest_question(q)

    master_path = DATA_TOEIC / "ets_toeic_ai_grammar_master.json"
    if master_path.exists():
        master = json.loads(master_path.read_text(encoding="utf-8"))
        for q in master.get("part5_part6_grammar_bank", []):
            ingest_question(q)

    top_edges = [
        {"a": a, "b": b, "weight": w}
        for (a, b), w in cooccur.most_common(60)
        if w >= 2
    ]

    out = {
        "schema_version": "ds3a-qmatrix-v1.0",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_questions_mapped": len(seen_qids),
        "total_unique_topics": len(topic_counts),
        "topic_counts": dict(topic_counts.most_common()),
        "prerequisite_dag": PREREQUISITE_DAG,
        "cooccurrence_edges": top_edges,
        "sample_qids_by_topic": dict(sample_qids),
    }

    out_path = DS_DIR / "qmatrix_graph_lite.json"
    out_path.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    sz = out_path.stat().st_size / 1024
    print(f"✅ [DS-3A] Saved {out_path.relative_to(ROOT)} ({sz:.1f} KB, {len(seen_qids)} Qs, {len(topic_counts)} topics)")

if __name__ == "__main__":
    main()
