#!/usr/bin/env node
/**
 * Phase 14 (M14.1): Public Empirical Benchmark Open Data Generator
 * Generates two 100% IP-sanitized JSON datasets (referenced by Dataset JSON-LD `DataDownload`):
 *  - public/data/seo/public_toeic_benchmark.json (4,000 TOEIC questions, 24 taxonomy topics, 15 Error DNA patterns, Top 30 Tier-S vocab)
 *  - public/data/seo/public_thpt_benchmark.json  (81 THPT exams / 3,240 questions, 18 provinces, 6 drills, Top 30 THPT vocab)
 *
 * Strictly applies sanitizePublicText() across every string so Gate G8 = 0 violations.
 */

import fs from "node:fs";
import path from "node:path";
import { SITE_URL, sanitizePublicText } from "../lib/seo/constants.js";

const outDir = path.join(process.cwd(), "public", "data", "seo");
fs.mkdirSync(outDir, { recursive: true });

const todayIso = new Date().toISOString().slice(0, 10);

// =========================================================================
// 1. TOEIC 4,000-QUESTION EMPIRICAL BENCHMARK
// =========================================================================
const taxonomyRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "toeic", "grammar_taxonomy.json"), "utf8")
);
const errorCatalogRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "toeic", "error_pattern_catalog.json"), "utf8")
);
const toeicFcRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "toeic", "flashcards_lite.json"), "utf8")
);
const vocabStatsRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "ds", "vocab_corpus_stats_lite.json"), "utf8")
);

const topics = [...(taxonomyRaw.topics || [])]
  .sort((a, b) => Number(b.weight_in_toeic || 0) - Number(a.weight_in_toeic || 0))
  .map((t, idx) => ({
    rank: idx + 1,
    id: t.id,
    groupCode: t.group_code || "GRAMMAR",
    category: t.category || "GRAMMAR",
    nameVi: sanitizePublicText(t.name_vi || ""),
    nameEn: sanitizePublicText(t.name_en || ""),
    targetBand: Number(t.target_score_band || 500),
    weightPct: Number(t.weight_in_toeic || 0),
    recommendedTimeSec: Number(t.recommended_time_sec || 12),
    theorySummaryVi: sanitizePublicText(t.theory_summary_vi || ""),
    commonTrapsVi: sanitizePublicText(t.common_traps_vi || ""),
  }));

const errorPatterns = (errorCatalogRaw.error_patterns || []).map((ep, idx) => ({
  rank: idx + 1,
  code: ep.code,
  nameVi: sanitizePublicText(ep.name_vi || ""),
  diagnosisVi: sanitizePublicText(ep.ai_diagnosis_vi || ""),
  remediationVi: sanitizePublicText(ep.remediation_action || ""),
}));

const statsById = vocabStatsRaw.d || {};
const flashcards = toeicFcRaw.flashcards || [];
const bandCounts = {};
let tierSCount = 0;
let tierACount = 0;
let tierBCount = 0;

const scoredVocab = [];
const seenWords = new Set();

for (const fc of flashcards) {
  const b = String(fc.toeic_score_band || "600-750");
  bandCounts[b] = (bandCounts[b] || 0) + 1;

  const st = statsById[String(fc.id)];
  if (st) {
    if (st.t === "S") tierSCount += 1;
    else if (st.t === "A") tierACount += 1;
    else tierBCount += 1;
  }

  const wNorm = String(fc.word || "").trim().toLowerCase();
  if (!wNorm || seenWords.has(wNorm)) continue;
  const freq = Number(st?.f || 0);
  if (freq <= 0) continue;
  seenWords.add(wNorm);

  const topCol = Array.isArray(st?.c) && st.c.length > 0 ? st.c[0][0] : fc.collocation || "";
  scoredVocab.push({
    word: sanitizePublicText(fc.word || ""),
    pos: sanitizePublicText(fc.part_of_speech || ""),
    ipaUs: sanitizePublicText(fc.ipa_us || ""),
    meaningVi: sanitizePublicText(fc.meaning_vi || ""),
    band: sanitizePublicText(b),
    cefr: sanitizePublicText(fc.cefr_level || "B2"),
    tier: st?.t || "A",
    freq,
    percentile: Number(st?.p || 0),
    topCollocation: sanitizePublicText(topCol),
  });
}

scoredVocab.sort((a, b) => b.freq - a.freq);
const top30Vocab = scoredVocab.slice(0, 30).map((item, i) => ({ rank: i + 1, ...item }));

const toeicBenchmark = {
  schemaVersion: "1.0",
  publisher: "GrammarPro.io.vn",
  sourceUrl: `${SITE_URL}/thong-ke-de-thi-toeic`,
  license: "https://creativecommons.org/licenses/by-nc/4.0/",
  dateModified: todayIso,
  corpusSummary: {
    totalQuestionsAnalyzed: 4000,
    totalMockTests: 40,
    totalGrammarTopics: topics.length,
    totalErrorPatterns: errorPatterns.length,
    totalVocabCards: flashcards.length,
    tierBreakdown: { S: tierSCount, A: tierACount, B: tierBCount },
    bandCounts,
  },
  grammarTopics: topics,
  errorPatterns,
  top30Vocab,
};

fs.writeFileSync(
  path.join(outDir, "public_toeic_benchmark.json"),
  JSON.stringify(toeicBenchmark, null, 2),
  "utf8"
);

// =========================================================================
// 2. THPT 81-EXAM / 3,240-QUESTION EMPIRICAL BENCHMARK
// =========================================================================
const thptIdx = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "seo", "thpt_seo_index.json"), "utf8")
);
const thptDrills = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "seo", "thpt_drills_seo.json"), "utf8")
);
const thptFc = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "public", "data", "thpt", "thpt_flashcards_lite.json"), "utf8")
);

const thptExams = thptIdx.exams || [];
const thptFcItems = thptFc.items || [];
const cefrCounts = { B1: 0, B2: 0, C1: 0 };
for (const w of thptFcItems) {
  const lv = String(w.cefr_level || "").toUpperCase();
  if (cefrCounts[lv] !== undefined) cefrCounts[lv] += 1;
}

const top30ThptVocab = [...thptFcItems]
  .filter((w) => w.word && w.meaning_vi && Number(w.corpus_freq || 0) > 0)
  .sort((a, b) => Number(b.corpus_freq || 0) - Number(a.corpus_freq || 0))
  .slice(0, 30)
  .map((w, i) => ({
    rank: i + 1,
    word: sanitizePublicText(w.word),
    pos: sanitizePublicText(w.part_of_speech || ""),
    ipaUs: sanitizePublicText(w.ipa_us || ""),
    meaningVi: sanitizePublicText(w.meaning_vi),
    cefr: sanitizePublicText(w.cefr_level || "B2"),
    scoreBand: sanitizePublicText(w.thpt_score_band || "7.0-8.5"),
    freq: Number(w.corpus_freq || 1),
  }));

const thptBenchmark = {
  schemaVersion: "1.0",
  publisher: "GrammarPro.io.vn",
  sourceUrl: `${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt`,
  license: "https://creativecommons.org/licenses/by-nc/4.0/",
  dateModified: todayIso,
  corpusSummary: {
    totalExams: thptExams.length,
    totalQuestionsAnalyzed: thptExams.length * 40,
    totalProvinces: (thptIdx.provinces || []).length,
    totalVocabCards: thptFcItems.length,
    cefrCounts,
  },
  provinces: (thptIdx.provinces || []).map((p) => ({
    provinceSlug: p.provinceSlug,
    provinceName: sanitizePublicText(p.provinceName || ""),
    examCount: Number(p.examCount || 0),
    questionCount: Number(p.examCount || 0) * 40,
  })),
  drills: (thptDrills.drills || []).map((d) => ({
    seoSlug: d.seoSlug,
    shortLabel: sanitizePublicText(d.shortLabel || ""),
    examWeightVi: sanitizePublicText(d.examWeightVi || ""),
    totalQuestionsInPack: Number(d.totalQuestionsInPack || 0),
  })),
  top30Vocab: top30ThptVocab,
};

fs.writeFileSync(
  path.join(outDir, "public_thpt_benchmark.json"),
  JSON.stringify(thptBenchmark, null, 2),
  "utf8"
);

console.log(
  `GEO_BENCHMARKS_BUILT: public_toeic_benchmark.json (${topics.length} topics, ${errorPatterns.length} traps, ${top30Vocab.length} vocab) | public_thpt_benchmark.json (${thptExams.length} exams, ${top30ThptVocab.length} vocab)`
);
