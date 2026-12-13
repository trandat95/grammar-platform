import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";

const TrialConversionOverlay = dynamic(() => import("./TrialConversionOverlay"), { ssr: false });

const GUEST_USED_KEY = "gp_guest_active_minutes_v2";
const GUEST_DATE_KEY = "gp_guest_active_date_v2";
const DEVICE_HAD_ACCOUNT_KEY = "gp_device_had_account_v1";
const WARN_5M_DATE_KEY = "gp_trial_warn5m_date_v1";
const CAP_MODAL_DATE_KEY = "gp_trial_capmodal_date_v1";
const GUEST_CAP = 30;
const TRIAL_TOTAL_CAP = 100;
const TRIAL_DAILY_CAP = 30;

function getTodayVnKey() {
  const vnMs = Date.now() + 7 * 60 * 60 * 1000;
  return new Date(vnMs).toISOString().slice(0, 10);
}

function isAppRoute(pathname = "") {
  return (
    pathname === "/" ||
    pathname.startsWith("/toeic") ||
    pathname.startsWith("/thpt") ||
    pathname.startsWith("/grammar")
  );
}

function isFreeForeverRoute(pathname = "") {
  return (
    pathname.startsWith("/toeic/flashcards") ||
    pathname.startsWith("/toeic/mistakes-srs") ||
    pathname.startsWith("/thpt/flashcards") ||
    pathname.startsWith("/thpt/mistakes")
  );
}

function deriveTrialMode(t = {}) {
  const rem = Number(t.remainingMinutes ?? 0);
  const dailyRem = Number(t.dailyRemainingMinutes ?? 0);
  if (rem <= 0) return "free_tier";
  if (dailyRem <= 0) return "daily_capped";
  return "trial_200m";
}

/**
 * Milestone 5.7: Floating 200-Minute Active Trial Status Pill & Auto-Ticker
 * - Visible ONLY on interactive app routes (/ and /toeic/*) for non-paid users
 * - Hidden for paid VIP & ADMIN (preserves remaining trial minutes)
 * - Ticks once every 60s ONLY when tab is visible AND user was active in the last 60s
 * - 100% Design System CSS tokens (zero hardcoded HEX)
 */
export default function ActiveTrialPill() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showWarnToast, setShowWarnToast] = useState(false);
  const [showCapModal, setShowCapModal] = useState(false);
  const [userIdentity, setUserIdentity] = useState("");
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [mode, setMode] = useState("guest"); // 'guest' | 'trial_200m' | 'daily_capped' | 'free_tier' | 'guest_locked'
  const [stats, setStats] = useState({
    remainingMinutes: GUEST_CAP,
    capMinutes: GUEST_CAP,
    dailyRemainingMinutes: GUEST_CAP,
    dailyCapMinutes: TRIAL_DAILY_CAP,
    aiRemainingCalls: 15,
  });

  const lastInteractionRef = useRef(Date.now());
  const sessionTokenRef = useRef(null);
  const pathnameRef = useRef(router.pathname || "/");
  const isPaidVipRef = useRef(false);
  const prevCanAccessRef = useRef(true);

  useEffect(() => {
    pathnameRef.current = router.pathname || "/";
    if (!isAppRoute(router.pathname)) {
      setHidden(true);
    } else if (!isPaidVipRef.current) {
      setHidden(false);
    }
  }, [router.pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateMob = () => {
      setIsMobileViewport(window.innerWidth < 768);
      setIsCompactViewport(window.innerWidth < 1024);
    };
    updateMob();
    window.addEventListener("resize", updateMob);
    const markActive = () => {
      lastInteractionRef.current = Date.now();
    };
    window.addEventListener("pointerdown", markActive, { passive: true });
    window.addEventListener("keydown", markActive, { passive: true });
    window.addEventListener("scroll", markActive, { passive: true });
    window.addEventListener("touchstart", markActive, { passive: true });
    window.addEventListener("click", markActive, { passive: true });
    return () => {
      window.removeEventListener("resize", updateMob);
      window.removeEventListener("pointerdown", markActive);
      window.removeEventListener("keydown", markActive);
      window.removeEventListener("scroll", markActive);
      window.removeEventListener("touchstart", markActive);
      window.removeEventListener("click", markActive);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;

    const readGuestUsedToday = () => {
      const todayKey = getTodayVnKey();
      try {
        if (window.localStorage.getItem(GUEST_DATE_KEY) !== todayKey) {
          window.localStorage.setItem(GUEST_DATE_KEY, todayKey);
          window.localStorage.setItem(GUEST_USED_KEY, "0");
          return 0;
        }
        return Math.max(0, Number(window.localStorage.getItem(GUEST_USED_KEY) || 0));
      } catch {
        return 0;
      }
    };

    const applyServerTrialData = (data, notifyOnLock = false) => {
      if (data.hasPaidVipAccess || data.effectiveRole === "ADMIN") {
        isPaidVipRef.current = true;
        setHidden(true);
        return;
      }
      isPaidVipRef.current = false;
      const t = data.activeTrial || {};
      const nextCanAccess = Boolean(t.canAccessFullFeatures);
      setMode(deriveTrialMode(t));
      const nextStats = {
        remainingMinutes: Number(t.remainingMinutes ?? TRIAL_TOTAL_CAP),
        capMinutes: Number(t.capMinutes ?? TRIAL_TOTAL_CAP),
        dailyRemainingMinutes: Number(t.dailyRemainingMinutes ?? TRIAL_DAILY_CAP),
        dailyCapMinutes: Number(t.dailyCapMinutes ?? TRIAL_DAILY_CAP),
        aiRemainingCalls: Number(t.aiRemainingCalls ?? 15),
      };
      setStats(nextStats);
      setHidden(!isAppRoute(pathnameRef.current));

      const todayKey = getTodayVnKey();
      // Trigger 1: Soft 5-minute warning toast (once per day)
      if (nextStats.remainingMinutes > 0 && nextStats.dailyRemainingMinutes > 0 && nextStats.dailyRemainingMinutes <= 5) {
        try {
          if (window.localStorage.getItem(WARN_5M_DATE_KEY) !== todayKey) {
            setShowWarnToast(true);
          }
        } catch {}
      } else {
        setShowWarnToast(false);
      }

      // Trigger 2: 0-minute Daily 30m Cap / 100m Trial Exhausted modal
      if (notifyOnLock && prevCanAccessRef.current && !nextCanAccess) {
        setShowWarnToast(false);
        setShowCapModal(true);
        try {
          window.localStorage.setItem(CAP_MODAL_DATE_KEY, todayKey);
          window.dispatchEvent(new CustomEvent("gp:entitlement-refresh", { detail: data }));
        } catch {}
      } else if (!nextCanAccess && (nextStats.dailyRemainingMinutes <= 0 || nextStats.remainingMinutes <= 0)) {
        try {
          if (window.localStorage.getItem(CAP_MODAL_DATE_KEY) !== todayKey) {
            window.localStorage.setItem(CAP_MODAL_DATE_KEY, todayKey);
            setShowCapModal(true);
          }
        } catch {}
      }
      prevCanAccessRef.current = nextCanAccess;
    };

    async function syncStatus() {
      try {
        const { supabase } = await import("../../lib/supabase/client");
        const { data: { session } } = await supabase.auth.getSession();
        if (cancelled) return;

        if (session?.access_token) {
          sessionTokenRef.current = session.access_token;
          setUserIdentity(
            session.user?.user_metadata?.username ||
              session.user?.email ||
              ""
          );
          try {
            window.localStorage.setItem(DEVICE_HAD_ACCOUNT_KEY, "1");
          } catch {}

          const res = await fetch("/api/monetization/active-minutes", {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          const data = await res.json();
          if (cancelled || !res.ok) return;
          applyServerTrialData(data, false);
        } else {
          sessionTokenRef.current = null;
          isPaidVipRef.current = false;
          const hadAccount = window.localStorage.getItem(DEVICE_HAD_ACCOUNT_KEY) === "1";
          if (hadAccount) {
            setMode("guest_locked");
            setStats({
              remainingMinutes: 0,
              capMinutes: GUEST_CAP,
              dailyRemainingMinutes: 0,
              dailyCapMinutes: TRIAL_DAILY_CAP,
              aiRemainingCalls: 0,
            });
            setHidden(!isAppRoute(pathnameRef.current));
            return;
          }

          const used = readGuestUsedToday();
          setMode("guest");
          setStats({
            remainingMinutes: Math.max(0, GUEST_CAP - used),
            capMinutes: GUEST_CAP,
            dailyRemainingMinutes: Math.max(0, GUEST_CAP - used),
            dailyCapMinutes: GUEST_CAP,
            aiRemainingCalls: 5,
          });
          setHidden(!isAppRoute(pathnameRef.current));
        }
      } catch {}
    }

    syncStatus();

    // Re-sync immediately on auth state change (signup/login/logout) without needing a page reload
    let authSub = null;
    import("../../lib/supabase/client")
      .then(({ supabase }) => {
        if (cancelled) return;
        const { data } = supabase.auth.onAuthStateChange(() => {
          syncStatus();
        });
        authSub = data?.subscription || null;
      })
      .catch(() => {});

    // Persistent 60s ticker — never resets when navigating between /, /toeic/*, /thpt/*, /grammar/*
    const interval = window.setInterval(async () => {
      if (cancelled) return;
      const curPath = pathnameRef.current;
      if (!isAppRoute(curPath)) return;
      if (isPaidVipRef.current) return;
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastInteractionRef.current > 95 * 1000) return;
      if (isFreeForeverRoute(curPath)) return;

      const token = sessionTokenRef.current;
      if (token) {
        try {
          const res = await fetch("/api/monetization/active-minutes", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ activityType: "active_study" }),
          });
          const data = await res.json();
          if (!cancelled && res.ok && data?.activeTrial) {
            applyServerTrialData(data, true);
          }
        } catch {}
      } else {
        const hadAccount = window.localStorage.getItem(DEVICE_HAD_ACCOUNT_KEY) === "1";
        if (hadAccount) return;
        const nextUsed = Math.min(GUEST_CAP, readGuestUsedToday() + 1);
        try {
          window.localStorage.setItem(GUEST_DATE_KEY, getTodayVnKey());
          window.localStorage.setItem(GUEST_USED_KEY, String(nextUsed));
        } catch {}
        setStats((prev) => ({
          ...prev,
          remainingMinutes: Math.max(0, GUEST_CAP - nextUsed),
          dailyRemainingMinutes: Math.max(0, GUEST_CAP - nextUsed),
        }));
      }
    }, 60 * 1000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      if (authSub && typeof authSub.unsubscribe === "function") {
        authSub.unsubscribe();
      }
    };
  }, []);

  // Hide floating pill UI during focused mobile exam/diagnostic/practice/dictation views (ticker still runs in background!)
  const isFocusedMobileSession =
    isMobileViewport &&
    (router.asPath.includes("view=diagnostic") ||
      router.asPath.includes("view=study") ||
      router.pathname.startsWith("/toeic/tests/") ||
      router.pathname.startsWith("/toeic/practice/") ||
      router.pathname.startsWith("/toeic/diagnostic") ||
      router.pathname.startsWith("/toeic/dictation") ||
      router.pathname.startsWith("/thpt/tests/") ||
      router.pathname.startsWith("/thpt/practice/") ||
      router.pathname.startsWith("/thpt/diagnostic"));

  const handleDismissWarn = () => {
    setShowWarnToast(false);
    try {
      window.localStorage.setItem(WARN_5M_DATE_KEY, getTodayVnKey());
    } catch {}
  };

  const overlay = (
    <TrialConversionOverlay
      showWarnToast={showWarnToast}
      showCapModal={showCapModal}
      onDismissWarn={handleDismissWarn}
      onCloseCapModal={() => setShowCapModal(false)}
      stats={stats}
      userIdentity={userIdentity}
    />
  );

  if (hidden || dismissed || isFocusedMobileSession) return overlay;

  const pillLabel = isMobileViewport
    ? mode === "trial_200m"
      ? `VIP thử: ${stats.dailyRemainingMinutes}/${stats.dailyCapMinutes}p`
      : mode === "daily_capped"
      ? "Hết 30p VIP hôm nay"
      : mode === "guest"
      ? `Học thử: ${stats.remainingMinutes}p`
      : mode === "guest_locked"
      ? "Nhận 100p VIP"
      : `Free: ${stats.dailyRemainingMinutes}p`
    : mode === "trial_200m"
    ? `VIP thử: Hôm nay ${stats.dailyRemainingMinutes}/${stats.dailyCapMinutes}p • Tổng ${stats.remainingMinutes}/${stats.capMinutes}p`
    : mode === "daily_capped"
    ? `Hết 30p VIP hôm nay (Còn ${stats.remainingMinutes}p tổng — Mở lại 00:00)`
    : mode === "guest"
    ? `Học thử: Còn ${stats.remainingMinutes}/${GUEST_CAP} phút hôm nay`
    : mode === "guest_locked"
    ? "Đăng nhập để tiếp tục 100 phút VIP"
    : `Hết 100p VIP thử • Free: ${stats.dailyRemainingMinutes}/20p hôm nay`;

  const containerStyle = isCompactViewport
    ? {
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.65rem 1rem 0.85rem",
        boxSizing: "border-box",
      }
    : {
        position: "fixed",
        right: "1rem",
        bottom: "4.75rem",
        zIndex: 45,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "0.5rem",
      };

  return (
    <>
    {overlay}
    <div style={containerStyle}>
      {expanded && (
        <div
          role="dialog"
          aria-label="Chi tiết 100 phút trải nghiệm VIP"
          style={{
            width: "min(320px, calc(100vw - 2rem))",
            backgroundColor: "var(--ds-card)",
            border: "1px solid var(--ds-accent-border)",
            borderRadius: "var(--ds-radius-xl, 16px)",
            padding: "1rem 1.1rem",
            boxShadow: "var(--ds-shadow-md)",
            color: "var(--ds-text)",
            fontSize: "0.84rem",
            lineHeight: 1.55,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.45rem" }}>
            <strong style={{ color: "var(--ds-text-heading)", fontSize: "0.92rem" }}>
              100 phút đầu dùng đủ tính năng VIP
            </strong>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="ds-focusable"
              aria-label="Đóng bảng thông tin phút học"
              style={{
                border: "none",
                background: "transparent",
                color: "var(--ds-text-secondary)",
                fontWeight: 700,
                cursor: "pointer",
                padding: "0.2rem 0.4rem",
              }}
            >
              ✕
            </button>
          </div>

          <ul style={{ margin: "0 0 0.75rem", paddingLeft: "1.1rem", color: "var(--ds-text-secondary)" }}>
            <li>Tổng quỹ trải nghiệm: <strong style={{ color: "var(--ds-accent)" }}>{stats.remainingMinutes}/{stats.capMinutes} phút</strong></li>
            <li>Hạn mức hôm nay: <strong>{stats.dailyRemainingMinutes}/{stats.dailyCapMinutes} phút</strong> (mở lại lúc 00:00)</li>
            <li>AI Study Coach còn lại: <strong>{stats.aiRemainingCalls} lượt</strong></li>
            <li><strong>Ôn từ vựng, Sổ câu sai & tra từ</strong> không bị trừ phút.</li>
            <li>Kích hoạt VIP sớm sẽ <strong>bảo lưu toàn bộ phút dư</strong>.</li>
          </ul>

          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link
              href="/?view=vip"
              rel="nofollow"
              onClick={() => setExpanded(false)}
              className="ds-focusable"
              style={{
                flex: 1,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "40px",
                padding: "0.45rem 0.75rem",
                borderRadius: "var(--ds-radius-md, 8px)",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontWeight: 700,
                fontSize: "0.82rem",
                textDecoration: "none",
              }}
            >
              Mở khóa VIP
            </Link>
            <a
              href="https://zalo.me/0901569147"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setExpanded(false)}
              className="ds-focusable"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "40px",
                padding: "0.45rem 0.75rem",
                borderRadius: "var(--ds-radius-md, 8px)",
                backgroundColor: "var(--ds-bg-elevated)",
                border: "1px solid var(--ds-border)",
                color: "var(--ds-text)",
                fontWeight: 600,
                fontSize: "0.82rem",
                textDecoration: "none",
              }}
            >
              Zalo Admin
            </a>
          </div>
        </div>
      )}

      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
        <button
          type="button"
          onClick={() => {
            if (mode === "daily_capped" || mode === "free_tier") {
              setShowCapModal(true);
            } else {
              setExpanded((prev) => !prev);
            }
          }}
          className="ds-focusable"
          style={{
            minHeight: isMobileViewport ? "34px" : "42px",
            padding: isMobileViewport ? "0.3rem 0.7rem" : "0.45rem 0.9rem",
            borderRadius: "9999px",
            border: "1px solid var(--ds-accent-border)",
            backgroundColor: "var(--ds-card)",
            color: "var(--ds-accent)",
            fontWeight: 700,
            fontSize: isMobileViewport ? "0.74rem" : "0.82rem",
            boxShadow: "var(--ds-shadow-md)",
            cursor: "pointer",
          }}
        >
          {pillLabel}
        </button>
        {isMobileViewport && !expanded && (
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Ẩn tạm đồng hồ phút học"
            className="ds-focusable"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "9999px",
              border: "1px solid var(--ds-border)",
              backgroundColor: "var(--ds-card)",
              color: "var(--ds-text-muted)",
              fontSize: "0.72rem",
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: "var(--ds-shadow-sm)",
            }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
    </>
  );
}
