import React, { useState, useEffect } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import KitIcon from "../ui-2026/KitIcon";

const PENDING_KEY = "gp_pending_seo_quest_v1";

/**
 * Milestone M12.2: Seamless Progress Handoff & XP Claiming
 * Reads `gp_pending_seo_quest_v1` (or URL `?seoClaimXp=25&lessonId=...`),
 * awards +25 XP once (idempotent), shows a celebratory banner, and offers 1-tap jump to the lesson.
 */
export default function SeoQuestHandoffBanner({
  userId = "guest",
  isGuest = true,
  isLight = false,
  onClaimPendingXp,
  onOpenAuth,
  onJumpToLesson,
}) {
  const T = getThemeTokens(isLight);
  const [pending, setPending] = useState(null);
  const [claimedDone, setClaimedDone] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(PENDING_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.xp) {
          setPending(parsed);
          return;
        }
      }
      const params = new URLSearchParams(window.location.search);
      const urlXp = Number(params.get("seoClaimXp") || 0);
      const urlLessonId = params.get("lessonId") || "";
      if (urlXp > 0 && urlLessonId) {
        const synthetic = {
          lessonId: urlLessonId,
          lessonTitle: "Bài học từ trang SEO",
          xp: urlXp,
          score: 3,
          completedAt: Date.now(),
        };
        window.localStorage.setItem(PENDING_KEY, JSON.stringify(synthetic));
        setPending(synthetic);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!pending || claimedDone) return;
    // Auto-claim immediately when logged in as real user (or claim locally for guest + prompt signup)
    if (!isGuest && userId && userId !== "guest") {
      try {
        window.localStorage.removeItem(PENDING_KEY);
      } catch {}
      setClaimedDone(true);
      if (typeof onClaimPendingXp === "function") {
        onClaimPendingXp(pending);
      }
    }
  }, [pending, isGuest, userId, claimedDone, onClaimPendingXp]);

  if (!pending && !claimedDone) return null;

  const handleDismiss = () => {
    try {
      window.localStorage.removeItem(PENDING_KEY);
    } catch {}
    setPending(null);
    setClaimedDone(false);
  };

  const handleGuestClaim = () => {
    if (!pending) return;
    try {
      window.localStorage.removeItem(PENDING_KEY);
    } catch {}
    setClaimedDone(true);
    if (typeof onClaimPendingXp === "function") {
      onClaimPendingXp(pending);
    }
    if (typeof onOpenAuth === "function") {
      onOpenAuth();
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        backgroundColor: T.successBg,
        border: `1.5px solid ${T.successBorder}`,
        borderRadius: "16px",
        padding: "1rem 1.25rem",
        marginBottom: "1.25rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "0.85rem",
        boxShadow: T.shadowSm,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flex: "1 1 280px" }}>
        <img
          src={MASCOT_PATHS.celebrate}
          alt="Nhận thưởng Mini-Quest SEO"
          width={48}
          height={48}
          style={{ width: 48, height: 48, objectFit: "contain", flexShrink: 0 }}
        />
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.72rem", fontWeight: 800, color: T.success }}>
            <KitIcon name="trophy" size={13} />
            <span>THÀNH QUẢ MINI-QUEST 60 GIÂY</span>
          </div>
          <div style={{ fontSize: "0.96rem", fontWeight: 800, color: T.textHeading, marginTop: "0.15rem" }}>
            {claimedDone
              ? `Đã cộng +${pending?.xp || 25} XP từ "${pending?.lessonTitle || "Bài học"}" vào hồ sơ của bạn!`
              : `Bạn đang có +${pending?.xp || 25} XP chờ lưu từ "${pending?.lessonTitle || "Bài học"}"!`}
          </div>
          <div style={{ fontSize: "0.78rem", color: T.textSecondary, marginTop: "0.12rem" }}>
            {isGuest
              ? "Tạo tài khoản bằng Biệt danh (Username) để lưu vĩnh viễn XP và mở 100 phút trải nghiệm tính năng VIP."
              : "Sẵn sàng mở khóa trọn bộ thẻ tương tác & Speed Blitz 15s của chuyên đề này."}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
        {isGuest && !claimedDone && (
          <button
            type="button"
            onClick={handleGuestClaim}
            className="ds-focusable"
            style={{
              minHeight: "42px",
              padding: "0.5rem 1.15rem",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "var(--ds-btn-success)",
              color: "var(--ds-text-on-accent)",
              fontSize: "0.84rem",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Lưu +25 XP & Mở 100p VIP →
          </button>
        )}
        {pending?.lessonId && typeof onJumpToLesson === "function" && (
          <button
            type="button"
            onClick={() => {
              const lid = pending.lessonId;
              handleDismiss();
              onJumpToLesson(lid);
            }}
            className="ds-focusable"
            style={{
              minHeight: "42px",
              padding: "0.5rem 1.05rem",
              borderRadius: "10px",
              border: `1px solid ${T.successBorder}`,
              backgroundColor: T.card,
              color: T.success,
              fontSize: "0.82rem",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Học tiếp bài này →
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Đóng thông báo"
          className="ds-focusable"
          style={{
            minHeight: "36px",
            padding: "0.3rem 0.6rem",
            borderRadius: "8px",
            border: "none",
            backgroundColor: "transparent",
            color: T.textMuted,
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
