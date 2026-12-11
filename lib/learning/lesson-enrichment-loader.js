/**
 * Phase 19 (M19.1): Unified Lesson Enrichment Loader
 * Provides O(1) lookup for 5-layer rich content (Mental Model, Memory Hook,
 * Confusion Matrix, Workplace Bilingual Examples, Vietnamese Traps, and
 * 3 Real-World New TOEIC 2027 Part 5 Questions) per lesson code.
 */

import enrichmentsData from "../../data/ui/lesson_enrichments_v2.json" with { type: "json" };

export function getLessonEnrichment(lessonOrCode) {
  if (!lessonOrCode) return null;
  const code =
    typeof lessonOrCode === "string"
      ? lessonOrCode
      : lessonOrCode.code || lessonOrCode.lessonCode || lessonOrCode.id || "";
  if (!code) return null;
  const map = enrichmentsData?.lessons || {};
  return map[code] || map[String(code).toUpperCase()] || null;
}

export function getEnrichmentStats() {
  return {
    totalLessons: enrichmentsData?.total_lessons || 0,
    handcraftedRichLessons: enrichmentsData?.handcrafted_rich_lessons || 0,
    totalLinkedToeicQuestions: enrichmentsData?.total_linked_toeic_questions || 0,
  };
}
