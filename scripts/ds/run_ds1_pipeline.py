#!/usr/bin/env python3
"""
Phase DS-1 Master Runner: Executes all 4 NLP Data Science pipelines sequentially.
Usage:
    python scripts/ds/run_ds1_pipeline.py
"""

import subprocess
import sys

SCRIPTS = [
    "scripts/ds/extract_nlp_features.py",
    "scripts/ds/build_dual_embeddings.py",
    "scripts/ds/build_collocation_pmi.py",
    "scripts/ds/build_ds1_lite_bundle.py",
]

def main():
    print("🚀 Starting Phase DS-1: NLP Features, Dual-Space Embeddings, PMI Collocations & Lite Bundle\n")
    for s in SCRIPTS:
        print("============================================================")
        print(f"▶️  Running {s} ...")
        print("============================================================")
        res = subprocess.run([sys.executable, s], check=False)
        if res.returncode != 0:
            print(f"❌ Step failed: {s} (exit {res.returncode})")
            sys.exit(res.returncode)
        print()
    print("🎉 [DS-1] ALL 4 DATA SCIENCE PIPELINES COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    main()
