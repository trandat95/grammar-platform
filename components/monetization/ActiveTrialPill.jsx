import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

const GUEST_USED_KEY = "gp_guest_active_minutes_v1";
const DEVICE_HAD_ACCOUNT_KEY = "gp_device_had_account_v1";
const GUEST_CAP = 45;

function isAppRoute(pathname = "") {
  return pathname === "/" || pathname.startsWith("/toeic");
}

function isFreeForeverRoute(pathname = "") {
  return (
    pathname.startsWith("/toeic/flashcards") ||
    pathname.startsWith("/toeic/mistakes-srs")
  );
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
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [mode, setMode] = useState("guest"); // 'guest' | 'trial_200m' | 'free_tier' | 'guest_locked'
  const [stats, setStats] = useState({
    remainingMinutes: 45,
    capMinutes: 45,
    dailyRemainingMinutes: 45,
    dailyCapMinutes: 60,
    aiRemainingCalls: 15,
  });

  const lastInteractionRef = useRef(Date.now());
  const sessionTokenRef = useRef(null);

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
    return () => {
      window.removeEventListener("resize", updateMob);
      window.removeEventListener("pointerdown", markActive);
      window.removeEventListener("keydown", markActive);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !isAppRoute(router.pathname)) {
      setHidden(true);
      return;
    }

    let cancelled = false;

    async function syncStatus() {
      try {
        const { supabase } = await import("../../lib/supabase/client");
        const { data: { session } } = await supabase.auth.getSession();
        if (cancelled) return;

        if (session?.access_token) {
          sessionTokenRef.current = session.access_token;
          try {
            window.localStorage.setItem(DEVICE_HAD_ACCOUNT_KEY, "1");
          } catch {}

          const res = await fetch("/api/monetization/active-minutes", {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          const data = await res.json();
          if (cancelled || !res.ok) return;

          if (data.hasPaidVipAccess || data.effectiveRole === "ADMIN") {
            setHidden(true);
            return;
          }

          const t = data.activeTrial || {};
          setMode(t.remainingMinutes > 0 ? "trial_200m" : "free_tier");
          setStats({
            remainingMinutes: Number(t.remainingMinutes ?? 100),
            capMinutes: Number(t.capMinutes ?? 100),
            dailyRemainingMinutes: Number(t.dailyRemainingMinutes ?? 60),
            dailyCapMinutes: Number(t.dailyCapMinutes ?? 60),
            aiRemainingCalls: Number(t.aiRemainingCalls ?? 15),
          });
          setHidden(false);
        } else {
          sessionTokenRef.current = null;
          const hadAccount = window.localStorage.getItem(DEVICE_HAD_ACCOUNT_KEY) === "1";
          if (hadAccount) {
            setMode("guest_locked");
            setStats({
              remainingMinutes: 0,
              capMinutes: GUEST_CAP,
              dailyRemainingMinutes: 0,
              dailyCapMinutes: 60,
              aiRemainingCalls: 0,
            });
            setHidden(false);
            return;
          }

          const used = Math.max(0, Number(window.localStorage.getItem(GUEST_USED_KEY) || 0));
          setMode("guest");
          setStats({
            remainingMinutes: Math.max(0, GUEST_CAP - used),
            capMinutes: GUEST_CAP,
            dailyRemainingMinutes: Math.max(0, GUEST_CAP - used),
            dailyCapMinutes: GUEST_CAP,
            aiRemainingCalls: 5,
          });
          setHidden(false);
        }
      } catch {}
    }

    syncStatus();

    // M9.2: Re-sync immediately on auth state change (signup/login/logout) without needing a page reload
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

    const interval = window.setInterval(async () => {
      if (cancelled) return;
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastInteractionRef.current > 65 * 1000) return;
      if (isFreeForeverRoute(router.pathname)) return;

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
            const t = data.activeTrial;
            setMode(t.remainingMinutes > 0 ? "trial_200m" : "free_tier");
            setStats({
              remainingMinutes: Number(t.remainingMinutes ?? 0),
              capMinutes: Number(t.capMinutes ?? 100),
              dailyRemainingMinutes: Number(t.dailyRemainingMinutes ?? 0),
              dailyCapMinutes: Number(t.dailyCapMinutes ?? 60),
              aiRemainingCalls: Number(t.aiRemainingCalls ?? 0),
            });
          }
        } catch {}
      } else {
        const hadAccount = window.localStorage.getItem(DEVICE_HAD_ACCOUNT_KEY) === "1";
        if (hadAccount) return;
        const nextUsed = Math.min(
          GUEST_CAP,
          Math.max(0, Number(window.localStorage.getItem(GUEST_USED_KEY) || 0)) + 1
        );
        try {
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
  }, [router.pathname]);

  // M9.3: Hide floating pill during focused mobile exam/diagnostic/practice/dictation views so it NEVER blocks questions or sticky bars
  const isFocusedMobileSession =
    isMobileViewport &&
    (router.asPath.includes("view=diagnostic") ||
      router.asPath.includes("view=study") ||
      router.pathname.startsWith("/toeic/tests/") ||
      router.pathname.startsWith("/toeic/practice/") ||
      router.pathname.startsWith("/toeic/diagnostic") ||
      router.pathname.startsWith("/toeic/dictation"));

  if (hidden || dismissed || isFocusedMobileSession) return null;

  const pillLabel = isMobileViewport
    ? mode === "trial_200m"
      ? `VIP thử: ${stats.remainingMinutes}p`
      : mode === "guest"
      ? `Học thử: ${stats.remainingMinutes}p`
      : mode === "guest_locked"
      ? "Nhận 100p VIP"
      : `Free: ${stats.dailyRemainingMinutes}p`
    : mode === "trial_200m"
    ? `Trải nghiệm VIP: Còn ${stats.remainingMinutes}/${stats.capMinutes} phút`
    : mode === "guest"
    ? `Học thử: Còn ${stats.remainingMinutes}/${GUEST_CAP} phút`
    : mode === "guest_locked"
    ? "Đăng nhập để tiếp tục 100 phút VIP"
    : `Miễn phí: Còn ${stats.dailyRemainingMinutes}/20 phút hôm nay`;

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
            <li><strong>Ôn FSRS-4.5, đọc lý thuyết & tra từ</strong> không bị trừ phút.</li>
            <li>Kích hoạt VIP sớm sẽ <strong>bảo lưu toàn bộ phút dư</strong>.</li>
          </ul>

          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link
              href="/?view=vip"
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
          onClick={() => setExpanded((prev) => !prev)}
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
  );
}
