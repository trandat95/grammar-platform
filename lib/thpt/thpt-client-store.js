/**
 * Client-side local-first persistence & Cloud Sync bridge for Thi THPT Quốc Gia.
 * Features:
 * - Exam attempts, Score Trajectory, Target Score & Province preference
 * - Auto-Save Resume Drafts (never lose work on refresh/network drop)
 * - Latest 15-minute Diagnostic result & 6-axis radar
 * - Mistakes Notebook (auto-collected across Exams, Drills & Diagnostic)
 * - Daily Study Goal, Dynamic Weekly Plan & Exam Season Milestones
 * - Weekly Featured National Mock Exam selector (resets every Monday)
 * - Seamless Guest -> Cloud Supabase Merge (`syncThptWithCloud`)
 */

import { recordQuestionAttemptOutcome } from '../learning/question-mistake-tracker';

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

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * ISO Week Key (e.g. "2026-W50") — resets every Monday for Weekly Leaderboard & Featured Mock Exam.
 */
export function getCurrentWeekKey(dateInput = new Date()) {
  const d = new Date(Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Picks 1 featured Weekly National Mock Exam deterministically from the 20 Exclusive Original Exams.
 */
export function getWeeklyFeaturedThptExam(examsIndex = []) {
  const exclusives = examsIndex.filter((e) => e.is_exclusive_original);
  const pool = exclusives.length > 0 ? exclusives : examsIndex;
  if (pool.length === 0) return null;
  const weekKey = getCurrentWeekKey();
  const weekNum = Number(weekKey.split('-W')[1] || 1);
  const idx = (weekNum - 1) % pool.length;
  return {
    ...pool[idx],
    weekKey,
  };
}

/**
 * Computes days & weeks remaining until the upcoming June THPT National Exam (June 11).
 */
export function getThptCountdownInfo(now = new Date()) {
  let targetYear = now.getFullYear();
  let examDate = new Date(targetYear, 5, 11, 7, 30, 0); // June 11 (month 5 is June)
  if (examDate.getTime() <= now.getTime()) {
    targetYear += 1;
    examDate = new Date(targetYear, 5, 11, 7, 30, 0);
  }
  const diffMs = examDate.getTime() - now.getTime();
  const daysLeft = Math.max(1, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
  const weeksLeft = Math.max(1, Math.ceil(daysLeft / 7));
  return {
    targetYear,
    daysLeft,
    weeksLeft,
    examDateLabel: `11/06/${targetYear}`,
  };
}

export const VN_PROVINCES_TOP = [
  'Toàn quốc',
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Hải Phòng',
  'Đà Nẵng',
  'Nghệ An',
  'Thanh Hóa',
  'Bắc Ninh',
  'Hải Dương',
  'Ninh Bình',
  'Phú Thọ',
  'Hưng Yên',
  'Vĩnh Phúc',
  'Quảng Ninh',
  'Hà Tĩnh',
  'Quảng Nam',
  'Cần Thơ',
  'Bình Dương',
  'Đồng Nai',
  'Khác',
];

export function getThptUserProvince(userId = 'guest') {
  return safeRead(`${STORAGE_PREFIX}_province_${userId || 'guest'}`, 'Toàn quốc');
}

export function saveThptUserProvince(province, userId = 'guest') {
  safeWrite(`${STORAGE_PREFIX}_province_${userId || 'guest'}`, province || 'Toàn quốc');
}

// =========================================================================
// 1. EXAM ATTEMPTS & TARGET SCORE
// =========================================================================
export function getThptAttempts(userId = 'guest') {
  const key = `${STORAGE_PREFIX}_attempts_${userId || 'guest'}`;
  const list = safeRead(key, []);
  return Array.isArray(list) ? list : [];
}

export function saveThptAttempt(attempt, userId = 'guest') {
  const key = `${STORAGE_PREFIX}_attempts_${userId || 'guest'}`;
  const existing = getThptAttempts(userId);
  const nowIso = new Date().toISOString();
  const enriched = {
    ...attempt,
    clientKey: attempt.clientKey || `${attempt.slug || 'exam'}_${Date.now()}`,
    weekKey: attempt.weekKey || getCurrentWeekKey(),
    savedAt: attempt.savedAt || nowIso,
  };
  const next = [enriched, ...existing].slice(0, 120);
  safeWrite(key, next);
  if (attempt?.total > 0) {
    recordThptDailyActivity(attempt.total, userId);
  }
  return enriched;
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
  const avgScore =
    attempts.length > 0
      ? Number(
          (attempts.reduce((sum, a) => sum + Number(a.score10 || 0), 0) / attempts.length).toFixed(2)
        )
      : 0;
  const avgAccuracy =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + Number(a.accuracyPct || 0), 0) / attempts.length
        )
      : 0;

  const currentWeek = getCurrentWeekKey();
  const weeklyExamCount = attempts.filter((a) => a.weekKey === currentWeek).length;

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
    avgScore,
    avgAccuracy,
    weeklyExamCount,
    bySlug,
    recentAttempts: attempts.slice(0, 12),
  };
}

// =========================================================================
// 1B. AUTO-SAVE RESUME DRAFTS (NEVER LOSE WORK ON REFRESH / NETWORK DROP)
// =========================================================================
export function getThptDraft(slug, userId = 'guest') {
  if (!slug) return null;
  const map = safeRead(`${STORAGE_PREFIX}_drafts_${userId || 'guest'}`, {});
  return map[slug] || null;
}

export function saveThptDraft(slug, draft, userId = 'guest') {
  if (!slug) return;
  const key = `${STORAGE_PREFIX}_drafts_${userId || 'guest'}`;
  const map = safeRead(key, {});
  map[slug] = {
    ...draft,
    slug,
    updatedAt: new Date().toISOString(),
  };
  safeWrite(key, map);
}

export function clearThptDraft(slug, userId = 'guest') {
  if (!slug) return;
  const key = `${STORAGE_PREFIX}_drafts_${userId || 'guest'}`;
  const map = safeRead(key, {});
  if (map[slug]) {
    delete map[slug];
    safeWrite(key, map);
  }
}

export function getLatestThptDraft(userId = 'guest') {
  const map = safeRead(`${STORAGE_PREFIX}_drafts_${userId || 'guest'}`, {});
  const list = Object.values(map).filter((d) => d && d.answeredCount > 0);
  if (list.length === 0) return null;
  list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  return list[0];
}

// =========================================================================
// 2. DIAGNOSTIC PLACEMENT TEST (15 MIN / 20 QUESTIONS)
// =========================================================================
export function getThptLatestDiagnostic(userId = 'guest') {
  const key = `${STORAGE_PREFIX}_diag_${userId || 'guest'}`;
  return safeRead(key, null);
}

export function saveThptDiagnosticResult(result, userId = 'guest') {
  const key = `${STORAGE_PREFIX}_diag_${userId || 'guest'}`;
  const payload = {
    ...result,
    completedAt: result.completedAt || new Date().toISOString(),
  };
  safeWrite(key, payload);
  recordThptDailyActivity(result?.total || 20, userId);
  return payload;
}

export function classifyThptLevel(score10) {
  const s = Number(score10) || 0;
  if (s >= 9.0) {
    return {
      label: 'Xuất sắc (9.0+)',
      tone: 'success',
      summary: 'Nền tảng vững vàng ở cả 6 phần. Tập trung luyện đề 2027 nâng cao và bẫy đọc hiểu để chạm mốc 9.5–10 điểm.',
      recommendedExam: 'gp-thpt-2027-16',
    };
  }
  if (s >= 8.0) {
    return {
      label: 'Khá Giỏi (8.0–8.9)',
      tone: 'success',
      summary: 'Bạn đã nắm chắc phần lớn kiến thức trọng tâm. Hãy xử lý triệt để 1–2 dạng bài hay mất điểm để bứt phá lên 9+.',
      recommendedExam: 'gp-thpt-2027-08',
    };
  }
  if (s >= 6.5) {
    return {
      label: 'Khá (6.5–7.9)',
      tone: 'accent',
      summary: 'Đủ sức vượt mục tiêu 7–8 điểm. Tập trung tăng tốc độ đọc hiểu và tránh bẫy ngữ pháp ở phần Đọc điền & Sắp xếp.',
      recommendedExam: 'gp-thpt-2027-03',
    };
  }
  if (s >= 5.0) {
    return {
      label: 'Trung bình (5.0–6.4)',
      tone: 'warning',
      summary: 'Cần củng cố chắc các dạng ăn điểm nhanh (Đọc điền tờ rơi, Sắp xếp hội thoại) và học đều 20 từ vựng hay thi mỗi ngày.',
      recommendedExam: 'gp-thpt-2027-01',
    };
  }
  return {
    label: 'Cần lấy lại gốc (< 5.0)',
    tone: 'danger',
    summary: 'Đừng lo! Hãy bắt đầu từ 6 gói luyện dạng bài cơ bản kèm lời giải chi tiết 5 bước và ôn 703 từ vựng hay thi để tăng nhanh lên 6.5+.',
    recommendedExam: 'gp-thpt-2027-01',
  };
}

// =========================================================================
// 3. MISTAKES NOTEBOOK (AUTO-COLLECTED WRONG QUESTIONS)
// =========================================================================
export function getThptMistakes(userId = 'guest') {
  const key = `${STORAGE_PREFIX}_mistakes_${userId || 'guest'}`;
  const list = safeRead(key, []);
  return Array.isArray(list) ? list : [];
}

export function recordThptMistakes(items = [], userId = 'guest') {
  if (!Array.isArray(items) || items.length === 0) return getThptMistakes(userId);
  const key = `${STORAGE_PREFIX}_mistakes_${userId || 'guest'}`;
  const existing = getThptMistakes(userId);
  const byId = new Map(existing.map((m) => [m.id, m]));

  for (const item of items) {
    if (!item?.id || !item?.correct_answer) continue;
    // Record unified attempt outcome BEFORE mutating gp_thpt_v1_mistakes so legacy seeding stays exact
    recordQuestionAttemptOutcome({
      questionId: item.id,
      isCorrect: false,
      selectedChoice: item.userChoice || '',
      userId,
    });
    const prev = byId.get(item.id);
    byId.set(item.id, {
      id: item.id,
      number: item.number || item.original_number || 1,
      sourceTitle: item.sourceTitle || item.exam_title || item.source_exam_title || 'Đề thi THPT',
      radar_group: item.radar_group || 'T1_CLOZE_GRAMMAR',
      question_subtype: item.question_subtype || '',
      stem: item.stem || '',
      utterances: item.utterances || null,
      passage_excerpt: item.passage_excerpt || '',
      options: item.options || {},
      correct_answer: item.correct_answer,
      lastWrongChoice: item.userChoice || '',
      linked_lesson_id: item.linked_lesson_id || null,
      explanation_vi: item.explanation_vi || '',
      structured_explanation: item.structured_explanation || null,
      ai_analysis: item.ai_analysis || null,
      wrongCount: (prev?.wrongCount || 0) + 1,
      resolved: false,
      updatedAt: new Date().toISOString(),
    });
  }

  const next = Array.from(byId.values())
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 180);
  safeWrite(key, next);
  return next;
}

export function resolveThptMistake(questionId, userId = 'guest') {
  recordQuestionAttemptOutcome({
    questionId,
    isCorrect: true,
    userId,
  });
  const key = `${STORAGE_PREFIX}_mistakes_${userId || 'guest'}`;
  const existing = getThptMistakes(userId);
  const next = existing.map((m) =>
    m.id === questionId ? { ...m, resolved: true, resolvedAt: new Date().toISOString() } : m
  );
  safeWrite(key, next);
  return next;
}

// =========================================================================
// 4. DAILY GOAL, DYNAMIC WEEKLY PLAN & MILESTONES
// =========================================================================
export function getThptDailyGoal(userId = 'guest') {
  const key = `${STORAGE_PREFIX}_daily_${userId || 'guest'}`;
  const today = getTodayStr();
  const data = safeRead(key, { date: today, solvedToday: 0, dailyTarget: 20, streak: 0, lastActiveDate: null });
  if (data.date !== today) {
    return {
      ...data,
      date: today,
      solvedToday: 0,
    };
  }
  return data;
}

export function recordThptDailyActivity(count = 1, userId = 'guest') {
  const key = `${STORAGE_PREFIX}_daily_${userId || 'guest'}`;
  const today = getTodayStr();
  const prev = safeRead(key, { date: today, solvedToday: 0, dailyTarget: 20, streak: 0, lastActiveDate: null });

  let nextStreak = prev.streak || 0;
  if (prev.lastActiveDate !== today) {
    if (prev.lastActiveDate) {
      const diffDays = Math.round(
        (new Date(today).getTime() - new Date(prev.lastActiveDate).getTime()) / (24 * 60 * 60 * 1000)
      );
      nextStreak = diffDays === 1 ? nextStreak + 1 : 1;
    } else {
      nextStreak = 1;
    }
  }

  const solvedToday = (prev.date === today ? prev.solvedToday || 0 : 0) + Number(count || 0);
  const next = {
    date: today,
    solvedToday,
    dailyTarget: prev.dailyTarget || 20,
    streak: nextStreak,
    lastActiveDate: today,
  };
  safeWrite(key, next);
  return next;
}

export function computeThptWeeklyPlan({
  targetScore = 8.0,
  summary,
  latestDiag,
  pendingMistakes = 0,
  latestDraft = null,
  weeklyExam = null,
}) {
  const currentScore = summary?.avgScore || latestDiag?.score10 || 5.5;
  const gap = Math.max(0, Number(targetScore) - Number(currentScore));
  const weeklyExamTarget = gap >= 2.0 ? 3 : gap >= 1.0 ? 2 : 1;
  const weeklyDone = summary?.weeklyExamCount || 0;

  // Smart Next Best Action (single highest-leverage button on /thpt)
  let nextAction = null;
  if (latestDraft) {
    nextAction = {
      tag: 'Đang làm dở',
      title: `Tiếp tục ${latestDraft.title || 'đề đang làm'} (${latestDraft.answeredCount}/40 câu)`,
      cta: 'Làm tiếp ngay →',
      href: `/thpt/tests/${latestDraft.slug}`,
      tone: 'warning',
    };
  } else if (!latestDiag && (summary?.totalAttempts || 0) === 0) {
    nextAction = {
      tag: 'Bước khởi đầu khuyên dùng',
      title: 'Đo Trình Độ THPT 15 Phút để nhận điểm dự kiến & lộ trình riêng',
      cta: 'Đo trình độ ngay →',
      href: '/thpt/diagnostic',
      tone: 'accent',
    };
  } else if (pendingMistakes >= 5) {
    nextAction = {
      tag: 'Vá lỗ hổng trước khi thi đề mới',
      title: `Dọn sạch ${pendingMistakes} câu từng làm sai trong Sổ Tay Câu Sai`,
      cta: 'Ôn câu sai ngay →',
      href: '/thpt/mistakes',
      tone: 'danger',
    };
  } else if (weeklyExam && !summary?.bySlug?.[weeklyExam.slug]) {
    nextAction = {
      tag: 'Sự kiện Đề Thi Thử Toàn Quốc Tuần Này',
      title: `Thi ${weeklyExam.title} để đua Bảng Xếp Hạng Tuần`,
      cta: 'Vào thi tuần này →',
      href: `/thpt/tests/${weeklyExam.slug}`,
      tone: 'accent',
    };
  } else {
    nextAction = {
      tag: 'Duy trì phong độ',
      title: 'Luyện 10 câu dạng bài trọng tâm hoặc ôn 20 từ vựng hay thi',
      cta: 'Luyện ngay →',
      href: '/thpt/practice/arrangement',
      tone: 'success',
    };
  }

  return {
    weeklyExamTarget,
    weeklyDone,
    nextAction,
  };
}

export function computeThptMilestones({ summary, mistakes = [], latestDiag, dailyGoal }) {
  const pendingMistakes = mistakes.filter((m) => !m.resolved).length;
  const resolvedMistakes = mistakes.filter((m) => m.resolved).length;
  return [
    {
      id: 'm_start',
      title: 'Khởi Động Mùa Thi',
      desc: 'Hoàn thành bài Đo Trình Độ hoặc 1 đề thi thử',
      unlocked: Boolean(latestDiag) || (summary?.completedExams || 0) >= 1,
    },
    {
      id: 'm_5exams',
      title: 'Chinh Phục 5 Đề',
      desc: 'Hoàn thành ít nhất 5 đề thi thử chuẩn 2026',
      unlocked: (summary?.completedExams || 0) >= 5,
    },
    {
      id: 'm_8plus',
      title: 'Vượt Mốc 8.0+',
      desc: 'Đạt từ 8.00 điểm trở lên trong 1 đề thi thử',
      unlocked: (summary?.bestScore || 0) >= 8.0,
    },
    {
      id: 'm_9plus',
      title: 'Chạm Ngưỡng 9.0+',
      desc: 'Đạt từ 9.00 điểm trở lên trong 1 đề thi thử',
      unlocked: (summary?.bestScore || 0) >= 9.0,
    },
    {
      id: 'm_clean',
      title: 'Sạch Bóng Lỗi Sai',
      desc: 'Khắc phục ít nhất 5 câu trong Sổ Tay Câu Sai',
      unlocked: resolvedMistakes >= 5 && pendingMistakes === 0,
    },
    {
      id: 'm_streak7',
      title: 'Bền Bỉ 7 Ngày',
      desc: 'Duy trì chuỗi học tiếng Anh THPT 7 ngày liên tiếp',
      unlocked: (dailyGoal?.streak || 0) >= 7,
    },
  ];
}

// =========================================================================
// 5. SEAMLESS GUEST -> CLOUD SUPABASE SYNC
// =========================================================================
export async function syncThptWithCloud({
  authToken,
  userId,
  displayName = 'Thí sinh',
  province = 'Toàn quốc',
  awardXpDelta = 0,
} = {}) {
  if (!authToken || !userId || userId === 'guest') return { synced: false };

  try {
    // Merge any guest records into this user's local bucket first
    const guestAttempts = getThptAttempts('guest');
    const userAttempts = getThptAttempts(userId);
    const mergedAttemptsMap = new Map();
    for (const a of [...userAttempts, ...guestAttempts]) {
      const k = a.clientKey || `${a.slug}_${a.savedAt}`;
      if (!mergedAttemptsMap.has(k)) mergedAttemptsMap.set(k, { ...a, clientKey: k });
    }
    const localAttempts = Array.from(mergedAttemptsMap.values());

    const localDiag = getThptLatestDiagnostic(userId) || getThptLatestDiagnostic('guest');

    const guestMistakes = getThptMistakes('guest');
    const userMistakes = getThptMistakes(userId);
    const mergedMistakesMap = new Map();
    for (const m of [...guestMistakes, ...userMistakes]) {
      if (m?.id) mergedMistakesMap.set(m.id, m);
    }
    const localMistakes = Array.from(mergedMistakesMap.values());

    // 1. Push local & guest data to Supabase Cloud
    const pushRes = await fetch('/api/thpt/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        attempts: localAttempts,
        diagnostic: localDiag,
        mistakes: localMistakes,
        displayName,
        province,
        awardXpDelta,
      }),
    });

    // Clear guest buckets after successful merge so we don't duplicate
    if (pushRes.ok && (guestAttempts.length > 0 || guestMistakes.length > 0)) {
      safeWrite(`${STORAGE_PREFIX}_attempts_guest`, []);
      safeWrite(`${STORAGE_PREFIX}_mistakes_guest`, []);
    }

    // 2. Pull cloud data (from other devices) and hydrate local bucket
    const pullRes = await fetch('/api/thpt/sync', {
      method: 'GET',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (pullRes.ok) {
      const cloud = await pullRes.json();
      if (cloud?.success) {
        if (Array.isArray(cloud.attempts) && cloud.attempts.length > 0) {
          safeWrite(`${STORAGE_PREFIX}_attempts_${userId}`, cloud.attempts);
        }
        if (cloud.latestDiagnostic) {
          safeWrite(`${STORAGE_PREFIX}_diag_${userId}`, cloud.latestDiagnostic);
        }
        if (Array.isArray(cloud.mistakes) && cloud.mistakes.length > 0) {
          safeWrite(`${STORAGE_PREFIX}_mistakes_${userId}`, cloud.mistakes);
        }
        return {
          synced: true,
          mergedGuestCount: guestAttempts.length + guestMistakes.length,
          cloudAttempts: cloud.attempts?.length || 0,
        };
      }
    }

    return { synced: pushRes.ok, mergedGuestCount: guestAttempts.length };
  } catch {
    return { synced: false };
  }
}

// =========================================================================
// 6. SMART VOCABULARY REVIEW PROGRESS
// =========================================================================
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
    nextInterval = 0.01;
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
  recordThptDailyActivity(1, userId);
  return map;
}

export const THPT_RADAR_META = [
  { key: 'T1_CLOZE_GRAMMAR', short: 'Đọc điền 1 (Q1–6)', label: 'Tờ rơi / Quảng cáo', drillId: 'grammar-cloze', color: 'var(--ds-accent)' },
  { key: 'T2_CLOZE_LEXICAL', short: 'Đọc điền 2 (Q7–12)', label: 'Thông báo / Cụm từ', drillId: 'collocation-phrasal', color: 'var(--ds-success)' },
  { key: 'T3_DISCOURSE_ARR', short: 'Sắp xếp (Q13–17)', label: 'Hội thoại / Thư / Đoạn', drillId: 'arrangement', color: 'var(--ds-warning)' },
  { key: 'T4_CLAUSE_INSERT', short: 'Điền mệnh đề (Q18–22)', label: 'Mệnh đề & Liên kết', drillId: 'clause-insertion', color: 'var(--ds-accent)' },
  { key: 'T5_READING_CORE', short: 'Đọc hiểu 1 (Q23–30)', label: 'Bài đọc ngắn (8 câu)', drillId: 'paraphrase-inference', color: 'var(--ds-success)' },
  { key: 'T6_READING_ADV', short: 'Đọc hiểu 2 (Q31–40)', label: 'Bài đọc dài & Chèn câu [I–IV]', drillId: 'sentence-insertion', color: 'var(--ds-danger)' },
];

export const THPT_SECTION_GROUPS = [
  { id: 1, title: 'Phần 1: Đọc điền tờ rơi (Q1–6)', range: [1, 6], radar: 'T1_CLOZE_GRAMMAR' },
  { id: 2, title: 'Phần 2: Đọc điền thông báo (Q7–12)', range: [7, 12], radar: 'T2_CLOZE_LEXICAL' },
  { id: 3, title: 'Phần 3: Sắp xếp câu (Q13–17)', range: [13, 17], radar: 'T3_DISCOURSE_ARR' },
  { id: 4, title: 'Phần 4: Điền mệnh đề (Q18–22)', range: [18, 22], radar: 'T4_CLAUSE_INSERT' },
  { id: 5, title: 'Phần 5: Đọc hiểu 8 câu (Q23–30)', range: [23, 30], radar: 'T5_READING_CORE' },
  { id: 6, title: 'Phần 6: Đọc hiểu 10 câu (Q31–40)', range: [31, 40], radar: 'T6_READING_ADV' },
];
