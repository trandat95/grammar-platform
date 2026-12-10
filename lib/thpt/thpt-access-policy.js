/**
 * Unified Free vs VIP Access Policy for Thi THPT Quốc Gia.
 * Reuses the platform's single VIP entitlement (`useToeicEntitlement().isVip`):
 * - Both 200-minute Free VIP Trial and active VIP Keys unlock 100% THPT VIP features automatically.
 * - Keeps generous Free tier (Diagnostic 15m, 3 Original 2027 exams, Weekly National Mock,
 *   20 Province/School exams, Sổ Câu Sai, first 10 questions of all 6 drills, first 100 vocab words).
 */

import { getWeeklyFeaturedThptExam } from './thpt-client-store';

export const FREE_ORIGINAL_SLUGS = new Set([
  'gp-thpt-2027-01',
  'gp-thpt-2027-02',
  'gp-thpt-2027-03',
]);

export const FREE_CORPUS_EXAM_LIMIT = 20;

export function isThptExamFree(examMeta, allExamsIndex = []) {
  if (!examMeta) return true;

  // Weekly Featured National Mock Exam is ALWAYS Free for everyone to compete!
  const weekly = getWeeklyFeaturedThptExam(allExamsIndex);
  if (weekly && weekly.slug === examMeta.slug) return true;

  if (examMeta.is_exclusive_original) {
    return FREE_ORIGINAL_SLUGS.has(examMeta.slug);
  }

  // First 20 corpus exams in index are Free
  const corpusList = allExamsIndex.filter((e) => !e.is_exclusive_original);
  const idx = corpusList.findIndex((e) => e.slug === examMeta.slug);
  return idx >= 0 && idx < FREE_CORPUS_EXAM_LIMIT;
}

export function canAccessThptExam(examMeta, allExamsIndex = [], isVip = false) {
  if (isVip) return true;
  return isThptExamFree(examMeta, allExamsIndex);
}
