/**
 * Phase 15 (M15.0): Server-Only Dictation SEO & GEO Shard Loader (Read-Only)
 * - Reads lightweight sharded JSON files (< 25 KB each) from data/seo/dictation/
 * - Zero runtime parsing of 30 raw corpus files
 * - Enforces 100% IP Hygiene (sanitizePublicText)
 */

import fs from "fs";
import path from "path";
import { sanitizePublicText } from "./constants.js";
import { isVocabSlugIndexable } from "./vocab-loader.js";

const BASE_DIR = path.join(process.cwd(), "data", "seo", "dictation");
const BENCHMARK_PATH = path.join(process.cwd(), "public", "data", "seo", "public_dictation_benchmark.json");

export const CORE_DICTATION_SECTIONS = [
  "cho-nguoi-moi-bat-dau",
  "part-1",
  "part-2",
  "part-3",
  "part-4",
];

// Wave 1 priority topic slugs (released immediately on sitemap.xml)
export const WAVE_1_DICTATION_TOPICS = [
  "van-phong-hop-hanh",
  "nhan-su-tuyen-dung",
  "du-lich-san-bay",
  "khach-hang-dich-vu",
];

export function getDictationSeoIndex() {
  const p = path.join(BASE_DIR, "index.json");
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

export function getCoreDictationSection(sectionSlug) {
  if (!CORE_DICTATION_SECTIONS.includes(sectionSlug)) return null;
  const p = path.join(BASE_DIR, `${sectionSlug}.json`);
  if (!fs.existsSync(p)) return null;
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return {
    ...raw,
    title: sanitizePublicText(raw.title),
    coreVocab: (raw.coreVocab || []).map((v) => ({
      ...v,
      isVocabIndexable: Boolean(v?.vocabSlug && isVocabSlugIndexable(v.vocabSlug)),
    })),
  };
}

export function getAllDictationTopicSlugs() {
  const idx = getDictationSeoIndex();
  if (!idx || !Array.isArray(idx.topics)) return [];
  return idx.topics.map((t) => t.slug);
}

export function getDictationTopicShard(topicSlug) {
  const safe = String(topicSlug || "").replace(/[^a-z0-9-]/g, "");
  if (!safe) return null;
  const p = path.join(BASE_DIR, "topics", `${safe}.json`);
  if (!fs.existsSync(p)) return null;
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return {
    ...raw,
    title: sanitizePublicText(raw.title),
    shortDesc: sanitizePublicText(raw.shortDesc),
    coreVocab: (raw.coreVocab || []).map((v) => ({
      ...v,
      isVocabIndexable: Boolean(v?.vocabSlug && isVocabSlugIndexable(v.vocabSlug)),
    })),
  };
}

export function getDictationBenchmarkData() {
  if (!fs.existsSync(BENCHMARK_PATH)) return null;
  return JSON.parse(fs.readFileSync(BENCHMARK_PATH, "utf8"));
}
