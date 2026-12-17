#!/usr/bin/env node
/**
 * Phase 14 (M14.0): Pre-build Lightweight GEO Corpus Snapshot (`data/seo/llms_static_corpus.json`)
 * - Produces a compact ~25 KB IP-sanitized JSON snapshot used by dynamic `pages/llms.txt.js`
 *   and `pages/llms-full.txt.js` so Vercel Edge Serverless never parses 1.39 MB JSON at runtime.
 */

import fs from "node:fs";
import path from "node:path";
import { sanitizePublicText } from "../lib/seo/constants.js";
import { getGrammarHubData } from "../lib/seo/grammar-loader.js";

const grammarHub = getGrammarHubData();
const thptIdx = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "seo", "thpt_seo_index.json"), "utf8")
);
const drillsRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "seo", "thpt_drills_seo.json"), "utf8")
);
const fcRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "public", "data", "thpt", "thpt_flashcards_lite.json"), "utf8")
);
const toeicTax = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "toeic", "grammar_taxonomy.json"), "utf8")
);
const toeicFcRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "toeic", "flashcards_lite.json"), "utf8")
);

const topThptVocab20 = [...(fcRaw.items || [])]
  .filter((w) => w.word && w.meaning_vi && Number(w.corpus_freq || 0) > 0)
  .sort((a, b) => Number(b.corpus_freq || 0) - Number(a.corpus_freq || 0))
  .slice(0, 20)
  .map((v) => ({
    word: sanitizePublicText(v.word),
    pos: sanitizePublicText(v.part_of_speech || ""),
    ipa: sanitizePublicText(v.ipa_us || ""),
    meaningVi: sanitizePublicText(v.meaning_vi),
    cefr: sanitizePublicText(v.cefr_level || "B2"),
    freq: Number(v.corpus_freq || 1),
  }));

const topToeicTopics = [...(toeicTax.topics || [])]
  .sort((a, b) => Number(b.weight_in_toeic || 0) - Number(a.weight_in_toeic || 0))
  .slice(0, 12)
  .map((t) => ({
    id: t.id,
    nameVi: sanitizePublicText(t.name_vi || ""),
    band: Number(t.target_score_band || 500),
    weight: Number(t.weight_in_toeic || 0),
    timeSec: Number(t.recommended_time_sec || 12),
    summaryVi: sanitizePublicText(t.theory_summary_vi || ""),
  }));

const payload = {
  generatedAt: new Date().toISOString(),
  totalThptExams: (thptIdx.exams || []).length,
  totalToeicQuestions: 4000,
  totalToeicVocab: (toeicFcRaw.flashcards || []).length || 1919,
  totalLessons: grammarHub.totalLessons,
  totalChapters: grammarHub.totalChapters,
  topThptVocab20,
  topToeicTopics,
  drills: (drillsRaw.drills || []).map((d) => ({
    seoSlug: d.seoSlug,
    shortLabel: sanitizePublicText(d.shortLabel || ""),
    examWeightVi: sanitizePublicText(d.examWeightVi || ""),
    formulaSummaryVi: sanitizePublicText(d.formulaSummaryVi || ""),
  })),
  provinces: (thptIdx.provinces || []).map((p) => ({
    provinceSlug: p.provinceSlug,
    provinceName: sanitizePublicText(p.provinceName || ""),
    examCount: Number(p.examCount || 0),
  })),
  chapters: (grammarHub.chapters || []).map((ch) => ({
    number: ch.number,
    titleVi: sanitizePublicText(ch.titleVi || ""),
    lessons: (ch.lessons || []).map((l) => ({
      slug: l.slug,
      titleVi: sanitizePublicText(l.titleVi || ""),
    })),
  })),
};

const outPath = path.join(process.cwd(), "data", "seo", "llms_static_corpus.json");
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf8");
const kb = (Buffer.byteLength(JSON.stringify(payload), "utf8") / 1024).toFixed(1);
console.log(`GENERATED_LLMS_STATIC_CORPUS_OK: ${outPath} (${kb} KB)`);
