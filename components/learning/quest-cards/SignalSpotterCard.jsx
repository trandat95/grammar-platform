import React, { useState, useEffect } from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";
import { questSfx } from "../../../lib/audio/quest-sfx";

/**
 * Milestone M11.2: Tactile Signal Spotter Mini-Game Card
 * Displays a real bilingual example sentence broken into tappable word chips.
 * Learner taps the golden grammar signal keyword(s) inside the sentence to lock in pattern recognition.
 */
export default function SignalSpotterCard({
  card,
  isLight = false,
  reducedMotion = false,
  onPlayAudio,
  onSuccess,
  onWrong,
  onNext,
}) {
  const T = getThemeTokens(isLight);
  const tokens = Array.isArray(card?.tokens) ? card.tokens : [];
  const targetSet = new Set(Array.isArray(card?.targetIndices) ? card.targetIndices : []);

  const [solved, setSolved] = useState(false);
  const [wrongIndex, setWrongIndex] = useState(null);
  const [misses, setMisses] = useState(0);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setSolved(false);
    setWrongIndex(null);
    setMisses(0);
    setShowHint(false);
  }, [card?.id]);

  const handleTapWord = (idx) => {
    if (solved) return;
    if (targetSet.has(idx)) {
      setSolved(true);
      setWrongIndex(null);
      if (typeof onSuccess === "function") onSuccess({ misses });
      if (typeof onPlayAudio === "function" && card?.sentenceEn) {
        onPlayAudio(card.sentenceEn);
      }
    } else {
      setWrongIndex(idx);
      setMisses((m) => m + 1);
      if (typeof onWrong === "function") onWrong();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.65rem", flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 800, color: T.textHeading, lineHeight: 1.35 }}>
            {card.title || "Săn từ khóa vàng trong câu!"}
          </h2>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.84rem", color: T.textSecondary, lineHeight: 1.5 }}>
            {card.prompt || "Chạm trực tiếp vào từ/cụm từ dấu hiệu nhận biết ngữ pháp trong câu bên dưới:"}
          </p>
        </div>

        {typeof onPlayAudio === "function" && card.sentenceEn && (
          <button
            type="button"
            onClick={() => onPlayAudio(card.sentenceEn)}
            className="ds-focusable"
            style={{
              minHeight: "36px",
              padding: "0.32rem 0.72rem",
              borderRadius: "8px",
              border: `1px solid ${T.accentBorder}`,
              backgroundColor: T.accentBg,
              color: T.accent,
              fontSize: "0.76rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.32rem",
              flexShrink: 0,
            }}
          >
            <KitIcon name="tool-audio" size={14} />
            <span>Nghe câu mẫu</span>
          </button>
        )}
      </div>

      {/* Interactive Tappable Sentence */}
      <div
        style={{
          backgroundColor: T.bgElevated,
          border: `1.5px solid ${solved ? T.successBorder : T.borderSubtle}`,
          borderRadius: "12px",
          padding: "1rem 1.05rem",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0.38rem",
          lineHeight: 1.6,
        }}
      >
        {tokens.map((word, idx) => {
          const isTarget = targetSet.has(idx);
          const isWrongTap = wrongIndex === idx && !solved;
          const isHighlighted = solved && isTarget;
          const isHinted = showHint && !solved && isTarget;

          return (
            <button
              key={idx}
              type="button"
              disabled={solved}
              onClick={() => handleTapWord(idx)}
              className="ds-focusable"
              style={{
                minHeight: "40px",
                padding: "0.32rem 0.62rem",
                borderRadius: "8px",
                border: `1.5px solid ${
                  isHighlighted
                    ? T.success
                    : isWrongTap
                    ? T.danger
                    : isHinted
                    ? T.warning
                    : T.border
                }`,
                backgroundColor: isHighlighted
                  ? T.successBg
                  : isWrongTap
                  ? T.dangerBg
                  : isHinted
                  ? T.warningBg
                  : T.card,
                color: isHighlighted
                  ? T.success
                  : isWrongTap
                  ? T.danger
                  : isHinted
                  ? T.warning
                  : T.textHeading,
                fontSize: "0.94rem",
                fontWeight: isHighlighted || isHinted ? 800 : 600,
                cursor: solved ? "default" : "pointer",
                transition: reducedMotion ? "none" : "all 0.14s ease",
              }}
            >
              {word}
            </button>
          );
        })}
      </div>

      {/* Miss Feedback + Hint Button */}
      {!solved && misses > 0 && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
            padding: "0.65rem 0.85rem",
            borderRadius: "10px",
            backgroundColor: T.warningBg,
            border: `1px solid ${T.warningBorder}`,
            fontSize: "0.8rem",
            color: T.warning,
            fontWeight: 700,
          }}
        >
          <span>Chưa phải từ này — hãy tìm từ chỉ thời gian, liên từ hoặc cấu trúc đặc trưng của bài!</span>
          {!showHint && (
            <button
              type="button"
              onClick={() => {
                questSfx.playTap();
                setShowHint(true);
              }}
              style={{
                padding: "0.28rem 0.65rem",
                borderRadius: "6px",
                border: `1px solid ${T.warningBorder}`,
                backgroundColor: T.card,
                color: T.warning,
                fontSize: "0.75rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Gợi ý vị trí
            </button>
          )}
        </div>
      )}

      {/* Solved Banner */}
      {solved && (
        <div
          style={{
            backgroundColor: T.successBg,
            border: `1px solid ${T.successBorder}`,
            borderRadius: "12px",
            padding: "0.9rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          <div style={{ fontSize: "0.88rem", fontWeight: 800, color: T.success }}>
            ✓ Bắt trúng dấu hiệu vàng: “{card.signalText}”
          </div>
          {card.sentenceVi && (
            <div style={{ fontSize: "0.82rem", color: T.text, fontWeight: 600 }}>
              Nghĩa câu: {card.sentenceVi}
            </div>
          )}
          {card.explanation && (
            <div style={{ fontSize: "0.8rem", color: T.textSecondary, lineHeight: 1.5 }}>
              {card.explanation}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.2rem" }}>
            <button
              type="button"
              onClick={onNext}
              className="ds-focusable"
              style={{
                minHeight: "42px",
                padding: "0.52rem 1.3rem",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "var(--ds-btn-success)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.86rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Thẻ tiếp theo →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
