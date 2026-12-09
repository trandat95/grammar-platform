#!/usr/bin/env python3
"""
Phase DS-1 (Step 1): Syntactic Complexity & Structural Masking Extractor
- Scans all 40 TOEIC tests in `data/toeic/{ETS2024,ETS2026,HACKER_2,HACKER_3}` + Master Grammar Bank
- Extracts quantitative linguistic features:
    * word_count, avg_word_len, flesch_kincaid_grade
    * dep_tree_depth, clause_density, sv_distance, passive_ratio
    * pos_signature (content-masked structural template for Twin Drilling)
- Uses spaCy (`en_core_web_trf` or `en_core_web_sm`) when available, with a deterministic
  zero-crash linguistic heuristic fallback if spaCy models are not installed yet.
- Outputs non-destructive sidecar: `data/ds/question_nlp_features.json`
"""

import json
import math
import os
import re
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(os.getcwd())
DATA_TOEIC = ROOT / "data" / "toeic"
OUT_DIR = ROOT / "data" / "ds"
TARGET_SERIES = ["ETS2024", "ETS2026", "HACKER_2", "HACKER_3"]

FUNCTION_WORDS = {
    "a", "an", "the", "this", "that", "these", "those", "my", "your", "his", "her", "its", "our", "their",
    "in", "on", "at", "by", "for", "with", "about", "against", "between", "into", "through", "during",
    "before", "after", "above", "below", "to", "from", "up", "down", "of", "off", "over", "under", "within",
    "throughout", "without", "despite", "regarding", "concerning", "due", "owing", "because",
    "and", "but", "or", "nor", "so", "yet", "although", "though", "even", "while", "whereas", "unless",
    "until", "since", "when", "whenever", "if", "whether", "as", "than", "once", "provided",
    "who", "whom", "whose", "which", "where", "why", "how",
    "is", "am", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did",
    "will", "would", "shall", "should", "can", "could", "may", "might", "must",
    "not", "no", "never", "very", "more", "most", "much", "many", "few", "little", "some", "any", "each", "every", "all", "both", "either", "neither"
}

SUBORDINATORS = {"although", "though", "because", "since", "unless", "until", "while", "whereas", "if", "when", "whenever", "before", "after", "which", "who", "whom", "whose", "that", "where"}

def load_spacy_model():
    try:
        import spacy
        for model_name in ("en_core_web_trf", "en_core_web_sm"):
            try:
                nlp = spacy.load(model_name)
                print(f"✅ Loaded spaCy model: {model_name}")
                return nlp, model_name
            except Exception:
                continue
        print("⚠️  spaCy installed but no English model found. Run: python -m spacy download en_core_web_sm")
    except ImportError:
        print("⚠️  spaCy not installed. Using deterministic heuristic NLP extractor (install spaCy for full dependency trees).")
    return None, "heuristic_v1"

def count_syllables(word: str) -> int:
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return 1
    if len(w) <= 3:
        return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w)
    w = re.sub(r"^y", "", w)
    vowels = re.findall(r"[aeiouy]{1,2}", w)
    return max(1, len(vowels))

def flesch_kincaid_grade(text: str) -> float:
    clean = re.sub(r"-{3,}|_{3,}", "blank", text)
    sentences = [s.strip() for s in re.split(r"[.!?]+", clean) if s.strip()]
    words = re.findall(r"[A-Za-z]+", clean)
    if not sentences or not words:
        return 0.0
    syllables = sum(count_syllables(w) for w in words)
    fk = 0.39 * (len(words) / len(sentences)) + 11.8 * (syllables / len(words)) - 15.59
    return round(max(0.0, fk), 2)

def heuristic_pos_tag(token: str) -> str:
    low = token.lower()
    if low == "__blank__":
        return "[BLANK]"
    if low in FUNCTION_WORDS:
        return low.upper()
    if re.match(r"^\d+([.,]\d+)?%?$", token):
        return "[NUM]"
    if re.search(r"(tion|sion|ment|ness|ity|ance|ence|ship|ism|ist)$", low):
        return "[NOUN]"
    if re.search(r"(ly)$", low) and len(low) > 4:
        return "[ADV]"
    if re.search(r"(able|ible|ous|ive|ful|less|al|ic|ent|ant)$", low) and len(low) > 4:
        return "[ADJ]"
    if re.search(r"(ing)$", low) and len(low) > 4:
        return "[VBG]"
    if re.search(r"(ed)$", low) and len(low) > 3:
        return "[VBD_VBN]"
    if token[0].isupper():
        return "[PROPN]"
    return "[CONTENT]"

def extract_features_heuristic(text: str) -> dict:
    norm = re.sub(r"-{3,}|_{3,}", " __BLANK__ ", text or "")
    tokens = re.findall(r"__BLANK__|[A-Za-z0-9'-]+|[.,;:]", norm)
    word_tokens = [t for t in tokens if re.match(r"^[A-Za-z0-9'-]+$|^__BLANK__$", t)]
    low_words = [t.lower() for t in word_tokens]

    sub_count = sum(1 for w in low_words if w in SUBORDINATORS)
    comma_count = tokens.count(",")
    clause_est = 1 + sub_count + (comma_count // 2)
    word_count = max(1, len(word_tokens))
    clause_density = round(clause_est / (word_count / 10.0), 3)

    # Passive heuristic: be-verb followed within 2 tokens by -ed/-en
    be_verbs = {"is", "are", "was", "were", "be", "been", "being"}
    passive_hits = 0
    for i, w in enumerate(low_words):
        if w in be_verbs:
            window = low_words[i + 1 : i + 3]
            if any(re.search(r"(ed|en|wn|nt|ld)$", x) and x not in FUNCTION_WORDS for x in window):
                passive_hits += 1

    # Structural POS signature
    pos_sig = " ".join(heuristic_pos_tag(t) for t in word_tokens)

    # Approximate dependency depth from clause & preposition nesting
    prep_count = sum(1 for w in low_words if w in {"of", "in", "on", "at", "for", "with", "to", "from", "by", "during", "through"})
    dep_depth_est = min(12, 2 + sub_count * 2 + min(4, prep_count))

    return {
        "word_count": len(word_tokens),
        "dep_tree_depth": dep_depth_est,
        "clause_density": clause_density,
        "sv_distance": min(12, 1 + prep_count),
        "passive_ratio": round(min(1.0, passive_hits / max(1, clause_est)), 3),
        "flesch_kincaid_grade": flesch_kincaid_grade(text or ""),
        "pos_signature": pos_sig,
    }

def tree_depth(token) -> int:
    children = list(token.children)
    if not children:
        return 1
    return 1 + max(tree_depth(c) for c in children)

def extract_features_spacy(nlp, text: str) -> dict:
    norm = re.sub(r"-{3,}|_{3,}", " BLANKTOKEN ", text or "")
    doc = nlp(norm)
    word_tokens = [t for t in doc if not t.is_space and not t.is_punct]
    word_count = max(1, len(word_tokens))

    roots = [t for t in doc if t.head == t]
    dep_depth = max((tree_depth(r) for r in roots), default=1)

    clause_deps = {"advcl", "acl", "relcl", "ccomp", "xcomp", "csubj"}
    clauses = 1 + sum(1 for t in doc if t.dep_ in clause_deps)
    clause_density = round(clauses / (word_count / 10.0), 3)

    # Subject-Verb distance
    sv_distances = [abs(t.i - t.head.i) for t in doc if t.dep_ in {"nsubj", "nsubjpass", "csubj"}]
    sv_distance = max(sv_distances) if sv_distances else 1

    # Passive ratio
    passive_hits = sum(1 for t in doc if t.dep_ in {"auxpass", "nsubjpass"})
    passive_ratio = round(min(1.0, (passive_hits / 2.0) / max(1, clauses)), 3)

    # Structural POS signature: keep function words + blank, mask content words to POS+TAG
    sig_parts = []
    for t in word_tokens:
        if t.text == "BLANKTOKEN":
            sig_parts.append("[BLANK]")
        elif t.lower_ in FUNCTION_WORDS:
            sig_parts.append(t.lower_.upper())
        else:
            sig_parts.append(f"[{t.pos_}:{t.tag_}]")

    return {
        "word_count": len(word_tokens),
        "dep_tree_depth": int(dep_depth),
        "clause_density": clause_density,
        "sv_distance": int(sv_distance),
        "passive_ratio": passive_ratio,
        "flesch_kincaid_grade": flesch_kincaid_grade(text or ""),
        "pos_signature": " ".join(sig_parts),
    }

def collect_questions() -> dict:
    questions = {}
    for series in TARGET_SERIES:
        series_dir = DATA_TOEIC / series
        if not series_dir.exists():
            continue
        for t in range(1, 11):
            r_path = series_dir / f"Test_{t:02d}" / "reading.json"
            if not r_path.exists():
                continue
            with open(r_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            passages_by_id = {p.get("id"): p.get("text", "") for p in data.get("passages", [])}
            for q in data.get("questions", []):
                qid = q.get("id")
                if not qid:
                    continue
                part = int(q.get("part") or 5)
                stem = (q.get("context_sentence") or q.get("stem") or "").strip()
                if part == 7 and q.get("passage_id") and not stem:
                    stem = passages_by_id.get(q.get("passage_id"), "")[:500]
                questions[qid] = {
                    "id": qid,
                    "series": series,
                    "test": t,
                    "part": part,
                    "primary_grammar_topic_id": q.get("primary_grammar_topic_id") or "",
                    "stem": stem,
                    "passage_text": passages_by_id.get(q.get("passage_id"), "") if part in (6, 7) else "",
                }

    # Also include Master Grammar Bank items if any are not in reading.json
    master_path = DATA_TOEIC / "ets_toeic_ai_grammar_master.json"
    if master_path.exists():
        with open(master_path, "r", encoding="utf-8") as f:
            master = json.load(f)
        for q in master.get("part5_part6_grammar_bank", []):
            qid = q.get("id")
            if qid and qid not in questions:
                questions[qid] = {
                    "id": qid,
                    "series": q.get("series") or "MASTER",
                    "test": int(q.get("test") or 0),
                    "part": int(q.get("part") or 5),
                    "primary_grammar_topic_id": q.get("primary_grammar_topic_id") or "",
                    "stem": (q.get("context_sentence") or q.get("stem") or "").strip(),
                    "passage_text": "",
                }
    return questions

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    nlp, engine_name = load_spacy_model()
    questions = collect_questions()
    print(f"🔍 [DS-1.1] Collected {len(questions)} reading/grammar questions across {TARGET_SERIES}")

    features_out = {}
    depths = []
    fk_scores = []

    for idx, (qid, q) in enumerate(questions.items(), start=1):
        text = q["stem"] or q["passage_text"][:400]
        if nlp is not None:
            feats = extract_features_spacy(nlp, text)
        else:
            feats = extract_features_heuristic(text)

        # Complexity composite index (0..100) for adaptive UI / difficulty analytics
        complexity_score = round(
            min(
                100.0,
                feats["dep_tree_depth"] * 4.5
                + feats["clause_density"] * 12.0
                + feats["sv_distance"] * 2.5
                + feats["flesch_kincaid_grade"] * 2.2
                + feats["passive_ratio"] * 10.0,
            ),
            1,
        )

        features_out[qid] = {
            "series": q["series"],
            "test": q["test"],
            "part": q["part"],
            "topic_id": q["primary_grammar_topic_id"],
            "complexity_score": complexity_score,
            **feats,
        }
        depths.append(feats["dep_tree_depth"])
        fk_scores.append(feats["flesch_kincaid_grade"])

        if idx % 1000 == 0:
            print(f"   ... processed {idx}/{len(questions)} questions")

    payload = {
        "schema_version": "ds1-nlp-v1.0",
        "engine": engine_name,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_questions": len(features_out),
        "summary": {
            "avg_dep_tree_depth": round(sum(depths) / max(1, len(depths)), 2),
            "avg_flesch_kincaid": round(sum(fk_scores) / max(1, len(fk_scores)), 2),
        },
        "items": features_out,
    }

    out_path = OUT_DIR / "question_nlp_features.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)

    size_kb = out_path.stat().st_size / 1024
    print(f"✅ [DS-1.1] Saved {out_path.relative_to(ROOT)} ({size_kb:.1f} KB, {len(features_out)} items)")

if __name__ == "__main__":
    main()
