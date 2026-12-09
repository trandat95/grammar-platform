/**
 * Phase DS-2 (Enhanced): Zero-Lag Client Behavioral Telemetry & Response Time (RT) Tracker
 * Tracks:
 *  - Per-item active dwell time (`actual_time_ms`) with `visibilitychange` auto-pause/resume
 *  - Answer hesitation (`answer_change_count`) + switch direction (`first_selected_option`: Right->Wrong vs Wrong->Right)
 *  - Rapid-guessing flags (<3s Part 5/6, <5s Part 7)
 *  - Session accuracy (`session_accuracy_pct`) & 25-question block Stamina Decay (Fatigue Drop)
 *
 * Design:
 * - Zero network calls during active test-taking (100% in-memory `performance.now()`).
 * - Single idempotent batched POST to `/api/ds/telemetry-batch` on exam/session submit.
 */

const RAPID_GUESS_THRESHOLD_MS = {
  part5: 3000,
  part6: 3000,
  part7: 5000,
  default: 2500,
};

function nowMs() {
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    return performance.now();
  }
  return Date.now();
}

export function getRapidGuessThreshold(part) {
  const p = Number(part || 0);
  if (p === 7) return RAPID_GUESS_THRESHOLD_MS.part7;
  if (p === 5 || p === 6) return RAPID_GUESS_THRESHOLD_MS.part5;
  return RAPID_GUESS_THRESHOLD_MS.default;
}

export function computeStaminaSummary(items = []) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) {
    return {
      totalItems: 0,
      sessionAccuracyPct: 0,
      rapidGuessCount: 0,
      hesitationCount: 0,
      switchedCount: 0,
      switchedRightToWrong: 0,
      switchedWrongToRight: 0,
      medianTimeSec: 0,
      blocks: [],
      fatigueDropPct: 0,
    };
  }

  let correctTotal = 0;
  let rapidGuessCount = 0;
  let hesitationCount = 0;
  let switchedCount = 0;
  let switchedRightToWrong = 0;
  let switchedWrongToRight = 0;
  const timesSec = [];

  for (const it of list) {
    if (it.is_correct) correctTotal += 1;
    if (it.is_rapid_guess) rapidGuessCount += 1;
    const changes = Number(it.answer_change_count || 0);
    if (changes >= 2) hesitationCount += 1;
    if (changes >= 1 && it.first_selected_option && it.selected_option && it.first_selected_option !== it.selected_option) {
      switchedCount += 1;
      if (it.is_correct) {
        switchedWrongToRight += 1;
      } else if (typeof it._first_was_correct === "boolean" && it._first_was_correct) {
        switchedRightToWrong += 1;
      }
    }
    if (Number(it.actual_time_ms || 0) > 0) {
      timesSec.push(Number(it.actual_time_ms) / 1000);
    }
  }

  const sessionAccuracyPct = Math.round((correctTotal / list.length) * 100);

  timesSec.sort((a, b) => a - b);
  const mid = Math.floor(timesSec.length / 2);
  const medianTimeSec =
    timesSec.length === 0
      ? 0
      : timesSec.length % 2 === 1
      ? Number(timesSec[mid].toFixed(1))
      : Number(((timesSec[mid - 1] + timesSec[mid]) / 2).toFixed(1));

  // Group into 25-question stamina blocks (or 4 equal quartiles for shorter sessions)
  const hasReadingIndices = list.some((it) => Number(it.question_index || 0) >= 101);
  const blocks = [];

  if (hasReadingIndices) {
    const ranges = [
      { label: "Q101–125", min: 101, max: 125 },
      { label: "Q126–150", min: 126, max: 150 },
      { label: "Q151–175", min: 151, max: 175 },
      { label: "Q176–200", min: 176, max: 200 },
    ];
    for (const r of ranges) {
      const sub = list.filter((it) => {
        const idx = Number(it.question_index || 0);
        return idx >= r.min && idx <= r.max;
      });
      if (sub.length > 0) {
        const correct = sub.filter((x) => x.is_correct).length;
        blocks.push({
          label: r.label,
          total: sub.length,
          correct,
          accuracyPct: Math.round((correct / sub.length) * 100),
        });
      }
    }
  } else if (list.length >= 4) {
    const chunkSize = Math.ceil(list.length / 4);
    for (let i = 0; i < list.length; i += chunkSize) {
      const sub = list.slice(i, i + chunkSize);
      const correct = sub.filter((x) => x.is_correct).length;
      blocks.push({
        label: `Q${i + 1}–${i + sub.length}`,
        total: sub.length,
        correct,
        accuracyPct: Math.round((correct / sub.length) * 100),
      });
    }
  }

  let fatigueDropPct = 0;
  if (blocks.length >= 2) {
    fatigueDropPct = blocks[0].accuracyPct - blocks[blocks.length - 1].accuracyPct;
  }

  return {
    totalItems: list.length,
    sessionAccuracyPct,
    rapidGuessCount,
    hesitationCount,
    switchedCount,
    switchedRightToWrong,
    switchedWrongToRight,
    medianTimeSec,
    blocks,
    fatigueDropPct,
  };
}

export function createItemTelemetryTracker({ sessionId = "", sourceMode = "toeic_exam" } = {}) {
  const sid = sessionId || `${sourceMode}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const sessionStartMs = nowMs();
  const records = new Map();
  let activeQid = null;
  let activeEnteredAt = sessionStartMs;
  let isPaused = false;
  let hasFlushed = false;

  function commitDwellTime() {
    if (!activeQid || isPaused) return;
    const rec = records.get(activeQid);
    if (!rec) return;
    const delta = Math.max(0, Math.round(nowMs() - activeEnteredAt));
    // Cap single focus segment at 5 minutes to avoid idle-tab distortion
    rec.actual_time_ms += Math.min(delta, 300000);
    activeEnteredAt = nowMs();
  }

  // Auto-pause dwell timer when user switches browser tabs or locks screen
  function handleVisibilityChange() {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      commitDwellTime();
      isPaused = true;
    } else {
      isPaused = false;
      activeEnteredAt = nowMs();
    }
  }

  // Flush once on tab unload/navigation via navigator.sendBeacon if user leaves before clicking Submit
  function handlePageHide() {
    if (hasFlushed) return;
    flushBeacon();
  }

  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("pagehide", handlePageHide);
  }

  function destroy() {
    commitDwellTime();
    if (typeof document !== "undefined" && typeof document.removeEventListener === "function") {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    }
    if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
      window.removeEventListener("pagehide", handlePageHide);
    }
  }

  function enterQuestion(questionId, { part = null, questionIndex = null } = {}) {
    if (!questionId) return;
    if (activeQid && activeQid !== questionId) {
      commitDwellTime();
    }
    if (!records.has(questionId)) {
      records.set(questionId, {
        question_id: String(questionId),
        part: part !== null ? Number(part) : null,
        question_index: questionIndex !== null ? Number(questionIndex) : null,
        first_selected_option: null,
        selected_option: null,
        is_correct: false,
        actual_time_ms: 0,
        answer_change_count: 0,
        is_rapid_guess: false,
        session_elapsed_sec: Math.round((nowMs() - sessionStartMs) / 1000),
      });
    }
    activeQid = questionId;
    activeEnteredAt = nowMs();
  }

  function recordAnswer(
    questionId,
    { selectedOption, isCorrect = false, correctOption = null, part = null, questionIndex = null } = {}
  ) {
    if (!questionId) return;
    if (!records.has(questionId)) {
      enterQuestion(questionId, { part, questionIndex });
    }
    if (activeQid === questionId) {
      commitDwellTime();
    }
    const rec = records.get(questionId);
    const nextOpt = selectedOption !== undefined && selectedOption !== null ? String(selectedOption) : null;
    if (rec.first_selected_option === null && nextOpt !== null) {
      rec.first_selected_option = nextOpt;
    }
    if (rec.selected_option !== null && nextOpt !== null && rec.selected_option !== nextOpt) {
      rec.answer_change_count += 1;
    }
    rec.selected_option = nextOpt;
    rec.is_correct = Boolean(isCorrect);
    if (correctOption !== null && rec.first_selected_option !== null) {
      rec._first_was_correct = String(rec.first_selected_option).toUpperCase() === String(correctOption).toUpperCase();
    }
    if (part !== null && rec.part === null) rec.part = Number(part);
    if (questionIndex !== null && rec.question_index === null) rec.question_index = Number(questionIndex);
    rec.session_elapsed_sec = Math.round((nowMs() - sessionStartMs) / 1000);
    rec.is_rapid_guess = rec.actual_time_ms > 0 && rec.actual_time_ms < getRapidGuessThreshold(rec.part);
  }

  function finalizeAll(gradingMap = null, correctOptionMap = null) {
    commitDwellTime();
    const out = [];
    for (const [qid, rec] of records.entries()) {
      if (gradingMap && typeof gradingMap[qid] === "boolean") {
        rec.is_correct = gradingMap[qid];
      }
      if (correctOptionMap && correctOptionMap[qid] && rec.first_selected_option !== null) {
        rec._first_was_correct =
          String(rec.first_selected_option).toUpperCase() === String(correctOptionMap[qid]).toUpperCase();
      }
      if (rec.selected_option !== null) {
        rec.is_rapid_guess = rec.actual_time_ms > 0 && rec.actual_time_ms < getRapidGuessThreshold(rec.part);
        out.push({ ...rec });
      }
    }
    return out;
  }

  function getSummary(gradingMap = null, correctOptionMap = null) {
    return computeStaminaSummary(finalizeAll(gradingMap, correctOptionMap));
  }

  function flushBeacon({ gradingMap = null, correctOptionMap = null } = {}) {
    if (hasFlushed) return false;
    const items = finalizeAll(gradingMap, correctOptionMap);
    if (items.length === 0) return false;
    const summary = computeStaminaSummary(items);
    const payloadItems = items.map(({ _first_was_correct, ...rest }) => ({
      ...rest,
      session_accuracy_pct: summary.sessionAccuracyPct,
    }));
    const bodyStr = JSON.stringify({
      session_id: sid,
      source_mode: sourceMode,
      items: payloadItems,
    });
    hasFlushed = true;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([bodyStr], { type: "application/json" });
        return navigator.sendBeacon("/api/ds/telemetry-batch", blob);
      }
      if (typeof fetch === "function") {
        fetch("/api/ds/telemetry-batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          body: bodyStr,
        }).catch(() => {});
        return true;
      }
    } catch {}
    return false;
  }

  async function flush({ authToken = null, gradingMap = null, correctOptionMap = null } = {}) {
    const items = finalizeAll(gradingMap, correctOptionMap);
    const summary = computeStaminaSummary(items);
    if (items.length === 0 || hasFlushed) {
      return { ok: true, skipped: true, summary };
    }
    hasFlushed = true;
    const payloadItems = items.map(({ _first_was_correct, ...rest }) => ({
      ...rest,
      session_accuracy_pct: summary.sessionAccuracyPct,
    }));
    try {
      const headers = { "Content-Type": "application/json" };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch("/api/ds/telemetry-batch", {
        method: "POST",
        headers,
        keepalive: true,
        body: JSON.stringify({
          session_id: sid,
          source_mode: sourceMode,
          items: payloadItems,
        }),
      });
      if (!res.ok) {
        hasFlushed = false;
        return { ok: false, status: res.status, summary };
      }
      const data = await res.json();
      return { ok: true, ...data, summary };
    } catch {
      hasFlushed = false;
      return { ok: false, summary };
    }
  }

  return {
    sessionId: sid,
    enterQuestion,
    recordAnswer,
    finalizeAll,
    getSummary,
    flush,
    flushBeacon,
    destroy,
  };
}
