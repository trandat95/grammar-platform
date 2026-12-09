/**
 * Phase DS-1: Lightweight O(1) Runtime Loader for Data Science Enrichments
 * Reads precomputed sidecar indexes in `data/ds/` without bundling heavy Python/ML runtimes.
 * Safe against empty/stub files so Next.js build & runtime never fail.
 */

import nlpFeaturesDb from "../../data/ds/question_nlp_features.json";
import twinIndexDb from "../../data/ds/twin_question_index.json";
import vocabCorpusDb from "../../data/ds/vocab_corpus_stats.json";

export function getQuestionNlpProfile(questionId) {
  if (!questionId) return null;
  const items = nlpFeaturesDb?.items || {};
  return items[questionId] || null;
}

export function getStructuralTwins(questionId, limit = 5) {
  if (!questionId) return [];
  const entry = twinIndexDb?.index?.[questionId];
  if (!entry || !Array.isArray(entry.twins)) return [];
  return entry.twins.slice(0, Math.max(1, limit));
}

export function getSemanticNeighbors(questionId, limit = 3) {
  if (!questionId) return [];
  const entry = twinIndexDb?.index?.[questionId];
  if (!entry || !Array.isArray(entry.semantic_neighbors)) return [];
  return entry.semantic_neighbors.slice(0, Math.max(1, limit));
}

export function getVocabCorpusStats(flashcardId) {
  if (flashcardId === undefined || flashcardId === null) return null;
  const map = vocabCorpusDb?.flashcards || {};
  return map[String(flashcardId)] || null;
}

export function getTopToeicCollocations(limit = 50) {
  const list = Array.isArray(vocabCorpusDb?.top_200_toeic_collocations)
    ? vocabCorpusDb.top_200_toeic_collocations
    : [];
  return list.slice(0, Math.max(1, limit));
}

export function getDs1Metadata() {
  return {
    nlpEngine: nlpFeaturesDb?.engine || "stub",
    totalNlpQuestions: nlpFeaturesDb?.total_questions || 0,
    totalTwinIndexed: twinIndexDb?.total_indexed || 0,
    totalFlashcardsRanked: vocabCorpusDb?.total_flashcards_ranked || 0,
  };
}
