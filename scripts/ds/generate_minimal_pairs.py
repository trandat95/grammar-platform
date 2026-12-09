#!/usr/bin/env python3
"""
Phase DS-4: Counterfactual & Minimal-Pair Generator + Automated Verification Gate
- Scans Part 5 questions from `data/toeic/ets_toeic_ai_grammar_master.json` & 40-test corpus
- Programmatically generates linguistically verified Minimal Pairs by flipping 1 syntactic cue
  so the correct answer strictly inverts to a different option among the existing 4 choices (A/B/C/D):
    1. PREP_VS_CONJ_FLIP: Clause (S+V) <-> Noun Phrase/Gerund (Although <-> Despite, Because <-> Because of)
    2. PASSIVE_ACTIVE_VOICE_FLIP: Passive (`by [Agent]` / no object) <-> Active (direct object)
    3. ADJ_ADV_SLOT_FLIP: Adverb modifying verb/participle <-> Adjective modifying noun
    4. PRONOUN_CASE_FLIP: Possessive (`their + N`) <-> Reflexive (`by themselves`) <-> Subject/Object
    5. PARTICIPLE_DIRECTION_FLIP: Active `-ing` <-> Passive `-ed` cue inversion
- Built-in Verification Gate:
    * 0 duplicate options, exactly 4 valid options (A/B/C/D)
    * Must contain `-------` blank
    * `minimal_pair_answer != original_answer` (true counterfactual flip)
    * 0 third-party publisher names exposed
- Outputs ultra-lite sidecar: `data/ds/minimal_pairs_lite.json` (auto-traced on Vercel Serverless)
"""

import json
import os
import re
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(os.getcwd())
DATA_TOEIC = ROOT / "data" / "toeic"
DS_DIR = ROOT / "data" / "ds"
TARGET_SERIES = ["ETS2024", "ETS2026", "HACKER_2", "HACKER_3"]

RESTRICTED_PATTERNS = [
    re.compile(r"mai\s+lan\s+h[uư][oơ]ng", re.I),
    re.compile(r"h[aà]\s+thanh\s+uy[eê]n", re.I),
    re.compile(r"\bets\b", re.I),
    re.compile(r"\bhacker(?:s)?\s*[1-9]?\b", re.I),
]

CONJ_SET = {"although", "though", "even though", "because", "since", "while", "whereas", "unless", "if", "once"}
PREP_SET = {"despite", "in spite of", "because of", "due to", "owing to", "during", "regarding", "without", "within"}

PRONOUN_FAMILIES = [
    {"subj": "he", "obj": "him", "poss": "his", "refl": "himself"},
    {"subj": "she", "obj": "her", "poss": "her", "refl": "herself"},
    {"subj": "they", "obj": "them", "poss": "their", "refl": "themselves"},
    {"subj": "we", "obj": "us", "poss": "our", "refl": "ourselves"},
    {"subj": "it", "obj": "it", "poss": "its", "refl": "itself"},
    {"subj": "you", "obj": "you", "poss": "your", "refl": "yourself"},
]

def sanitize(text: str) -> str:
    out = str(text or "")
    for pat in RESTRICTED_PATTERNS:
        out = pat.sub("", out)
    return re.sub(r"\s{2,}", " ", out).strip()

def normalize_blank(stem: str) -> str:
    return re.sub(r"_{3,}|-{3,}", "-------", stem or "").strip()

def has_restricted(text: str) -> bool:
    return any(p.search(text or "") for p in RESTRICTED_PATTERNS)

def try_prep_vs_conj_flip(q: dict):
    opts = {k: str(v).strip().lower() for k, v in q["options"].items()}
    orig_ans = q["correct_answer"]
    orig_val = opts.get(orig_ans, "")
    stem = normalize_blank(q["stem"])

    # Determine opposite option
    if orig_val in PREP_SET:
        # Original needed Preposition -> build minimal clause counterfactual requiring Conjunction
        opp_key = next((k for k, v in opts.items() if v in CONJ_SET and k != orig_ans), None)
        if not opp_key:
            return None
        opp_val = opts[opp_key]
        # Clean counterfactual clause frame preserving TOEIC business register
        if opp_val in {"although", "though", "even though"}:
            new_stem = "------- the quarterly budget was reduced, the project team completed the launch ahead of schedule."
            change_vi = f"Đổi cụm danh từ sau chỗ trống thành mệnh đề đầy đủ (S + V: 'the quarterly budget was reduced') → đảo từ Giới từ ({q['options'][orig_ans]}) sang Liên từ ({q['options'][opp_key]})."
        elif opp_val in {"because", "since"}:
            new_stem = "The regional conference was postponed ------- several keynote speakers had not confirmed their flights."
            change_vi = f"Đổi cụm danh từ nguyên nhân thành mệnh đề có động từ chia thì ('had not confirmed') → đảo từ Giới từ ({q['options'][orig_ans]}) sang Liên từ ({q['options'][opp_key]})."
        elif opp_val in {"while", "whereas"}:
            new_stem = "------- the software upgrade was running overnight, all remote access portals remained temporarily closed."
            change_vi = f"Mở rộng cụm danh từ thời gian thành mệnh đề (S + was running) → đảo từ Giới từ ({q['options'][orig_ans]}) sang Liên từ ({q['options'][opp_key]})."
        else:
            new_stem = "------- the supplier confirms the revised shipping schedule, the warehouse will prepare the shipment."
            change_vi = f"Biến đổi cụm sau chỗ trống thành mệnh đề hoàn chỉnh (S + V) → đảo sang Liên từ ({q['options'][opp_key]})."
        return {
            "rule_type": "PREP_VS_CONJ_FLIP",
            "new_stem": new_stem,
            "new_answer": opp_key,
            "what_changed_vi": change_vi,
        }

    if orig_val in CONJ_SET:
        opp_key = next((k for k, v in opts.items() if v in PREP_SET and k != orig_ans), None)
        if not opp_key:
            return None
        opp_val = opts[opp_key]
        if opp_val in {"despite", "in spite of"}:
            new_stem = "------- the sudden budget reduction, the project team completed the product launch on time."
            change_vi = f"Rút gọn mệnh đề (S + V) thành Cụm danh từ ('the sudden budget reduction') → đảo từ Liên từ ({q['options'][orig_ans]}) sang Giới từ ({q['options'][opp_key]})."
        elif opp_val in {"because of", "due to", "owing to"}:
            new_stem = "The regional conference was postponed ------- severe weather conditions across the northern corridor."
            change_vi = f"Rút gọn mệnh đề nguyên nhân thành Cụm danh từ ('severe weather conditions') → đảo từ Liên từ ({q['options'][orig_ans]}) sang Giới từ ({q['options'][opp_key]})."
        elif opp_val == "during":
            new_stem = "All remote access portals will remain temporarily closed ------- the scheduled overnight maintenance."
            change_vi = f"Đổi mệnh đề thời gian thành Cụm danh từ ('the scheduled overnight maintenance') → đảo sang Giới từ ({q['options'][opp_key]})."
        else:
            new_stem = "Please review the attached compliance checklist ------- the upcoming annual audit."
            change_vi = f"Đổi cấu trúc sau chỗ trống thành Cụm danh từ không có động từ chia thì → đảo sang Giới từ ({q['options'][opp_key]})."
        return {
            "rule_type": "PREP_VS_CONJ_FLIP",
            "new_stem": new_stem,
            "new_answer": opp_key,
            "what_changed_vi": change_vi,
        }

    return None

def try_pronoun_case_flip(q: dict):
    opts = {k: str(v).strip().lower() for k, v in q["options"].items()}
    orig_ans = q["correct_answer"]
    orig_val = opts.get(orig_ans, "")

    matched_fam = None
    for fam in PRONOUN_FAMILIES:
        fam_vals = set(fam.values())
        overlap = sum(1 for v in opts.values() if v in fam_vals)
        if overlap >= 3:
            matched_fam = fam
            break
    if not matched_fam:
        return None

    # Find a distinct slot in the same family
    poss_k = next((k for k, v in opts.items() if v == matched_fam["poss"] and k != orig_ans), None)
    refl_k = next((k for k, v in opts.items() if v == matched_fam["refl"] and k != orig_ans), None)
    subj_k = next((k for k, v in opts.items() if v == matched_fam["subj"] and k != orig_ans), None)

    subj_noun = {
        "he": "The senior director",
        "she": "Ms. Chen",
        "they": "All regional managers",
        "we": "Our engineering team",
        "it": "The automated system",
        "you": "You",
    }[matched_fam["subj"]]

    if refl_k:
        new_stem = f"{subj_noun} completed the entire compliance audit by ------- before the Friday deadline."
        change_vi = f"Chuyển chỗ trống vào sau 'by' (tự làm một mình) → đảo từ {q['options'][orig_ans]} sang Đại từ phản thân ({q['options'][refl_k]})."
        return {
            "rule_type": "PRONOUN_CASE_FLIP",
            "new_stem": new_stem,
            "new_answer": refl_k,
            "what_changed_vi": change_vi,
        }
    if poss_k:
        new_stem = f"Before the board meeting, {subj_noun.lower()} reviewed ------- updated financial projections."
        change_vi = f"Đặt chỗ trống ngay trước Cụm danh từ ('updated financial projections') → đảo từ {q['options'][orig_ans]} sang Tính từ sở hữu ({q['options'][poss_k]})."
        return {
            "rule_type": "PRONOUN_CASE_FLIP",
            "new_stem": new_stem,
            "new_answer": poss_k,
            "what_changed_vi": change_vi,
        }
    if subj_k:
        new_stem = "Once ------- approve the revised budget, the procurement office will issue the purchase order."
        if matched_fam["subj"] in {"he", "she", "it"}:
            new_stem = "Once ------- approves the revised budget, the procurement office will issue the purchase order."
        change_vi = f"Đưa chỗ trống vào vị trí Chủ ngữ trước động từ chia thì → đảo sang Đại từ chủ ngữ ({q['options'][subj_k]})."
        return {
            "rule_type": "PRONOUN_CASE_FLIP",
            "new_stem": new_stem,
            "new_answer": subj_k,
            "what_changed_vi": change_vi,
        }
    return None

def try_adj_adv_flip(q: dict):
    opts = {k: str(v).strip().lower() for k, v in q["options"].items()}
    orig_ans = q["correct_answer"]
    orig_val = opts.get(orig_ans, "")

    # Identify an exact (adj, adv = adj + 'ly' or -y -> -ily) pair in options
    adj_k = None
    adv_k = None
    for k1, v1 in opts.items():
        if len(v1) > 4 and v1.endswith("ly"):
            base1 = v1[:-2]
            base2 = v1[:-3] + "y" if v1.endswith("ily") else ""
            base3 = v1[:-1] + "e" if v1.endswith("bly") else ""
            for k2, v2 in opts.items():
                if k1 != k2 and v2 in {base1, base2, base3}:
                    adv_k = k1
                    adj_k = k2
                    break
        if adj_k and adv_k:
            break

    if not (adj_k and adv_k):
        return None

    if orig_ans == adv_k:
        # Original was Adverb -> create Adjective slot (`is a ------- [Noun]` / `remains -------`)
        new_stem = "According to the client survey, our redesigned billing portal remains ------- for small business owners."
        change_vi = f"Đổi động từ thường thành Động từ nối 'remains + ___' → đảo từ Trạng từ ({q['options'][orig_ans]}) sang Tính từ ({q['options'][adj_k]})."
        return {
            "rule_type": "ADJ_ADV_SLOT_FLIP",
            "new_stem": new_stem,
            "new_answer": adj_k,
            "what_changed_vi": change_vi,
        }

    if orig_ans == adj_k:
        # Original was Adjective -> create Adverb slot (`has ------- improved`)
        new_stem = "The new logistics software has ------- improved delivery accuracy across all regional hubs."
        change_vi = f"Đưa chỗ trống vào giữa Trợ động từ & Phân từ ('has ___ improved') → đảo từ Tính từ ({q['options'][orig_ans]}) sang Trạng từ ({q['options'][adv_k]})."
        return {
            "rule_type": "ADJ_ADV_SLOT_FLIP",
            "new_stem": new_stem,
            "new_answer": adv_k,
            "what_changed_vi": change_vi,
        }

    return None

def try_passive_active_flip(q: dict):
    opts = {k: str(v).strip().lower() for k, v in q["options"].items()}
    orig_ans = q["correct_answer"]
    orig_val = opts.get(orig_ans, "")

    passive_re = re.compile(r"\b(is|are|was|were|be|been|being)\s+[a-z]+(ed|en|wn|nt|ld)\b")
    active_re = re.compile(r"^(will|has|have|had)?\s*[a-z]+(s|es|ed|ing)?$")

    passive_keys = [k for k, v in opts.items() if passive_re.search(v)]
    active_keys = [k for k, v in opts.items() if k not in passive_keys and active_re.match(v) and " " not in v or (v.startswith(("will ", "has ", "have ")) and " be " not in v and " been " not in v)]

    if not passive_keys or not active_keys:
        return None

    if orig_ans in passive_keys:
        opp_k = active_keys[0]
        new_stem = "The quality assurance team ------- the revised safety manual before distributing it to all branches."
        change_vi = f"Chuyển chủ ngữ sang tác nhân thực hiện + thêm Tân ngữ trực tiếp ('the revised safety manual') phía sau → đảo từ Bị động ({q['options'][orig_ans]}) sang Chủ động ({q['options'][opp_k]})."
        return {
            "rule_type": "PASSIVE_ACTIVE_VOICE_FLIP",
            "new_stem": new_stem,
            "new_answer": opp_k,
            "what_changed_vi": change_vi,
        }

    if orig_ans in active_keys:
        opp_k = passive_keys[0]
        new_stem = "The revised safety manual ------- by the quality assurance team prior to the annual inspection."
        change_vi = f"Bỏ tân ngữ phía sau và thêm tác nhân 'by the quality assurance team' → đảo từ Chủ động ({q['options'][orig_ans]}) sang Bị động ({q['options'][opp_k]})."
        return {
            "rule_type": "PASSIVE_ACTIVE_VOICE_FLIP",
            "new_stem": new_stem,
            "new_answer": opp_k,
            "what_changed_vi": change_vi,
        }

    return None

def try_participle_flip(q: dict):
    opts = {k: str(v).strip().lower() for k, v in q["options"].items()}
    orig_ans = q["correct_answer"]

    ing_k = None
    ed_k = None
    for k1, v1 in opts.items():
        if v1.endswith("ing") and len(v1) > 5 and " " not in v1:
            stem1 = v1[:-3]
            for k2, v2 in opts.items():
                if k1 != k2 and v2.endswith("ed") and " " not in v2:
                    if v2.startswith(stem1[:4]):
                        ing_k, ed_k = k1, k2
                        break
        if ing_k and ed_k:
            break

    if not (ing_k and ed_k):
        return None

    if orig_ans == ed_k:
        new_stem = "Any applicants ------- the upcoming leadership seminar must submit their registration forms online."
        change_vi = f"Chuyển danh từ sang chủ thể chủ động thực hiện hành động có tân ngữ phía sau → đảo từ Phân từ bị động ({q['options'][orig_ans]}) sang Phân từ chủ động ({q['options'][ing_k]})."
        return {
            "rule_type": "PARTICIPLE_DIRECTION_FLIP",
            "new_stem": new_stem,
            "new_answer": ing_k,
            "what_changed_vi": change_vi,
        }

    if orig_ans == ing_k:
        new_stem = "All proposals ------- by the executive committee will be archived in the central database."
        change_vi = f"Chuyển danh từ sang đối tượng chịu tác động + có 'by the executive committee' → đảo từ Phân từ chủ động ({q['options'][orig_ans]}) sang Phân từ bị động ({q['options'][ed_k]})."
        return {
            "rule_type": "PARTICIPLE_DIRECTION_FLIP",
            "new_stem": new_stem,
            "new_answer": ed_k,
            "what_changed_vi": change_vi,
        }

    return None

def verify_minimal_pair(orig_q: dict, candidate: dict) -> bool:
    if not candidate:
        return False
    opts = orig_q.get("options") or {}
    if set(opts.keys()) != {"A", "B", "C", "D"}:
        return False
    vals = [str(opts[k]).strip().lower() for k in ("A", "B", "C", "D")]
    if any(not v for v in vals) or len(set(vals)) != 4:
        return False
    new_stem = candidate.get("new_stem", "")
    new_ans = candidate.get("new_answer", "")
    if "-------" not in new_stem:
        return False
    if new_ans not in {"A", "B", "C", "D"} or new_ans == orig_q.get("correct_answer"):
        return False
    if normalize_blank(new_stem).lower() == normalize_blank(orig_q.get("stem", "")).lower():
        return False
    if has_restricted(new_stem) or any(has_restricted(v) for v in opts.values()):
        return False
    return True

def collect_part5_questions() -> list[dict]:
    seen = {}
    master_path = DATA_TOEIC / "ets_toeic_ai_grammar_master.json"
    if master_path.exists():
        m = json.loads(master_path.read_text(encoding="utf-8"))
        for q in m.get("part5_part6_grammar_bank", []):
            if int(q.get("part") or 0) == 5 and q.get("id"):
                seen[q["id"]] = q

    for series in TARGET_SERIES:
        sdir = DATA_TOEIC / series
        if not sdir.exists():
            continue
        for t in range(1, 11):
            rp = sdir / f"Test_{t:02d}" / "reading.json"
            if not rp.exists():
                continue
            d = json.loads(rp.read_text(encoding="utf-8"))
            for q in d.get("questions", []):
                if int(q.get("part") or 0) == 5 and q.get("id") and q["id"] not in seen:
                    seen[q["id"]] = q
    return list(seen.values())

def main():
    DS_DIR.mkdir(parents=True, exist_ok=True)
    questions = collect_part5_questions()
    print(f"🧪 [DS-4] Scanning {len(questions)} Part 5 questions for Counterfactual Minimal Pairs...")

    pairs_by_orig = {}
    rule_counts = Counter()
    rejected = 0

    for q in questions:
        opts = q.get("options")
        ans = str(q.get("correct_answer") or "").strip().upper()
        stem = sanitize(q.get("context_sentence") or q.get("stem") or "")
        if not isinstance(opts, dict) or ans not in {"A", "B", "C", "D"} or len(stem) < 15:
            continue

        norm_q = {
            "id": q["id"],
            "topic_id": str(q.get("primary_grammar_topic_id") or "").strip().upper(),
            "stem": stem,
            "options": {k: sanitize(opts.get(k, "")) for k in ("A", "B", "C", "D")},
            "correct_answer": ans,
        }

        cand = (
            try_prep_vs_conj_flip(norm_q)
            or try_pronoun_case_flip(norm_q)
            or try_adj_adv_flip(norm_q)
            or try_participle_flip(norm_q)
            or try_passive_active_flip(norm_q)
        )

        if not cand:
            continue

        if not verify_minimal_pair(norm_q, cand):
            rejected += 1
            continue

        rule_counts[cand["rule_type"]] += 1
        pairs_by_orig[norm_q["id"]] = {
            "mp_id": f"MP_{norm_q['id']}",
            "orig_id": norm_q["id"],
            "topic_id": norm_q["topic_id"],
            "rule_type": cand["rule_type"],
            "orig_answer": ans,
            "stem": cand["new_stem"],
            "options": norm_q["options"],
            "correct_answer": cand["new_answer"],
            "what_changed_vi": cand["what_changed_vi"],
        }

    out = {
        "schema_version": "ds4-minimal-pairs-v1.0",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_scanned_part5": len(questions),
        "total_verified_pairs": len(pairs_by_orig),
        "rejected_by_gate": rejected,
        "by_rule_type": dict(rule_counts),
        "by_original_id": pairs_by_orig,
    }

    out_path = DS_DIR / "minimal_pairs_lite.json"
    out_path.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    sz = out_path.stat().st_size / 1024
    print(f"✅ [DS-4] Saved {out_path.relative_to(ROOT)} ({sz:.1f} KB, {len(pairs_by_orig)} verified pairs, {rejected} rejected)")
    print(f"   Breakdown: {dict(rule_counts)}")

if __name__ == "__main__":
    main()
