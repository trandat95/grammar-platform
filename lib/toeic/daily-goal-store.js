/**
 * Phase 24 (M24.1): Daily TOEIC Goal Tracker + Custom Saved Vocabulary Store
 * - Date-scoped daily progress for Reading (20 Qs), Dictation (5 tracks), Flashcards (10 cards)
 * - Unified Custom Saved Vocab list populated from Part 6/7 Double-Click & Dictation Mistake Bank
 * - 100% SSR-safe localStorage persistence
 */

const GOAL_PREFIX = "gp_toeic_daily_goal_v1_";
const CUSTOM_VOCAB_KEY = "gp_toeic_custom_saved_vocab_v1";

export const DEFAULT_DAILY_TARGETS = {
  readingQuestions: 20,
  dictationTracks: 5,
  flashcardsReviewed: 10,
};

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function loadDailyToeicGoal() {
  const empty = {
    date: getTodayKey(),
    readingQuestions: 0,
    dictationTracks: 0,
    flashcardsReviewed: 0,
    targets: { ...DEFAULT_DAILY_TARGETS },
  };
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(`${GOAL_PREFIX}${getTodayKey()}`);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      ...empty,
      ...parsed,
      targets: { ...DEFAULT_DAILY_TARGETS, ...(parsed.targets || {}) },
    };
  } catch {
    return empty;
  }
}

export function incrementDailyGoal(metric, delta = 1) {
  if (typeof window === "undefined") return loadDailyToeicGoal();
  const allowed = new Set(["readingQuestions", "dictationTracks", "flashcardsReviewed"]);
  if (!allowed.has(metric)) return loadDailyToeicGoal();
  try {
    const cur = loadDailyToeicGoal();
    const next = {
      ...cur,
      [metric]: Math.max(0, Number(cur[metric] || 0) + Number(delta || 1)),
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(`${GOAL_PREFIX}${cur.date}`, JSON.stringify(next));
    return next;
  } catch {
    return loadDailyToeicGoal();
  }
}

/**
 * Custom Saved Vocabulary (from Reading Double-Click Dictionary & Dictation Mistake Bank)
 */
export function loadCustomSavedVocab() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_VOCAB_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function addCustomSavedVocab(items = []) {
  if (typeof window === "undefined" || !Array.isArray(items) || items.length === 0) {
    return loadCustomSavedVocab();
  }
  try {
    const existing = loadCustomSavedVocab();
    const byWord = new Map(existing.map((it) => [String(it.word || "").toLowerCase(), it]));
    for (const item of items) {
      const w = String(item?.word || "").trim();
      if (!w) continue;
      const key = w.toLowerCase();
      const prev = byWord.get(key) || {};
      byWord.set(key, {
        id: item.id || prev.id || `custom_${key.replace(/\s+/g, "_")}`,
        word: w,
        meaning_vi: item.meaning_vi || prev.meaning_vi || "",
        ipa_us: item.phonetic || item.ipa_us || prev.ipa_us || "",
        part_of_speech: item.part_of_speech || prev.part_of_speech || "",
        example_en: item.example_en || prev.example_en || "",
        source: item.source || prev.source || "reading_lookup",
        savedAt: Date.now(),
      });
    }
    const merged = Array.from(byWord.values()).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0)).slice(0, 300);
    window.localStorage.setItem(CUSTOM_VOCAB_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return loadCustomSavedVocab();
  }
}

export function removeCustomSavedVocab(word = "") {
  if (typeof window === "undefined") return [];
  try {
    const key = String(word || "").trim().toLowerCase();
    const next = loadCustomSavedVocab().filter((it) => String(it.word || "").toLowerCase() !== key);
    window.localStorage.setItem(CUSTOM_VOCAB_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}
