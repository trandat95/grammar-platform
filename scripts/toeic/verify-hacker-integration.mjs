#!/usr/bin/env node
/**
 * Phase 15 — Milestone M15.5: End-to-End Verification Gate for TOEIC Hacker 2 & 3
 * Verifies:
 *   1. ToeicRepository loads all 4 series (ETS2024, ETS2026, HACKER_2, HACKER_3)
 *   2. getQuestionById() resolves underscore IDs (HACKER_2_T01_Q101, HACKER_3_T10_Q200)
 *   3. Dictation tracks load for HACKER_2 & HACKER_3 (54 tracks/test)
 *   4. Phase 13 Grammar Bridge resolves all Hacker 2 & 3 topic IDs without fallback errors
 */

import ToeicRepository from "../../lib/toeic/toeic-repository.js";
import { resolveToeicToGrammarQuest } from "../../lib/toeic/toeic-grammar-bridge.js";

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error(`❌ FAIL: ${msg}`);
    failed++;
  } else {
    console.log(`✅ PASS: ${msg}`);
  }
}

console.log("\n🧪 [M15.5] Running TOEIC Hacker 2 & 3 Integration Smoke Test...\n");

// 1. Repository test loading
for (const series of ["ETS2024", "ETS2026", "HACKER_2", "HACKER_3"]) {
  const t1 = ToeicRepository.getTestQuestionsAndPassages(series, 1, "full");
  assert(
    t1 && Array.isArray(t1.questions) && t1.questions.length === 200,
    `${series} Test 01 loads 200 questions (got ${t1?.questions?.length || 0})`
  );
  const t10 = ToeicRepository.getTestQuestionsAndPassages(series, 10, "full");
  assert(
    t10 && Array.isArray(t10.questions) && t10.questions.length === 200,
    `${series} Test 10 loads 200 questions (got ${t10?.questions?.length || 0})`
  );
}

// 2. Underscore Question ID Lookup (Regex fix)
for (const qid of ["HACKER_2_T01_Q101", "HACKER_2_T05_Q150", "HACKER_3_T01_Q101", "HACKER_3_T10_Q200"]) {
  const q = ToeicRepository.getQuestionById(qid);
  assert(q && q.id === qid && q.correct_answer, `getQuestionById('${qid}') resolved (ans=${q?.correct_answer})`);
}

// 3. Dictation tracks
for (const series of ["HACKER_2", "HACKER_3"]) {
  const tracks = ToeicRepository.getDictationTracks(series, 1);
  assert(
    Array.isArray(tracks) && tracks.length >= 50,
    `${series} Test 01 Dictation loads ${tracks?.length || 0} tracks`
  );
}

// 4. Phase 13 Grammar Bridge coverage
const hackerTopics = [
  "GRM_PRON_RELATIVE",
  "GRM_COND_INVERSION",
  "GRM_COMP_QUANTIFIER",
  "GRM_CONN_PREP_MEANING",
  "GRM_CONN_TRANSITION",
  "COH_P6_SENTENCE_INSERT",
  "VOC_COLLOCATION",
  "VOC_PHRASAL_PREP",
  "RC_P7_DETAIL_MAIN",
  "RC_P7_INFERENCE_CROSS",
];
for (const tid of hackerTopics) {
  const res = resolveToeicToGrammarQuest({ topicId: tid });
  assert(
    res && res.resolvedTopicId === tid && res.questHref.includes("track=commuter"),
    `Grammar Bridge resolves ${tid} -> Chapter ${res?.chapterNumber} (${res?.lessonCode})`
  );
}

console.log("");
if (failed > 0) {
  console.error(`❌ [M15.5] Verification failed with ${failed} error(s).`);
  process.exit(1);
}
console.log("🎉 [M15.5] ALL SMOKE TESTS PASSED 100% — Ready for Production Deploy!");
