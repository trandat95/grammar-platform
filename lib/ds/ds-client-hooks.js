/**
 * Phase DS-1 Enhancement: Lightweight Client Hooks & In-Memory Cache
 * Fetches DS-1 NLP, Structural Twins & PMI Collocations via `/api/ds/enrichment`
 * without importing heavy JSON into the Next.js client bundle.
 */

import { useState, useEffect } from "react";

const questionCache = new Map();
const vocabCache = new Map();

export async function fetchQuestionDsProfile(questionId) {
  if (!questionId) return null;
  if (questionCache.has(questionId)) return questionCache.get(questionId);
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
  if (vocabCache.has(key)) return vocabCache.get(key);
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

export function useQuestionDsProfile(questionId) {
  const [profile, setProfile] = useState(() => (questionId ? questionCache.get(questionId) || null : null));

  useEffect(() => {
    if (!questionId) {
      setProfile(null);
      return;
    }
    if (questionCache.has(questionId)) {
      setProfile(questionCache.get(questionId));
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
  const [stats, setStats] = useState(() => (key ? vocabCache.get(key) || null : null));

  useEffect(() => {
    if (!key) {
      setStats(null);
      return;
    }
    if (vocabCache.has(key)) {
      setStats(vocabCache.get(key));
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
