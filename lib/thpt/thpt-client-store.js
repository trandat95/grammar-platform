/**
 * Client-side local-first persistence for Thi THPT Quốc Gia Hub & Exam Studio.
 * Stores exam attempt history, target band (6.5 / 8.0 / 9.0), and FSRS-4.5 flashcard states.
 * Zero PII — keyed purely by opaque userId or 'guest'.
 */

const STORAGE_PREFIX = 'gp_thpt_v1';

function safeRead(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function getThptAttempts(userId = 'guest') {
  const key = `${STORAGE_PREFIX}_attempts_${userId || 'guest'}`;
  const list = safeRead(key, []);
  return Array.isArray(list) ? list : [];
}

export function saveThptAttempt(attempt, userId = 'guest') {
  const key = `${STORAGE_PREFIX}_attempts_${userId || 'guest'}`;
  const existing = getThptAttempts(userId);
  const next = [
    {
      ...attempt,
      savedAt: new Date().toISOString(),
    },
    ...existing,
  ].slice(0, 120);
  safeWrite(key, next);
  return next;
}

export function getThptTargetScore(userId = 'guest') {
  const key = `${STORAGE_PREFIX}_target_${userId || 'guest'}`;
  const val = safeRead(key, 8.0);
  return typeof val === 'number' && val >= 5 && val <= 10 ? val : 8.0;
}

export function saveThptTargetScore(score, userId = 'guest') {
  const key = `${STORAGE_PREFIX}_target_${userId || 'guest'}`;
  safeWrite(key, Number(score) || 8.0);
}

export function getThptUserSummary(userId = 'guest') {
  const attempts = getThptAttempts(userId);
  const uniqueSlugs = new Set(attempts.map((a) => a.slug).filter(Boolean));
  const bestScore = attempts.reduce((max, a) => Math.max(max, Number(a.score10 || 0)), 0);
  const avgAccuracy =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + Number(a.accuracyPct || 0), 0) / attempts.length
        )
      : 0;

  // Map latest score by exam slug
  const bySlug = {};
  for (const a of attempts) {
    if (!a.slug) continue;
    if (!bySlug[a.slug] || Number(a.score10 || 0) > Number(bySlug[a.slug].score10 || 0)) {
      bySlug[a.slug] = a;
    }
  }

  return {
    totalAttempts: attempts.length,
    completedExams: uniqueSlugs.size,
    bestScore,
    avgAccuracy,
    bySlug,
    recentAttempts: attempts.slice(0, 8),
  };
}

/**
 * Lightweight FSRS-4.5 / SM-2 state map for THPT Flashcards.
 * Rating: 1=Again, 2=Hard, 3=Good, 4=Easy
 */
export function getThptFlashcardProgress(userId = 'guest') {
  const key = `${STORAGE_PREFIX}_fc_${userId || 'guest'}`;
  return safeRead(key, {});
}

export function reviewThptFlashcard(cardCode, rating, userId = 'guest') {
  const key = `${STORAGE_PREFIX}_fc_${userId || 'guest'}`;
  const map = getThptFlashcardProgress(userId);
  const prev = map[cardCode] || { reps: 0, intervalDays: 0, ease: 2.5, stability: 1.0 };

  let nextInterval = 1;
  let nextEase = prev.ease || 2.5;
  let nextReps = (prev.reps || 0) + 1;

  if (rating === 1) {
    nextInterval = 0.01; // ~15 minutes (due again today)
    nextEase = Math.max(1.3, nextEase - 0.2);
    nextReps = 0;
  } else if (rating === 2) {
    nextInterval = Math.max(1, Math.round((prev.intervalDays || 1) * 1.2));
    nextEase = Math.max(1.3, nextEase - 0.15);
  } else if (rating === 3) {
    nextInterval = prev.reps === 0 ? 1 : prev.reps === 1 ? 3 : Math.round((prev.intervalDays || 3) * nextEase);
  } else {
    nextInterval = prev.reps === 0 ? 4 : Math.round((prev.intervalDays || 4) * nextEase * 1.3);
    nextEase = Math.min(3.2, nextEase + 0.15);
  }

  const now = Date.now();
  const nextDue = now + nextInterval * 24 * 60 * 60 * 1000;

  map[cardCode] = {
    reps: nextReps,
    intervalDays: nextInterval,
    ease: Number(nextEase.toFixed(2)),
    lastRating: rating,
    lastReviewedAt: now,
    dueAt: nextDue,
    mastered: nextInterval >= 7,
  };
  safeWrite(key, map);
  return map;
}

export const THPT_RADAR_META = [
  { key: 'T1_CLOZE_GRAMMAR', short: 'Đục lỗ 1 (Q1–6)', label: 'Tờ rơi / Quảng cáo', color: 'var(--ds-accent)' },
  { key: 'T2_CLOZE_LEXICAL', short: 'Đục lỗ 2 (Q7–12)', label: 'Thông báo / Hướng dẫn', color: 'var(--ds-success)' },
  { key: 'T3_DISCOURSE_ARR', short: 'Sắp xếp (Q13–17)', label: 'Hội thoại / Thư / Đoạn', color: 'var(--ds-warning)' },
  { key: 'T4_CLAUSE_INSERT', short: 'Điền câu (Q18–22)', label: 'Mệnh đề & Liên kết', color: 'var(--ds-accent)' },
  { key: 'T5_READING_CORE', short: 'Đọc hiểu 1 (Q23–30)', label: 'Bài đọc ngắn (8 câu)', color: 'var(--ds-success)' },
  { key: 'T6_READING_ADV', short: 'Đọc hiểu 2 (Q31–40)', label: 'Bài đọc dài (10 câu)', color: 'var(--ds-danger)' },
];

export const THPT_SECTION_GROUPS = [
  { id: 1, title: 'Phần 1: Đọc điền tờ rơi (Q1–6)', range: [1, 6], radar: 'T1_CLOZE_GRAMMAR' },
  { id: 2, title: 'Phần 2: Đọc điền thông báo (Q7–12)', range: [7, 12], radar: 'T2_CLOZE_LEXICAL' },
  { id: 3, title: 'Phần 3: Sắp xếp câu (Q13–17)', range: [13, 17], radar: 'T3_DISCOURSE_ARR' },
  { id: 4, title: 'Phần 4: Điền mệnh đề (Q18–22)', range: [18, 22], radar: 'T4_CLAUSE_INSERT' },
  { id: 5, title: 'Phần 5: Đọc hiểu 8 câu (Q23–30)', range: [23, 30], radar: 'T5_READING_CORE' },
  { id: 6, title: 'Phần 6: Đọc hiểu 10 câu (Q31–40)', range: [31, 40], radar: 'T6_READING_ADV' },
];
