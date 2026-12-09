/**
 * Phase DS-1 & DS-4 Optimization: Static CDN Singleton Loader + Zero N+1 Client Hooks
 *
 * Instead of firing 1 Serverless API call per flashcard or per question (N+1),
 * loads compact static CDN bundles (`/data/ds/*_lite.json`, cached 24h + 7d SWR on Vercel Edge)
 * once per session via singleton Promises, with automatic fallback to `/api/ds/*`.
 *
 * Impact:
 *  - 0 KB added to Next.js JS bundle (loaded lazily only on TOEIC / Flashcard views)
 *  - 0 Vercel Serverless Function invocations for DS-1 & DS-4 lookups
 *  - 0ms UI latency on card #2..#N (instant synchronous Map/bundle lookup)
 */

import { useState, useEffect } from "react";

const TIER_EXPAND = {
  S: "S_CORE_2027",
  A: "A_HIGH_FREQ",
  B: "B_STANDARD",
};

const questionCache = new Map();
const vocabCache = new Map();
const minimalPairCache = new Map();

let _nlpBundlePromise = null;
let _nlpBundleData = null;

let _twinBundlePromise = null;
let _twinBundleData = null;

let _vocabBundlePromise = null;
let _vocabBundleData = null;

let _minimalPairsBundlePromise = null;
let _minimalPairsBundleData = null;

async function fetchStaticJson(url) {
  const res = await fetch(url, { cache: "force-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function loadNlpBundle() {
  if (_nlpBundleData) return Promise.resolve(_nlpBundleData);
  if (!_nlpBundlePromise) {
    _nlpBundlePromise = fetchStaticJson("/data/ds/nlp_complexity_lite.json")
      .then((json) => {
        _nlpBundleData = json?.d || null;
        return _nlpBundleData;
      })
      .catch(() => {
        _nlpBundlePromise = null;
        return null;
      });
  }
  return _nlpBundlePromise;
}

function loadTwinBundle() {
  if (_twinBundleData) return Promise.resolve(_twinBundleData);
  if (!_twinBundlePromise) {
    _twinBundlePromise = fetchStaticJson("/data/ds/twin_question_index_lite.json")
      .then((json) => {
        _twinBundleData = json?.d || null;
        return _twinBundleData;
      })
      .catch(() => {
        _twinBundlePromise = null;
        return null;
      });
  }
  return _twinBundlePromise;
}

function loadVocabBundle() {
  if (_vocabBundleData) return Promise.resolve(_vocabBundleData);
  if (!_vocabBundlePromise) {
    _vocabBundlePromise = fetchStaticJson("/data/ds/vocab_corpus_stats_lite.json")
      .then((json) => {
        _vocabBundleData = json?.d || null;
        return _vocabBundleData;
      })
      .catch(() => {
        _vocabBundlePromise = null;
        return null;
      });
  }
  return _vocabBundlePromise;
}

function loadMinimalPairsBundle() {
  if (_minimalPairsBundleData) return Promise.resolve(_minimalPairsBundleData);
  if (!_minimalPairsBundlePromise) {
    _minimalPairsBundlePromise = fetchStaticJson("/data/ds/minimal_pairs_lite.json")
      .then((json) => {
        _minimalPairsBundleData = json?.by_original_id || null;
        return _minimalPairsBundleData;
      })
      .catch(() => {
        _minimalPairsBundlePromise = null;
        return null;
      });
  }
  return _minimalPairsBundlePromise;
}

function expandNlpTuple(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    return {
      complexity_score: raw[0] ?? 0,
      dep_tree_depth: raw[1] ?? 0,
      sv_distance: raw[2] ?? 0,
      clause_density: raw[3] ?? 0,
      flesch_kincaid_grade: raw[4] ?? 0,
    };
  }
  return raw;
}

function expandVocabEntry(raw) {
  if (!raw) return null;
  return {
    toeic_corpus_freq: raw.f ?? raw.toeic_corpus_freq ?? 0,
    corpus_percentile: raw.p ?? raw.corpus_percentile ?? 0,
    priority_tier: TIER_EXPAND[raw.t] || raw.priority_tier || "B_STANDARD",
    top_collocations: Array.isArray(raw.c)
      ? raw.c.map(([phrase, freq, pmi]) => ({ phrase, freq, pmi }))
      : Array.isArray(raw.top_collocations)
      ? raw.top_collocations
      : [],
  };
}

function getQuestionDsProfileSync(questionId) {
  if (!questionId) return null;
  if (questionCache.has(questionId)) return questionCache.get(questionId);
  if (_nlpBundleData && _twinBundleData) {
    const nlp = expandNlpTuple(_nlpBundleData[questionId]);
    const rawTwins = _twinBundleData[questionId];
    const twins = Array.isArray(rawTwins) ? rawTwins.slice(0, 5) : [];
    const payload = { nlp, twins };
    questionCache.set(questionId, payload);
    return payload;
  }
  return null;
}

function getVocabDsStatsSync(flashcardId) {
  if (flashcardId === undefined || flashcardId === null) return null;
  const key = String(flashcardId);
  if (vocabCache.has(key)) return vocabCache.get(key);
  if (_vocabBundleData) {
    const stats = expandVocabEntry(_vocabBundleData[key]);
    vocabCache.set(key, stats);
    return stats;
  }
  return null;
}

function getMinimalPairSync(questionId) {
  if (!questionId) return null;
  if (minimalPairCache.has(questionId)) return minimalPairCache.get(questionId);
  if (_minimalPairsBundleData) {
    const pair = _minimalPairsBundleData[questionId] || null;
    minimalPairCache.set(questionId, pair);
    return pair;
  }
  return null;
}

export async function fetchQuestionDsProfile(questionId) {
  if (!questionId) return null;
  const syncHit = getQuestionDsProfileSync(questionId);
  if (syncHit !== null) return syncHit;

  const [nlpData, twinData] = await Promise.all([loadNlpBundle(), loadTwinBundle()]);
  if (nlpData || twinData) {
    const nlp = nlpData ? expandNlpTuple(nlpData[questionId]) : null;
    const rawTwins = twinData ? twinData[questionId] : null;
    const twins = Array.isArray(rawTwins) ? rawTwins.slice(0, 5) : [];
    const payload = { nlp, twins };
    questionCache.set(questionId, payload);
    return payload;
  }

  // Fallback to Serverless API only if static CDN bundle fails
  try {
    const res = await fetch(`/api/ds/enrichment?type=question&id=${encodeURIComponent(questionId)}`);
    if (!res.ok) return null;
    const data = await res.json();
    const payload = { nlp: data.nlp || null, twins: Array.isArray(data.twins) ? data.twins : [] };
    questionCache.set(questionId, payload);
    return payload;
  } catch {
    return null;
  }
}

export async function fetchVocabDsStats(flashcardId) {
  if (flashcardId === undefined || flashcardId === null) return null;
  const key = String(flashcardId);
  const syncHit = getVocabDsStatsSync(key);
  if (syncHit !== null) return syncHit;

  const vocabData = await loadVocabBundle();
  if (vocabData) {
    const stats = expandVocabEntry(vocabData[key]);
    vocabCache.set(key, stats);
    return stats;
  }

  // Fallback to Serverless API only if static CDN bundle fails
  try {
    const res = await fetch(`/api/ds/enrichment?type=vocab&id=${encodeURIComponent(key)}`);
    if (!res.ok) return null;
    const data = await res.json();
    const stats = data.stats || null;
    vocabCache.set(key, stats);
    return stats;
  } catch {
    return null;
  }
}

export async function fetchMinimalPair(questionId) {
  if (!questionId) return null;
  const syncHit = getMinimalPairSync(questionId);
  if (syncHit !== null) return syncHit;

  const pairsData = await loadMinimalPairsBundle();
  if (pairsData) {
    const pair = pairsData[questionId] || null;
    minimalPairCache.set(questionId, pair);
    return pair;
  }

  // Fallback to Serverless API only if static CDN bundle fails
  try {
    const res = await fetch(`/api/ds/minimal-pairs?questionId=${encodeURIComponent(questionId)}`);
    if (!res.ok) return null;
    const data = await res.json();
    const pair = data?.pair || null;
    minimalPairCache.set(questionId, pair);
    return pair;
  } catch {
    return null;
  }
}

export function prefetchVocabDsBundle() {
  return loadVocabBundle();
}

export function useQuestionDsProfile(questionId) {
  const [profile, setProfile] = useState(() => getQuestionDsProfileSync(questionId));

  useEffect(() => {
    if (!questionId) {
      setProfile(null);
      return;
    }
    const syncHit = getQuestionDsProfileSync(questionId);
    if (syncHit !== null) {
      setProfile(syncHit);
      return;
    }
    let active = true;
    fetchQuestionDsProfile(questionId).then((res) => {
      if (active) setProfile(res);
    });
    return () => {
      active = false;
    };
  }, [questionId]);

  return profile;
}

export function useVocabDsStats(flashcardId) {
  const key = flashcardId !== undefined && flashcardId !== null ? String(flashcardId) : "";
  const [stats, setStats] = useState(() => (key ? getVocabDsStatsSync(key) : null));

  useEffect(() => {
    if (!key) {
      setStats(null);
      return;
    }
    const syncHit = getVocabDsStatsSync(key);
    if (syncHit !== null) {
      setStats(syncHit);
      return;
    }
    let active = true;
    fetchVocabDsStats(key).then((res) => {
      if (active) setStats(res);
    });
    return () => {
      active = false;
    };
  }, [key]);

  return stats;
}

export function useMinimalPair(questionId) {
  const [pair, setPair] = useState(() => getMinimalPairSync(questionId));

  useEffect(() => {
    if (!questionId) {
      setPair(null);
      return;
    }
    const syncHit = getMinimalPairSync(questionId);
    if (syncHit !== null) {
      setPair(syncHit);
      return;
    }
    let active = true;
    fetchMinimalPair(questionId).then((res) => {
      if (active) setPair(res);
    });
    return () => {
      active = false;
    };
  }, [questionId]);

  return pair;
}
