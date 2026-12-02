/**
 * Milestone 5.5: In-App Browser Detection & Safe Non-PII Progress Snapshot Helpers
 * - Detects TikTok, Facebook, Instagram, Zalo, and Line embedded WebViews
 * - Only snapshots allowlisted learning keys (never auth tokens or PII)
 */

const ALLOWLISTED_STORAGE_KEYS = [
  "grammar_completed_lessons",
  "grammar_user_mistakes",
  "grammar_user_vocab",
  "grammar_xp",
  "grammar_streak",
  "grammar_diagnostic_result",
  "grammar_theme",
];

export function detectInAppBrowser(userAgent = "") {
  const ua = String(
    userAgent || (typeof navigator !== "undefined" ? navigator.userAgent : "")
  );
  if (!ua) return { isInApp: false, appKey: "other", appLabel: "" };

  if (/BytedanceWebview|TikTok|musical_ly/i.test(ua)) {
    return { isInApp: true, appKey: "tiktok", appLabel: "TikTok" };
  }
  if (/Zalo/i.test(ua)) {
    return { isInApp: true, appKey: "zalo", appLabel: "Zalo" };
  }
  if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) {
    return { isInApp: true, appKey: "facebook", appLabel: "Facebook" };
  }
  if (/Instagram/i.test(ua)) {
    return { isInApp: true, appKey: "instagram", appLabel: "Instagram" };
  }
  if (/Line\//i.test(ua)) {
    return { isInApp: true, appKey: "line", appLabel: "LINE" };
  }
  return { isInApp: false, appKey: "other", appLabel: "" };
}

/**
 * Collects a strictly non-PII anonymous learning snapshot from localStorage.
 */
export function collectAnonymousProgressSnapshot() {
  if (typeof window === "undefined") return {};
  const storage = {};
  try {
    for (const key of ALLOWLISTED_STORAGE_KEYS) {
      const val = window.localStorage.getItem(key);
      if (val !== null && val.length <= 8000) {
        storage[key] = val;
      }
    }
  } catch {}
  return {
    storage,
    returnPath:
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`.slice(0, 200)
        : "/",
  };
}

/**
 * Restores a claimed anonymous snapshot into localStorage without overwriting
 * existing keys unless they are empty.
 */
export function restoreAnonymousProgressSnapshot(payload) {
  if (typeof window === "undefined" || !payload || typeof payload !== "object") {
    return { restoredKeys: 0 };
  }
  let restoredKeys = 0;
  try {
    const storage = payload.storage || {};
    for (const key of ALLOWLISTED_STORAGE_KEYS) {
      if (typeof storage[key] === "string" && storage[key].length <= 8000) {
        const existing = window.localStorage.getItem(key);
        if (!existing || existing === "[]" || existing === "{}" || existing === "0") {
          window.localStorage.setItem(key, storage[key]);
          restoredKeys++;
        }
      }
    }
  } catch {}
  return { restoredKeys };
}
