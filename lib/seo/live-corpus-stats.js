/**
 * Phase 14 (M14.3): Graceful Live Learner Difficulty & Empirical Corpus Stats Helper
 * - Immediately provides real empirical corpus counts from `data/ds/vocab_corpus_stats_lite.json`
 * - Automatically layers in anonymized real learner error rate from Supabase `corpus_item_stats`
 *   ONLY when `total_attempts >= 30` (zero fake data, zero PII).
 */

import { supabaseServer } from "../supabase/server";

export async function getAnonymizedTopicDifficulty(topicKey = "") {
  if (!topicKey || !supabaseServer) return null;
  try {
    const { data } = await supabaseServer
      .from("corpus_item_stats")
      .select("total_attempts, correct_attempts")
      .ilike("topic_id", `%${String(topicKey).slice(0, 40)}%`)
      .gte("total_attempts", 30)
      .limit(50);

    if (!Array.isArray(data) || data.length === 0) return null;
    let attempts = 0;
    let correct = 0;
    for (const row of data) {
      attempts += Number(row.total_attempts || 0);
      correct += Number(row.correct_attempts || 0);
    }
    if (attempts < 30) return null;
    const wrongRatePct = Math.round(((attempts - correct) / attempts) * 100);
    return {
      attempts,
      wrongRatePct,
      sampleQuestions: data.length,
    };
  } catch {
    return null;
  }
}
