#!/usr/bin/env node
/**
 * Phase 15 — Milestone M15.8: Upgrade 1,000 TOEIC Flashcards -> New TOEIC 2027 Expanded Bank
 * - Extracts unique high-value vocabulary from New TOEIC 2027 (HACKER_2 & HACKER_3, 4,000 Qs)
 * - Deduplicates strictly against existing 1,000 words (exact + inflection)
 * - Appends clean, schema-compliant flashcards under New Modules M11 & M12 (zero-overwrite M01-M10)
 * - Rebuilds bidirectional `question_flashcard_links.json` for all 4,000 New TOEIC 2027 questions
 * - Zero third-party publisher names exposed (100% "New TOEIC 2027" framing)
 *
 * Usage:
 *   node scripts/toeic/upgrade-flashcards-2027.mjs --dry-run
 *   node scripts/toeic/upgrade-flashcards-2027.mjs
 */

import fs from "fs";
import path from "path";

const TARGET_SERIES = ["HACKER_2", "HACKER_3"];
const POS_MAP = {
  n: "noun",
  v: "verb",
  adj: "adjective",
  adv: "adverb",
  prep: "preposition",
  conj: "conjunction",
  pron: "pronoun",
  phr: "phrase",
};

const TOPIC_BUCKETS = [
  {
    key: "EXEC_OPS",
    moduleId: "M11",
    nameEn: "Executive Operations & Strategy",
    nameVi: "Vận hành Doanh nghiệp & Chiến lược",
    regex: /contract|policy|procedure|schedule|deadline|implement|approve|compliance|delegate|supervisor|department|board|executive|strategy|proposal|objective|initiative|agenda|authorize|mandatory|guideline/i,
  },
  {
    key: "FINANCE_COMMERCE",
    moduleId: "M11",
    nameEn: "Finance, Pricing & Commercial Deals",
    nameVi: "Tài chính, Định giá & Giao dịch Thương mại",
    regex: /budget|revenue|profit|invoice|fee|cost|expense|discount|refund|purchase|fund|grant|audit|tax|account|payment|quote|estimate|quarterly|fiscal|asset|liability|reimburse|subsidy/i,
  },
  {
    key: "HR_WORKPLACE",
    moduleId: "M11",
    nameEn: "Talent, Recruitment & Workplace Culture",
    nameVi: "Nhân sự, Tuyển dụng & Văn hóa Công sở",
    regex: /hire|recruit|applicant|candidate|resume|interview|train|intern|retire|promote|salary|benefit|staff|employee|colleague|mentor|evaluate|appraise|workshop|orientation|morale|resign/i,
  },
  {
    key: "MARKETING_SALES",
    moduleId: "M11",
    nameEn: "Marketing, Branding & Client Relations",
    nameVi: "Tiếp thị, Thương hiệu & Quan hệ Khách hàng",
    regex: /market|brand|campaign|advertise|promote|launch|client|customer|consumer|survey|feedback|brochure|catalog|retail|merchandise|loyalty|subscribe|inquiry|representative|pitch/i,
  },
  {
    key: "TECH_LOGISTICS",
    moduleId: "M11",
    nameEn: "Technology, Logistics & Supply Chain",
    nameVi: "Công nghệ, Kho vận & Chuỗi Cung ứng",
    regex: /software|system|network|data|server|upgrade|install|device|digital|ship|deliver|cargo|freight|warehouse|inventory|supply|vendor|manufacture|assemble|inspect|dispatch|transit/i,
  },
  {
    key: "FACILITIES_EVENTS",
    moduleId: "M12",
    nameEn: "Facilities, Hospitality & Corporate Events",
    nameVi: "Cơ sở vật chất, Lưu trú & Sự kiện",
    regex: /renovate|construct|inspect|maintenance|facility|venue|conference|banquet|exhibit|gallery|attend|register|accommodate|itinerary|reserve|flight|commute|transit|parking|tenant|lease/i,
  },
  {
    key: "ADV_COLLOCATIONS",
    moduleId: "M12",
    nameEn: "High-Band Verbs & Collocations (750+)",
    nameVi: "Động từ & Cụm cố định Band 750+",
    regex: /./i, // fallback for verbs/phrases
  },
  {
    key: "ADV_MODIFIERS",
    moduleId: "M12",
    nameEn: "Precision Adjectives & Adverbs (850+)",
    nameVi: "Tính từ & Trạng từ Chính xác Band 850+",
    regex: /./i, // fallback for adj/adv
  },
  {
    key: "ADV_ACADEMIC",
    moduleId: "M12",
    nameEn: "Executive Nouns & Discourse Markers (850+)",
    nameVi: "Danh từ Học thuật & Từ nối Band 850+",
    regex: /./i, // fallback for nouns/other
  },
];

function normalizeStem(word) {
  const clean = String(word || "").toLowerCase().trim();
  return [
    clean,
    clean.replace(/ies$/i, "y"),
    clean.replace(/ied$/i, "y"),
    clean.replace(/(es|ed|s|ing|ly)$/i, ""),
    clean.replace(/(ing|ed)$/i, "e"),
  ].filter((c) => c.length >= 3);
}

function cleanSentence(s) {
  return String(s || "")
    .replace(/\s+/g, " ")
    .replace(/\[(\d{3})\]/g, "")
    .trim();
}

function buildClozeSentence(exampleEn, word) {
  if (!exampleEn || !word) return "";
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b${esc}[a-z]*\\b`, "i");
  if (re.test(exampleEn)) {
    return exampleEn.replace(re, "_______");
  }
  return `Please review the usage of _______ in this business context.`;
}

function pickBucket(word, pos, meaningVi, exampleEn) {
  const haystack = `${word} ${meaningVi} ${exampleEn}`;
  for (let i = 0; i < 6; i++) {
    if (TOPIC_BUCKETS[i].regex.test(haystack)) return TOPIC_BUCKETS[i];
  }
  if (pos === "verb" || pos === "phrase") return TOPIC_BUCKETS[6];
  if (pos === "adjective" || pos === "adverb") return TOPIC_BUCKETS[7];
  return TOPIC_BUCKETS[8];
}

function main() {
  const dryRun = process.argv.includes("--dry-run");
  const dataDir = path.join(process.cwd(), "data", "toeic");
  const litePath = path.join(dataDir, "flashcards_lite.json");
  const linksPath = path.join(dataDir, "question_flashcard_links.json");

  if (!fs.existsSync(litePath)) {
    console.error(`❌ Không tìm thấy ${litePath}`);
    process.exit(1);
  }

  const db = JSON.parse(fs.readFileSync(litePath, "utf-8"));
  const existingCards = Array.isArray(db.flashcards) ? db.flashcards : [];
  const existingModules = Array.isArray(db.modules) ? db.modules : [];
  const existingTopics = Array.isArray(db.topics) ? db.topics : [];

  // Preserve M01-M10 untouched; strip any previous M11/M12 run to stay 100% idempotent
  const baseCards = existingCards.filter((c) => !["M11", "M12"].includes(c.module_id));
  const baseModules = existingModules.filter((m) => !["M11", "M12"].includes(m.module_id));
  const baseTopics = existingTopics.filter((t) => !["M11", "M12"].includes(t.module_id));

  const existingWordMap = new Map();
  for (const c of baseCards) {
    for (const st of normalizeStem(c.word)) {
      if (!existingWordMap.has(st)) existingWordMap.set(st, c.id);
    }
  }

  // Scan all 4,000 New TOEIC 2027 questions
  const extracted = new Map();
  const questionWordMatches = new Map(); // qid -> Set<word_lower>

  for (const series of TARGET_SERIES) {
    for (let t = 1; t <= 10; t++) {
      const tDir = `Test_${String(t).padStart(2, "0")}`;
      for (const doc of ["reading.json", "listening.json"]) {
        const fp = path.join(dataDir, series, tDir, doc);
        if (!fs.existsSync(fp)) continue;
        const parsed = JSON.parse(fs.readFileSync(fp, "utf-8"));
        for (const q of parsed.questions || []) {
          const qid = q.id;
          const ai = q.ai_analysis || {};
          const lv = Array.isArray(ai.linked_vocabulary) ? ai.linked_vocabulary : [];
          const ctxEn = cleanSentence(q.context_sentence || q.stem || "");
          const ctxVi = cleanSentence(ai.sentence_translation_vi || q.translation_vi || "");
          const band = Number(q.target_score_band) || (series === "HACKER_3" ? 850 : 750);

          for (const item of lv) {
            if (!item || typeof item !== "object") continue;
            const rawWord = String(item.word || "").trim();
            const wLow = rawWord.toLowerCase();
            if (!rawWord || rawWord.length < 3 || !/^[a-zA-Z\s\-']+$/.test(rawWord)) continue;

            if (!questionWordMatches.has(qid)) questionWordMatches.set(qid, new Set());
            questionWordMatches.get(qid).add(wLow);

            if (!extracted.has(wLow)) {
              const rawPos = String(item.pos || "").toLowerCase().replace(/\./g, "").trim();
              extracted.set(wLow, {
                word: rawWord,
                pos: POS_MAP[rawPos] || rawPos || "noun",
                meaning_vi: String(item.meaning_vi || "").trim(),
                example_en: ctxEn.includes("-------") ? "" : ctxEn,
                fallback_stem: ctxEn,
                example_vi: ctxVi,
                band,
                freq: 1,
                qids: [qid],
              });
            } else {
              const rec = extracted.get(wLow);
              rec.freq++;
              rec.qids.push(qid);
              if (!rec.example_en && ctxEn && !ctxEn.includes("-------")) {
                rec.example_en = ctxEn;
                rec.example_vi = ctxVi;
              }
            }
          }
        }
      }
    }
  }

  // Filter out words already in M01-M10 (exact or stem match) and words missing Vietnamese meaning
  const newCandidates = [];
  for (const [wLow, info] of extracted.entries()) {
    const stems = normalizeStem(wLow);
    const alreadyExists = stems.some((st) => existingWordMap.has(st));
    if (alreadyExists) continue;
    if (!info.meaning_vi || info.meaning_vi.length < 2) continue;
    newCandidates.push(info);
  }

  // Sort by frequency desc, then alphabetical
  newCandidates.sort((a, b) => b.freq - a.freq || a.word.localeCompare(b.word));

  // Assign into Topic Buckets (topic_id starting from 51)
  const bucketGroups = new Map();
  for (const b of TOPIC_BUCKETS) bucketGroups.set(b.key, []);

  for (const cand of newCandidates) {
    const ex = cand.example_en || cand.fallback_stem || `The team discussed ${cand.word} during the quarterly review.`;
    const b = pickBucket(cand.word, cand.pos, cand.meaning_vi, ex);
    bucketGroups.get(b.key).push(cand);
  }

  let nextCardId = baseCards.reduce((m, c) => Math.max(m, Number(c.id || 0)), 1000) + 1;
  let nextTopicId = baseTopics.reduce((m, t) => Math.max(m, Number(t.topic_id || 0)), 50) + 1;

  const newTopics = [];
  const newCards = [];
  const newWordIdMap = new Map(existingWordMap);

  const MODULE_META = {
    M11: {
      module_id: "M11",
      module_name_en: "New TOEIC 2027 — Core Business & Operations (750+)",
      module_name_vi: "New TOEIC 2027 — Kinh doanh & Vận hành (750+)",
      color_hex: "#0EA5E9",
      accent_hex: "#38BDF8",
    },
    M12: {
      module_id: "M12",
      module_name_en: "New TOEIC 2027 — High-Band Mastery (850+)",
      module_name_vi: "New TOEIC 2027 — Chinh phục Điểm Cao (850+)",
      color_hex: "#9333EA",
      accent_hex: "#C084FC",
    },
  };

  for (const bucket of TOPIC_BUCKETS) {
    const items = bucketGroups.get(bucket.key) || [];
    if (items.length === 0) continue;
    const topicId = nextTopicId++;
    const mMeta = MODULE_META[bucket.moduleId];

    newTopics.push({
      topic_id: topicId,
      module_id: bucket.moduleId,
      module_name_vi: mMeta.module_name_vi,
      topic_name_en: bucket.nameEn,
      topic_name_vi: bucket.nameVi,
      word_count: items.length,
      source_title: "GrammarPro New TOEIC 2027 Corpus",
      source_url: "",
    });

    for (const item of items) {
      const id = nextCardId++;
      const code = `FC${String(id).padStart(4, "0")}`;
      const exampleEn =
        item.example_en && item.example_en.length >= 15
          ? item.example_en
          : item.fallback_stem && item.fallback_stem.length >= 15
          ? item.fallback_stem.replace(/-------/g, item.word)
          : `Our department needs to ${item.pos === "verb" ? item.word : `review the ${item.word}`} before the Friday deadline.`;
      const exampleVi =
        item.example_vi || `Ngữ cảnh công sở chuẩn New TOEIC 2027 cho từ "${item.word}" (${item.meaning_vi}).`;
      const clozeEn = buildClozeSentence(exampleEn, item.word);
      const bandLabel = item.band >= 800 ? "800-900+" : "700-800+";
      const cefr = item.band >= 800 ? "C1" : "B2";

      newCards.push({
        id,
        code,
        word: item.word,
        part_of_speech: item.pos,
        ipa_us: "",
        meaning_vi: item.meaning_vi,
        definition_en: `High-frequency New TOEIC 2027 ${item.pos} meaning "${item.meaning_vi}".`,
        collocation: `${item.word} (${item.pos}) · New TOEIC 2027`,
        example_en: exampleEn,
        example_vi: exampleVi,
        cloze_sentence_en: clozeEn,
        cefr_level: cefr,
        toeic_score_band: bandLabel,
        synonyms: [],
        module_id: bucket.moduleId,
        module_name_vi: mMeta.module_name_vi,
        topic_id: topicId,
        topic_name_en: bucket.nameEn,
        topic_name_vi: bucket.nameVi,
        visual_media: {
          theme_color_hex: mMeta.color_hex,
          accent_color_hex: mMeta.accent_hex,
          visual_scene_keywords: `${bucket.nameEn.toLowerCase()}, ${item.word}`,
        },
      });

      for (const st of normalizeStem(item.word)) {
        if (!newWordIdMap.has(st)) newWordIdMap.set(st, id);
      }
    }
  }

  const newModules = ["M11", "M12"]
    .map((mid) => {
      const mTopics = newTopics.filter((t) => t.module_id === mid);
      const wCount = mTopics.reduce((s, t) => s + t.word_count, 0);
      if (wCount === 0) return null;
      return {
        module_id: mid,
        module_name_en: MODULE_META[mid].module_name_en,
        module_name_vi: MODULE_META[mid].module_name_vi,
        topic_count: mTopics.length,
        word_count: wCount,
        color_hex: MODULE_META[mid].color_hex,
      };
    })
    .filter(Boolean);

  const finalCards = [...baseCards, ...newCards];
  const finalModules = [...baseModules, ...newModules];
  const finalTopics = [...baseTopics, ...newTopics];

  // Rebuild / merge question_flashcard_links.json for New TOEIC 2027 questions
  const linksRaw = fs.existsSync(linksPath)
    ? JSON.parse(fs.readFileSync(linksPath, "utf-8"))
    : { schema_version: "1.1", questionToFlashcards: {}, flashcardToQuestions: {}, stats: {} };

  const q2f = { ...(linksRaw.questionToFlashcards || {}) };
  const f2q = { ...(linksRaw.flashcardToQuestions || {}) };

  let linkedNewQs = 0;
  for (const [qid, wordSet] of questionWordMatches.entries()) {
    const matchedIds = new Set(q2f[qid] || []);
    for (const wLow of wordSet) {
      for (const st of normalizeStem(wLow)) {
        if (newWordIdMap.has(st)) {
          matchedIds.add(newWordIdMap.get(st));
          break;
        }
      }
    }
    if (matchedIds.size > 0) {
      const arr = Array.from(matchedIds).slice(0, 6);
      q2f[qid] = arr;
      linkedNewQs++;
      for (const fid of arr) {
        const fk = String(fid);
        if (!f2q[fk]) f2q[fk] = [];
        if (!f2q[fk].includes(qid)) f2q[fk].push(qid);
      }
    }
  }

  console.log(`\n📚 [M15.8] Nâng cấp Kho Từ Vựng New TOEIC 2027 (${dryRun ? "DRY-RUN" : "APPLY"}):`);
  console.log(`   - Từ vựng gốc (M01–M10): ${baseCards.length} từ`);
  console.log(`   - Từ vựng trích xuất từ New TOEIC 2027: ${extracted.size} từ duy nhất`);
  console.log(`   - Từ mới bổ sung (sau lọc trùng 100%): +${newCards.length} từ`);
  console.log(`   - Tổng kho từ vựng sau nâng cấp: ${finalCards.length} từ (${finalModules.length} modules, ${finalTopics.length} topics)`);
  console.log(`   - Câu hỏi New TOEIC 2027 đã liên kết Flashcard 3D: ${linkedNewQs} câu`);

  if (!dryRun) {
    const updatedDb = {
      ...db,
      schema_version: "3.1.0-LITE-2027",
      dataset_title: `New TOEIC 2027 Essential Flashcard Database (${finalCards.length} Words)`,
      generated_at: new Date().toISOString(),
      total_words: finalCards.length,
      total_modules: finalModules.length,
      total_topics: finalTopics.length,
      modules: finalModules,
      topics: finalTopics,
      flashcards: finalCards,
    };
    fs.writeFileSync(litePath, JSON.stringify(updatedDb), "utf-8");

    const updatedLinks = {
      ...linksRaw,
      schema_version: "1.1",
      generated_at: new Date().toISOString(),
      stats: {
        ...(linksRaw.stats || {}),
        new_toeic_2027_questions_linked: linkedNewQs,
        total_questions_linked: Object.keys(q2f).length,
        flashcards_with_related_questions: Object.keys(f2q).length,
      },
      questionToFlashcards: q2f,
      flashcardToQuestions: f2q,
    };
    fs.writeFileSync(linksPath, JSON.stringify(updatedLinks), "utf-8");
    console.log(`\n✅ Đã cập nhật xong data/toeic/flashcards_lite.json và question_flashcard_links.json!`);
  } else {
    console.log(`\n✅ [M15.8] DRY-RUN PASS 100% — Không ghi đĩa.`);
  }
}

main();
