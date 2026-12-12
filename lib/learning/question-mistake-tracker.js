/**
 * Unified Per-Question Mistake & Redemption History Tracker
 * Tracks cumulative wrong count, consecutive wrong streak, repeated distractor traps,
 * and redemption ("phục thù") milestones per questionId across TOEIC, THPT, and Core Grammar.
 *
 * Local-first resilient (`localStorage`) with automatic seeding from existing
 * `gp_thpt_v1_mistakes_*`, `toeic_responses_*`, and `grammar_user_mistakes*` stores.
 */

const STORAGE_KEY_PREFIX = 'gp_question_attempt_history_v1_';
const MAX_TRACKED_QUESTIONS = 2500;

function resolveActiveUserId(explicitUserId) {
  if (explicitUserId && String(explicitUserId).trim() && explicitUserId !== 'guest') {
    return String(explicitUserId).trim();
  }
  if (typeof window === 'undefined') return 'guest';
  try {
    // Check cached Supabase auth token in localStorage (`sb-<ref>-auth-token`)
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
        const raw = window.localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          const uid = parsed?.user?.id || parsed?.currentSession?.user?.id;
          if (uid) return String(uid);
        }
      }
    }
  } catch {}
  return explicitUserId ? String(explicitUserId).trim() : 'guest';
}

function normalizeChoiceValue(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw).trim().replace(/\s+/g, ' ');
}

function getStorageKey(userId) {
  return `${STORAGE_KEY_PREFIX}${resolveActiveUserId(userId)}`;
}

function readHistoryMap(userId) {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeHistoryMap(userId, map) {
  if (typeof window === 'undefined') return;
  try {
    const entries = Object.entries(map || {});
    if (entries.length > MAX_TRACKED_QUESTIONS) {
      entries.sort((a, b) => Number(b[1]?.updatedAt || 0) - Number(a[1]?.updatedAt || 0));
      const trimmed = Object.fromEntries(entries.slice(0, MAX_TRACKED_QUESTIONS));
      window.localStorage.setItem(getStorageKey(userId), JSON.stringify(trimmed));
      return;
    }
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(map));
  } catch {}
}

/**
 * Looks up any pre-existing mistake count from legacy TOEIC, THPT, or Grammar local stores
 * so questions the learner already missed before this tracker launched start at wrongCount >= 1.
 */
function inferLegacySeedEntry(questionId, resolvedUid) {
  if (typeof window === 'undefined' || !questionId) return null;
  const qKey = String(questionId).trim();
  const uidCandidates = resolvedUid && resolvedUid !== 'guest' ? [resolvedUid, 'guest'] : ['guest'];

  // 1. Check THPT mistakes (`gp_thpt_v1_mistakes_<uid>`)
  for (const u of uidCandidates) {
    try {
      const thptRaw = window.localStorage.getItem(`gp_thpt_v1_mistakes_${u}`);
      if (thptRaw) {
        const list = JSON.parse(thptRaw);
        if (Array.isArray(list)) {
          const hit = list.find((m) => String(m?.id) === qKey);
          if (hit && Number(hit.wrongCount || 0) > 0) {
            const wc = Math.max(1, Number(hit.wrongCount || 1));
            return {
              wrongCount: wc,
              consecutiveWrong: hit.resolved ? 0 : wc,
              correctCount: hit.resolved ? 1 : 0,
              lastWrongChoice: normalizeChoiceValue(hit.lastWrongChoice || ''),
              sameTrapStreak: hit.lastWrongChoice ? 1 : 0,
              repeatedSameTrap: false,
              redeemedFromWrongCount: hit.resolved ? wc : 0,
              lastIsCorrect: Boolean(hit.resolved),
              updatedAt: Date.now() - 10000,
            };
          }
        }
      }
    } catch {}
  }

  // 2. Check TOEIC responses (`toeic_responses_<uid>`)
  for (const u of uidCandidates) {
    try {
      const toeicRaw = window.localStorage.getItem(`toeic_responses_${u}`);
      if (toeicRaw) {
        const obj = JSON.parse(toeicRaw);
        const rec = obj?.[qKey];
        if (rec) {
          const wc = Number(rec.wrongCount || (rec.isCorrect === false ? 1 : 0));
          if (wc > 0) {
            return {
              wrongCount: wc,
              consecutiveWrong: rec.isCorrect ? 0 : wc,
              correctCount: rec.isCorrect ? 1 : 0,
              lastWrongChoice: !rec.isCorrect ? normalizeChoiceValue(rec.selectedOption || '') : '',
              sameTrapStreak: !rec.isCorrect && rec.selectedOption ? 1 : 0,
              repeatedSameTrap: false,
              redeemedFromWrongCount: rec.isCorrect ? wc : 0,
              lastIsCorrect: Boolean(rec.isCorrect),
              updatedAt: Number(rec.timestamp || Date.now() - 10000),
            };
          }
        }
      }
    } catch {}
  }

  // 3. Check Core Grammar saved mistakes (`grammar_user_mistakes_<uid>` / `grammar_user_mistakes`)
  const grammarKeys = [
    ...uidCandidates.map((u) => `grammar_user_mistakes_${u}`),
    'grammar_user_mistakes',
  ];
  for (const gk of grammarKeys) {
    try {
      const gRaw = window.localStorage.getItem(gk);
      if (gRaw) {
        const list = JSON.parse(gRaw);
        if (Array.isArray(list) && list.some((m) => String(m?.id) === qKey)) {
          return {
            wrongCount: 1,
            consecutiveWrong: 1,
            correctCount: 0,
            lastWrongChoice: '',
            sameTrapStreak: 0,
            repeatedSameTrap: false,
            redeemedFromWrongCount: 0,
            lastIsCorrect: false,
            updatedAt: Date.now() - 10000,
          };
        }
      }
    } catch {}
  }

  return null;
}

/**
 * Reads the current recorded mistake/redemption state for a question without mutating counts.
 */
export function getQuestionAttemptOutcome(questionId, userId) {
  if (!questionId || typeof window === 'undefined') return null;
  const qKey = String(questionId).trim();
  if (!qKey) return null;
  const resolvedUid = resolveActiveUserId(userId);
  const history = readHistoryMap(resolvedUid);
  if (history[qKey]) return history[qKey];
  if (resolvedUid !== 'guest') {
    const guestHistory = readHistoryMap('guest');
    if (guestHistory[qKey]) return guestHistory[qKey];
  }
  return inferLegacySeedEntry(qKey, resolvedUid);
}

/**
 * Records a newly submitted attempt on a question and returns the updated outcome metadata:
 * - `wrongCount`: cumulative number of times the user answered this question wrong (1, 2, 3, 4...)
 * - `consecutiveWrong`: consecutive wrong streak on this question
 * - `repeatedSameTrap`: true if the user picked the exact same wrong distractor as their previous mistake
 * - `sameTrapStreak`: number of consecutive times the same wrong distractor was chosen (>= 2)
 * - `redeemedFromWrongCount`: > 0 when the user just answered RIGHT on a question they previously missed!
 */
export function recordQuestionAttemptOutcome({
  questionId,
  isCorrect,
  selectedChoice = '',
  userId,
  attemptToken = '',
} = {}) {
  if (!questionId || typeof window === 'undefined') return null;
  const qKey = String(questionId).trim();
  if (!qKey) return null;

  const resolvedUid = resolveActiveUserId(userId);
  const history = readHistoryMap(resolvedUid);
  let prev = history[qKey];

  if (!prev && resolvedUid !== 'guest') {
    const guestHistory = readHistoryMap('guest');
    if (guestHistory[qKey]) prev = guestHistory[qKey];
  }
  if (!prev) {
    prev = inferLegacySeedEntry(qKey, resolvedUid);
  }

  // Idempotency guard: if the exact same attemptToken was already recorded, return existing record
  if (attemptToken && prev?.lastAttemptToken === attemptToken) {
    return prev;
  }

  const cleanChoice = normalizeChoiceValue(selectedChoice);
  const prevWrongCount = Number(prev?.wrongCount || 0);
  const prevConsecutiveWrong = Number(prev?.consecutiveWrong || 0);
  const prevCorrectCount = Number(prev?.correctCount || 0);
  const prevWrongChoice = normalizeChoiceValue(prev?.lastWrongChoice || '');

  let nextRecord;
  if (isCorrect) {
    // Only celebrate redemption if the question had prior mistakes that weren't already redeemed
    // (or had an active consecutiveWrong > 0, or first correct solve after legacy mistakes)
    const redeemedFrom =
      prevWrongCount > 0 && (prevConsecutiveWrong > 0 || prevCorrectCount === 0)
        ? prevWrongCount
        : 0;

    nextRecord = {
      wrongCount: prevWrongCount,
      consecutiveWrong: 0,
      correctCount: prevCorrectCount + 1,
      lastWrongChoice: prevWrongChoice,
      sameTrapStreak: 0,
      repeatedSameTrap: false,
      redeemedFromWrongCount: redeemedFrom,
      lastIsCorrect: true,
      lastSelectedChoice: cleanChoice,
      lastAttemptToken: attemptToken || '',
      updatedAt: Date.now(),
    };
  } else {
    const isSameWrongChoice =
      Boolean(cleanChoice) &&
      Boolean(prevWrongChoice) &&
      cleanChoice.toLowerCase() === prevWrongChoice.toLowerCase();

    const nextSameTrapStreak = isSameWrongChoice
      ? Math.max(2, Number(prev?.sameTrapStreak || 1) + 1)
      : cleanChoice
      ? 1
      : 0;

    nextRecord = {
      wrongCount: prevWrongCount + 1,
      consecutiveWrong: prevConsecutiveWrong + 1,
      correctCount: prevCorrectCount,
      lastWrongChoice: cleanChoice || prevWrongChoice,
      sameTrapStreak: nextSameTrapStreak,
      repeatedSameTrap: isSameWrongChoice,
      redeemedFromWrongCount: 0,
      lastIsCorrect: false,
      lastSelectedChoice: cleanChoice,
      lastAttemptToken: attemptToken || '',
      updatedAt: Date.now(),
    };
  }

  history[qKey] = nextRecord;
  writeHistoryMap(resolvedUid, history);
  return nextRecord;
}

/**
 * Batch records outcomes at the end of a timed Mock Exam submission (TOEIC / THPT / Quiz).
 */
export function recordBatchQuestionAttemptOutcomes(items = [], { userId, batchToken = '' } = {}) {
  if (!Array.isArray(items) || items.length === 0 || typeof window === 'undefined') return {};
  const results = {};
  for (const item of items) {
    if (!item?.questionId) continue;
    const token = batchToken ? `${batchToken}_${item.questionId}` : '';
    const out = recordQuestionAttemptOutcome({
      questionId: item.questionId,
      isCorrect: Boolean(item.isCorrect),
      selectedChoice: item.selectedChoice || '',
      userId,
      attemptToken: token,
    });
    if (out) results[item.questionId] = out;
  }
  return results;
}
