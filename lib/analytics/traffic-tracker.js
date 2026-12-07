/**
 * Lightweight Batched Web Traffic & User Activity Trail Tracker
 * - Persistent anonymous visitor_id (localStorage) + 30-min rolling session_id
 * - Auto-links visitor_id -> user_id when user logs in (preserves full pre-login journey)
 * - Captures page_view, route transitions, engagement duration, UTM/referrer, and meaningful UI clicks
 * - Uses batched POST + navigator.sendBeacon on pagehide for zero UX lag & Free-Tier quota efficiency
 */

const VISITOR_KEY = "gp_traffic_visitor_id";
const SESSION_KEY = "gp_traffic_session_id";
const SESSION_TS_KEY = "gp_traffic_session_ts";
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const FLUSH_INTERVAL_MS = 12000;
const MAX_BATCH_SIZE = 15;

let _initialized = false;
let _queue = [];
let _flushTimer = null;
let _currentUserId = null;
let _pageEnteredAt = Date.now();
let _lastPath = "";
let _lastClickTs = 0;
let _lastClickLabel = "";

function generateId(prefix) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getVisitorId() {
  if (typeof window === "undefined") return null;
  try {
    let vid = window.localStorage.getItem(VISITOR_KEY);
    if (!vid || vid.length < 8) {
      vid = generateId("v");
      window.localStorage.setItem(VISITOR_KEY, vid);
    }
    return vid;
  } catch {
    return generateId("v");
  }
}

export function getSessionInfo() {
  if (typeof window === "undefined") return { sessionId: null, isNewSession: false };
  try {
    const now = Date.now();
    let sid = window.localStorage.getItem(SESSION_KEY);
    const lastTs = Number(window.localStorage.getItem(SESSION_TS_KEY) || 0);
    let isNewSession = false;

    if (!sid || !lastTs || now - lastTs > SESSION_TIMEOUT_MS) {
      sid = generateId("s");
      isNewSession = true;
      window.localStorage.setItem(SESSION_KEY, sid);
    }
    window.localStorage.setItem(SESSION_TS_KEY, String(now));
    return { sessionId: sid, isNewSession };
  } catch {
    return { sessionId: generateId("s"), isNewSession: true };
  }
}

function getUtmParams() {
  if (typeof window === "undefined") return {};
  try {
    const params = new URLSearchParams(window.location.search || "");
    return {
      utm_source: (params.get("utm_source") || "").slice(0, 80) || null,
      utm_medium: (params.get("utm_medium") || "").slice(0, 80) || null,
      utm_campaign: (params.get("utm_campaign") || "").slice(0, 120) || null,
    };
  } catch {
    return {};
  }
}

function getSafePath(overridePath) {
  if (overridePath) return String(overridePath).split("?")[0].slice(0, 200) || "/";
  if (typeof window === "undefined") return "/";
  return String(window.location.pathname || "/").slice(0, 200);
}

function getSafeReferrer() {
  if (typeof document === "undefined") return null;
  const ref = String(document.referrer || "").trim();
  if (!ref) return null;
  try {
    const u = new URL(ref);
    if (typeof window !== "undefined" && u.hostname === window.location.hostname) {
      return null; // ignore internal self-referrer
    }
    return ref.slice(0, 300);
  } catch {
    return null;
  }
}

function getClientContext() {
  if (typeof window === "undefined") return {};
  const w = window.screen?.width || window.innerWidth || 0;
  const h = window.screen?.height || window.innerHeight || 0;
  return {
    screen_resolution: w && h ? `${w}x${h}` : null,
    language: (navigator?.language || "vi").slice(0, 24),
  };
}

function enqueue(eventObj, { immediate = false } = {}) {
  if (typeof window === "undefined") return;
  const visitorId = getVisitorId();
  if (!visitorId) return;
  const { sessionId, isNewSession } = getSessionInfo();
  const utm = getUtmParams();

  _queue.push({
    visitor_id: visitorId,
    session_id: sessionId,
    is_new_session: isNewSession,
    user_id: _currentUserId || null,
    event_type: eventObj.event_type || "action",
    event_name: String(eventObj.event_name || "interaction").slice(0, 80),
    path: getSafePath(eventObj.path),
    referrer: eventObj.referrer !== undefined ? eventObj.referrer : getSafeReferrer(),
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    duration_ms: Math.max(0, Math.min(3600000, Math.round(Number(eventObj.duration_ms || 0)))),
    metadata: eventObj.metadata && typeof eventObj.metadata === "object" ? eventObj.metadata : {},
    client_ts: new Date().toISOString(),
  });

  if (immediate || _queue.length >= MAX_BATCH_SIZE) {
    flushTrafficQueue(false);
  } else if (!_flushTimer) {
    _flushTimer = window.setTimeout(() => {
      _flushTimer = null;
      flushTrafficQueue(false);
    }, FLUSH_INTERVAL_MS);
  }
}

export function flushTrafficQueue(useBeacon = false) {
  if (typeof window === "undefined" || _queue.length === 0) return;
  if (_flushTimer) {
    window.clearTimeout(_flushTimer);
    _flushTimer = null;
  }

  const batch = _queue.splice(0, 30);
  const payload = JSON.stringify({
    visitor_id: getVisitorId(),
    user_id: _currentUserId || null,
    client_context: getClientContext(),
    events: batch,
  });

  try {
    if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/track", blob);
      return;
    }

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Silent failure — never impact learner UX
  }
}

export function identifyTrafficUser(userId) {
  const normalized = userId ? String(userId).trim() : null;
  if (!normalized || normalized === _currentUserId) return;
  _currentUserId = normalized;
  enqueue(
    {
      event_type: "auth",
      event_name: "user_identified",
      metadata: { linked: true },
    },
    { immediate: true }
  );
}

export function trackPageView(pathOverride) {
  if (typeof window === "undefined") return;
  const nextPath = getSafePath(pathOverride);
  const now = Date.now();

  // Record dwell time on previous page if navigated
  if (_lastPath && _lastPath !== nextPath) {
    const dwellMs = now - _pageEnteredAt;
    if (dwellMs >= 1000) {
      enqueue({
        event_type: "session_end",
        event_name: "page_leave",
        path: _lastPath,
        duration_ms: dwellMs,
      });
    }
  }

  _lastPath = nextPath;
  _pageEnteredAt = now;

  enqueue({
    event_type: "page_view",
    event_name: "page_view",
    path: nextPath,
    metadata: {
      title: typeof document !== "undefined" ? String(document.title || "").slice(0, 120) : "",
    },
  });
}

export function trackWebAction(eventName, metadata = {}, pathOverride) {
  enqueue({
    event_type: "action",
    event_name: eventName,
    path: pathOverride,
    metadata,
  });
}

export function initTrafficTracker(router) {
  if (typeof window === "undefined" || _initialized) return;
  _initialized = true;

  // Initial page view
  trackPageView(window.location.pathname);

  // Next.js Pages Router navigation tracking
  if (router?.events) {
    router.events.on("routeChangeComplete", (url) => {
      trackPageView(url);
    });
  }

  // Capture meaningful UI button/link clicks (1s throttle + 5s same-label dedupe to prevent DB noise)
  const handleClick = (e) => {
    const now = Date.now();
    if (now - _lastClickTs < 1000) return;

    const target = e.target?.closest?.("[data-track], button, a[href], [role='tab']");
    if (!target) return;

    const explicitTrack = target.getAttribute("data-track");
    const rawText = (
      target.getAttribute("aria-label") ||
      target.innerText ||
      target.textContent ||
      ""
    )
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    const href = target.tagName === "A" ? String(target.getAttribute("href") || "").slice(0, 120) : null;

    if (!explicitTrack && !rawText && !href) return;
    const labelKey = `${explicitTrack || target.tagName}:${rawText || href || ""}`;
    if (labelKey === _lastClickLabel && now - _lastClickTs < 5000) return;

    _lastClickTs = now;
    _lastClickLabel = labelKey;

    enqueue({
      event_type: "action",
      event_name: explicitTrack || (target.tagName === "A" ? "click_link" : "click_button"),
      metadata: {
        label: rawText || explicitTrack || "button",
        ...(href ? { href } : {}),
      },
    });
  };

  // Flush dwell time & pending queue when leaving tab / closing page (skip < 5s quick tab-hops)
  const handleVisibility = () => {
    if (document.visibilityState === "hidden") {
      const dwellMs = Date.now() - _pageEnteredAt;
      if (dwellMs >= 5000) {
        enqueue({
          event_type: "session_end",
          event_name: "session_heartbeat",
          path: _lastPath || window.location.pathname,
          duration_ms: dwellMs,
        });
        _pageEnteredAt = Date.now();
      }
      flushTrafficQueue(true);
    }
  };

  const handlePageHide = () => {
    flushTrafficQueue(true);
  };

  document.addEventListener("click", handleClick, { passive: true, capture: true });
  document.addEventListener("visibilitychange", handleVisibility);
  window.addEventListener("pagehide", handlePageHide);
}
