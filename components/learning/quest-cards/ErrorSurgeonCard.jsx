import React, { useState, useEffect } from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";
import { questSfx } from "../../../lib/audio/quest-sfx";

/**
 * Milestone M14.1: ERROR_SURGEON Card ("Phẫu thuật lỗi sai")
 * - Displays an English sentence containing 1 classic Vietnamese learner grammar error.
 * - Step 1: Learner taps directly on the broken word token in the sentence.
 * - Step 2: Learner picks the healed replacement from 3 options to cure the sentence.
 */
export default function ErrorSurgeonCard({
  card,
  isLight = false,
  onSuccess,
  onWrong,
  onNext,
}) {
  const T = getThemeTokens(isLight);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState(null);
  const [wrongTokenIdx, setWrongTokenIdx] = useState(null);
  const [selectedFix, setSelectedFix] = useState("");
  const [healed, setHealed] = useState(false);
  const [showXpBurst, setShowXpBurst] = useState(false);

  useEffect(() => {
    setSelectedTokenIdx(null);
    setWrongTokenIdx(null);
    setSelectedFix("");
    setHealed(false);
    setShowXpBurst(false);
  }, [card?.id]);

  if (!card || !Array.isArray(card.tokens)) return null;

  const targetIdx = Number(card.errorTokenIndex ?? -1);
  const wordFound = selectedTokenIdx === targetIdx;

  const handleTapToken = (idx) => {
    if (healed || wordFound) return;
    questSfx.playTap();
    if (idx === targetIdx) {
      setSelectedTokenIdx(idx);
      setWrongTokenIdx(null);
      questSfx.playCorrect(1);
    } else {
      setWrongTokenIdx(idx);
      questSfx.playWrong();
      if (typeof onWrong === "function") onWrong();
    }
  };

  const handlePickFix = (opt) => {
    if (healed) return;
    questSfx.playTap();
    setSelectedFix(opt);
    if (opt === card.correctFix) {
      setHealed(true);
      setShowXpBurst(true);
      questSfx.playCorrect(2);
      if (typeof onSuccess === "function") onSuccess();
    } else {
      questSfx.playWrong();
      if (typeof onWrong === "function") onWrong();
    }
  };

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "0.95rem" }}>
      {showXpBurst && (
        <div
          aria-live="polite"
          className="gp-float-xp-badge"
          style={{
            position: "absolute",
            top: "-6px",
            right: "8px",
            zIndex: 10,
            padding: "0.24rem 0.65rem",
            borderRadius: "999px",
            backgroundColor: T.successBg,
            border: `1.5px solid ${T.success}`,
            color: T.success,
            fontSize: "0.8rem",
            fontWeight: 900,
            boxShadow: "0 6px 16px rgba(16, 185, 129, 0.22)",
          }}
        >
          +5 XP ✨
        </div>
      )}
      <div>
        <div style={{ fontSize: "1.06rem", fontWeight: 800, color: T.textHeading }}>
          {card.title || "Phẫu thuật lỗi sai trong câu"}
        </div>
        <div style={{ fontSize: "0.82rem", color: T.textSecondary, marginTop: "0.2rem" }}>
          {wordFound
            ? "Bước 2: Chọn từ/cụm từ đúng để chữa lành chỗ vừa bắt bệnh:"
            : "Bước 1: Chạm trực tiếp vào từ đang bị sai ngữ pháp trong câu dưới đây:"}
        </div>
      </div>

      {/* Interactive Tokenized Sentence */}
      <div
        style={{
          padding: "1rem 1.1rem",
          borderRadius: "12px",
          backgroundColor: T.bgElevated,
          border: `1.5px solid ${healed ? T.successBorder : wordFound ? T.warningBorder : T.border}`,
          display: "flex",
          flexWrap: "wrap",
          gap: "0.42rem",
          alignItems: "center",
          lineHeight: 1.8,
        }}
      >
        {card.tokens.map((tok, idx) => {
          const isTarget = idx === targetIdx;
          const isWrongTap = idx === wrongTokenIdx;
          let bg = T.card;
          let border = T.border;
          let color = T.textHeading;
          let displayWord = tok;

          if (healed && isTarget) {
            bg = T.successBg;
            border = T.success;
            color = T.success;
            displayWord = card.correctFix;
          } else if (wordFound && isTarget) {
            bg = T.warningBg;
            border = T.warning;
            color = T.warning;
          } else if (isWrongTap) {
            bg = T.dangerBg;
            border = T.danger;
            color = T.danger;
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={healed || wordFound}
              onClick={() => handleTapToken(idx)}
              className={`ds-focusable gp-study-keycap ${isWrongTap ? "gp-study-shake" : ""}`}
              style={{
                minHeight: "38px",
                padding: "0.28rem 0.62rem",
                borderRadius: "8px",
                border: `1.5px solid ${border}`,
                backgroundColor: bg,
                color,
                fontSize: "0.96rem",
                fontWeight: isTarget && (wordFound || healed) ? 800 : 600,
                textDecoration: wordFound && !healed && isTarget ? "line-through" : "none",
                cursor: healed || wordFound ? "default" : "pointer",
                transition: "all 0.14s ease",
              }}
            >
              {displayWord}
            </button>
          );
        })}
      </div>

      {card.sentenceVi && (
        <div style={{ fontSize: "0.82rem", color: T.textSecondary, fontStyle: "italic" }}>
          Nghĩa mong muốn: “{card.sentenceVi}”
        </div>
      )}

      {wrongTokenIdx !== null && !wordFound && (
        <div style={{ fontSize: "0.8rem", fontWeight: 700, color: T.danger }}>
          Từ “{card.tokens[wrongTokenIdx]}” đang đúng ngữ pháp rồi — hãy tìm từ bị chia sai thì, sai từ loại hoặc sai giới từ!
        </div>
      )}

      {/* Step 2: Replacement Options */}
      {wordFound && !healed && Array.isArray(card.fixOptions) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))", gap: "0.55rem" }}>
          {card.fixOptions.map((opt) => {
            const isWrongPick = selectedFix === opt && opt !== card.correctFix;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handlePickFix(opt)}
                className={`ds-focusable gp-study-keycap ${isWrongPick ? "gp-study-shake" : ""}`}
                style={{
                  minHeight: "44px",
                  padding: "0.5rem 0.85rem",
                  borderRadius: "10px",
                  border: `1.5px solid ${isWrongPick ? T.danger : T.accentBorder}`,
                  backgroundColor: isWrongPick ? T.dangerBg : T.accentBg,
                  color: isWrongPick ? T.danger : T.accent,
                  fontSize: "0.9rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Sửa thành: “{opt}”
              </button>
            );
          })}
        </div>
      )}

      {/* Healed Feedback */}
      {healed && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: T.successBg,
            border: `1px solid ${T.successBorder}`,
            borderRadius: "12px",
            padding: "0.85rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem", fontWeight: 800, color: T.success }}>
            <KitIcon name="check-circle" size={16} />
            <span>Đã phẫu thuật thành công! (“{card.brokenWord}” → “{card.correctFix}”)</span>
          </div>
          {card.explanation && (
            <div style={{ fontSize: "0.82rem", color: T.textSecondary, lineHeight: 1.55 }}>
              {card.explanation}
            </div>
          )}
          {typeof onNext === "function" && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={onNext}
                className="ds-focusable"
                style={{
                  minHeight: "42px",
                  padding: "0.5rem 1.25rem",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: "var(--ds-btn-success)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.85rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Tiếp tục →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
