/**
 * Phase DS-1 Enhancement: Server-Only O(1) Runtime Loader (Zero Client Bundle Bloat)
 * Reads ultra-lite sidecar JSON files via Node `fs` with in-memory singleton cache.
 * IMPORTANT: Import this module ONLY in Server routes (`pages/api/*`, `getStaticProps`, `getServerSideProps`).
 * For React Client Components, use `lib/ds/ds-client-hooks.js` instead.
 */

import fs from "fs";
import path from "path";

const DS_DIR = path.join(process.cwd(), "data", "ds");

let _nlpCache = null;
let _twinCache = null;
let _vocabCache = null;

const TIER_EXPAND = {
  S: "S_CORE_2027",
  A: "A_HIGH_FREQ",
  B: "B_STANDARD",
};

function readJsonSafe(filename) {
  try {
    const fp = path.join(DS_DIR, filename);
    if (!fs.existsSync(fp)) return null;
    return JSON.parse(fs.readFileSync(fp, "utf-8"));
  } catch {
    return null;
  }
}

function getNlpStore() {
  if (_nlpCache) return _nlpCache;
  const lite = readJsonSafe("nlp_complexity_lite.json");
  if (lite && lite.d && Object.keys(lite.d).length > 0) {
    _nlpCache = { mode: "lite", engine: lite.engine || "lite", count: lite.n || 0, data: lite.d };
    return _nlpCache;
  }
  const full = readJsonSafe("question_nlp_features.json");
  _nlpCache = {
    mode: "full",
    engine: full?.engine || "stub",
    count: full?.total_questions || 0,
    data: full?.items || {},
  };
  return _nlpCache;
}

function getTwinStore() {
  if (_twinCache) return _twinCache;
  const lite = readJsonSafe("twin_question_index_lite.json");
  if (lite && lite.d && Object.keys(lite.d).length > 0) {
    _twinCache = { mode: "lite", engine: lite.engine || "lite", count: lite.n || 0, data: lite.d };
    return _twinCache;
  }
  const full = readJsonSafe("twin_question_index.json");
  _twinCache = {
    mode: "full",
    engine: full?.semantic_engine || "stub",
    count: full?.total_indexed || 0,
    data: full?.index || {},
  };
  return _twinCache;
}

function getVocabStore() {
  if (_vocabCache) return _vocabCache;
  const lite = readJsonSafe("vocab_corpus_stats_lite.json");
  if (lite && lite.d && Object.keys(lite.d).length > 0) {
    _vocabCache = {
      mode: "lite",
      count: lite.n || 0,
      top100: Array.isArray(lite.top100) ? lite.top100 : [],
      data: lite.d,
    };
    return _vocabCache;
  }
  const full = readJsonSafe("vocab_corpus_stats.json");
  _vocabCache = {
    mode: "full",
    count: full?.total_flashcards_ranked || 0,
    top100: Array.isArray(full?.top_200_toeic_collocations) ? full.top_200_toeic_collocations : [],
    data: full?.flashcards || {},
  };
  return _vocabCache;
}

export function getQuestionNlpProfile(questionId) {
  if (!questionId) return null;
  const store = getNlpStore();
  const raw = store.data[questionId];
  if (!raw) return null;
  if (store.mode === "lite" && Array.isArray(raw)) {
    return {
      complexity_score: raw[0] ?? 0,
      dep_tree_depth: raw[1] ?? 0,
      sv_distance: raw[2] ?? 0,
      clause_density: raw[3] ?? 0,
      flesch_kincaid_grade: raw[4] ?? 0,
    };
  }
  return {
    complexity_score: raw.complexity_score ?? 0,
    dep_tree_depth: raw.dep_tree_depth ?? 0,
    sv_distance: raw.sv_distance ?? 0,
    clause_density: raw.clause_density ?? 0,
    flesch_kincaid_grade: raw.flesch_kincaid_grade ?? 0,
  };
}

export function getStructuralTwins(questionId, limit = 5) {
  if (!questionId) return [];
  const store = getTwinStore();
  const raw = store.data[questionId];
  if (!raw) return [];
  const arr = store.mode === "lite" ? raw : raw.twins;
  if (!Array.isArray(arr)) return [];
  return arr.slice(0, Math.max(1, limit));
}

export function getVocabCorpusStats(flashcardId) {
  if (flashcardId === undefined || flashcardId === null) return null;
  const store = getVocabStore();
  const raw = store.data[String(flashcardId)];
  if (!raw) return null;
  if (store.mode === "lite") {
    return {
      toeic_corpus_freq: raw.f ?? 0,
      corpus_percentile: raw.p ?? 0,
      priority_tier: TIER_EXPAND[raw.t] || "B_STANDARD",
      top_collocations: (raw.c || []).map(([phrase, freq, pmi]) => ({ phrase, freq, pmi })),
    };
  }
  return {
    toeic_corpus_freq: raw.toeic_corpus_freq ?? 0,
    corpus_percentile: raw.corpus_percentile ?? 0,
    priority_tier: raw.priority_tier || "B_STANDARD",
    top_collocations: raw.top_collocations || [],
  };
}

export function getTopToeicCollocations(limit = 50) {
  const store = getVocabStore();
  const safeLim = Math.min(100, Math.max(1, Number(limit) || 50));
  if (store.mode === "lite") {
    return store.top100.slice(0, safeLim).map(([phrase, freq, pmi]) => ({ phrase, freq, pmi }));
  }
  return store.top100.slice(0, safeLim);
}

export function getDs1Metadata() {
  const nlp = getNlpStore();
  const twin = getTwinStore();
  const vocab = getVocabStore();
  return {
    storageMode: nlp.mode,
    nlpEngine: nlp.engine,
    twinEngine: twin.engine,
    totalNlpQuestions: nlp.count,
    totalTwinIndexed: twin.count,
    totalFlashcardsRanked: vocab.count,
  };
}
