/**
 * Milestone 5.6: First-Party SEO & Social Attribution Capture
 * - Records first_touch_landing_path & first_touch_source ONCE in localStorage
 * - Enables measuring exactly which SEO page (/ngu-phap, /tu-vung-toeic, /cong-cu) converts to VIP
 */

const FIRST_TOUCH_KEY = "gp_first_touch_attribution_v1";

function inferSource(referrer = "", utmSource = "") {
  const u = String(utmSource || "").toLowerCase();
  const r = String(referrer || "").toLowerCase();
  if (u.includes("tiktok") || r.includes("tiktok")) return "tiktok";
  if (u.includes("facebook") || u.includes("fb") || r.includes("facebook") || r.includes("fb.com")) return "facebook";
  if (u.includes("zalo") || r.includes("zalo")) return "zalo";
  if (u.includes("youtube") || r.includes("youtube") || r.includes("youtu.be")) return "youtube";
  if (r.includes("google.") || u.includes("google")) return "organic_google";
  if (r.includes("bing.") || r.includes("coccoc.")) return "organic_search";
  return u ? u.slice(0, 40) : "direct";
}

export function captureFirstTouchAttribution() {
  if (typeof window === "undefined") return null;
  try {
    const existing = window.localStorage.getItem(FIRST_TOUCH_KEY);
    if (existing) {
      return JSON.parse(existing);
    }
    const params = new URLSearchParams(window.location.search || "");
    const utmSource = params.get("utm_source") || "";
    const landingPath = String(window.location.pathname || "/").slice(0, 200);
    const record = {
      first_touch_landing_path: landingPath,
      first_touch_source: inferSource(document.referrer || "", utmSource),
      first_touch_at: new Date().toISOString(),
    };
    window.localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(record));
    return record;
  } catch {
    return null;
  }
}

export function getFirstTouchAttribution() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FIRST_TOUCH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
