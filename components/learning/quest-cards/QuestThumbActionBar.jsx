import React from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";

/**
 * Milestone M11.5: Responsive Thumb-Zone Sticky Action Bar (Mobile) + Keyboard Shortcut Hint Rail (Desktop)
 * - Mobile (< 768px): Sticky bottom bar sitting cleanly above the 60px mobile nav, 44px+ touch targets
 * - Desktop (>= 768px): Compact keyboard shortcut hint strip (1-4, Enter, Space)
 */
export default function QuestThumbActionBar({
  isMobile = false,
  isLight = false,
  canAdvance = false,
  primaryLabel = "Tiếp tục →",
  primaryTone = "primary", // 'primary' | 'success'
  onPrimaryAction,
  audioText = "",
  onPlayAudio,
  showOptionHints = false,
  hideAudioButton = false,
}) {
  const T = getThemeTokens(isLight);
  const showAudioControl = !hideAudioButton && Boolean(audioText) && typeof onPlayAudio === "function";

  if (!isMobile) {
    return (
      <div
        aria-label="Phím tắt bàn phím"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          padding: "0.45rem 0.75rem",
          borderRadius: "10px",
          backgroundColor: T.bgElevated,
          border: `1px solid ${T.borderSubtle}`,
          fontSize: "0.73rem",
          color: T.textMuted,
          fontWeight: 600,
        }}
      >
        {showOptionHints && (
          <span>
            <kbd style={kbdStyle(T)}>1</kbd>–<kbd style={kbdStyle(T)}>4</kbd> Chọn đáp án
          </span>
        )}
        <span>
          <kbd style={kbdStyle(T)}>Enter</kbd> {canAdvance ? "Thẻ tiếp theo" : "Kiểm tra"}
        </span>
        {showAudioControl && (
          <span>
            <kbd style={kbdStyle(T)}>Space</kbd> Nghe phát âm
          </span>
        )}
      </div>
    );
  }

  // Mobile Sticky Thumb-Zone Action Bar
  if (!canAdvance && !showAudioControl) return null;

  return (
    <div
      style={{
        position: "sticky",
        bottom: "calc(64px + env(safe-area-inset-bottom, 0px))",
        zIndex: 45,
        backgroundColor: T.card,
        border: `1px solid ${T.accentBorder}`,
        borderRadius: "14px",
        padding: "0.55rem 0.65rem",
        boxShadow: T.shadowElevated,
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
      }}
    >
      {showAudioControl && (
        <button
          type="button"
          onClick={() => onPlayAudio(audioText)}
          aria-label="Nghe phát âm ví dụ"
          className="ds-focusable"
          style={{
            minWidth: "46px",
            minHeight: "46px",
            padding: "0 0.75rem",
            borderRadius: "10px",
            border: `1px solid ${T.accentBorder}`,
            backgroundColor: T.accentBg,
            color: T.accent,
            fontSize: "0.8rem",
            fontWeight: 800,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.3rem",
            flexShrink: 0,
          }}
        >
          <KitIcon name="tool-audio" size={16} />
          <span>Nghe</span>
        </button>
      )}

      {canAdvance && typeof onPrimaryAction === "function" && (
        <button
          type="button"
          onClick={onPrimaryAction}
          className="ds-focusable"
          style={{
            flex: 1,
            minHeight: "46px",
            padding: "0.55rem 1rem",
            borderRadius: "10px",
            border: "none",
            backgroundColor:
              primaryTone === "success" ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
            color: "var(--ds-text-on-accent)",
            fontSize: "0.9rem",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          {primaryLabel}
        </button>
      )}
    </div>
  );
}

function kbdStyle(T) {
  return {
    display: "inline-block",
    padding: "0.08rem 0.36rem",
    borderRadius: "5px",
    backgroundColor: T.card,
    border: `1px solid ${T.border}`,
    color: T.textHeading,
    fontSize: "0.7rem",
    fontWeight: 800,
    marginRight: "0.18rem",
  };
}
