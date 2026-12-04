import React, { useState, useEffect } from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";
import { questSfx } from "../../../lib/audio/quest-sfx";

/**
 * Milestone M14.2: AUDIO_CLOZE_BLITZ Card ("Nghe bắt từ khóa")
 * - Uses native Web Speech API (`speechSynthesis` speaker output only — 0 Mic permissions).
 * - Speaks a clean example sentence while masking the target grammar slot, then lets learner tap the missing word.
 */
export default function AudioClozeBlitzCard({
  card,
  isLight = false,
  onPlayAudio,
  onSuccess,
  onWrong,
  onNext,
}) {
  const T = getThemeTokens(isLight);
  const [picked, setPicked] = useState("");
  const [checked, setChecked] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const speakSentence = () => {
    if (!card?.fullSentenceEn) return;
    if (typeof onPlayAudio === "function") {
      onPlayAudio(card.fullSentenceEn);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(card.fullSentenceEn);
        utt.lang = "en-US";
        utt.rate = 0.94;
        utt.onstart = () => setSpeaking(true);
        utt.onend = () => setSpeaking(false);
        utt.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utt);
      } catch {}
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      speakSentence();
    }, 250);
    return () => clearTimeout(timer);
  }, [card?.id]);

  if (!card) return null;

  const isRight = picked.toLowerCase() === String(card.targetWord || "").toLowerCase();

  const handleChoose = (opt) => {
    if (checked) return;
    questSfx.playTap();
    setPicked(opt);
    setChecked(true);
    if (opt.toLowerCase() === String(card.targetWord || "").toLowerCase()) {
      questSfx.playCorrect(2);
      if (typeof onSuccess === "function") onSuccess();
    } else {
      questSfx.playWrong();
      if (typeof onWrong === "function") onWrong();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div>
          <div style={{ fontSize: "1.06rem", fontWeight: 800, color: T.textHeading }}>
            {card.title || "Nghe phản xạ từ khóa ngữ pháp"}
          </div>
          <div style={{ fontSize: "0.82rem", color: T.textSecondary, marginTop: "0.18rem" }}>
            Bấm loa để nghe câu mẫu và chạm chọn đúng từ bị ẩn đi:
          </div>
        </div>

        <button
          type="button"
          onClick={speakSentence}
          className="ds-focusable"
          style={{
            minHeight: "42px",
            padding: "0.45rem 0.95rem",
            borderRadius: "999px",
            border: `1.5px solid ${T.accentBorder}`,
            backgroundColor: speaking ? "var(--ds-btn-primary)" : T.accentBg,
            color: speaking ? "var(--ds-text-on-accent)" : T.accent,
            fontSize: "0.82rem",
            fontWeight: 800,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <KitIcon name="tool-audio" size={15} />
          <span>{speaking ? "Đang đọc câu..." : "Nghe lại câu mẫu"}</span>
        </button>
      </div>

      {/* Masked Sentence */}
      <div
        style={{
          padding: "1rem 1.15rem",
          borderRadius: "12px",
          backgroundColor: T.bgElevated,
          border: `1px solid ${T.border}`,
          fontSize: "1.04rem",
          fontWeight: 700,
          color: T.textHeading,
          lineHeight: 1.6,
        }}
      >
        {checked ? card.fullSentenceEn : card.maskedSentenceEn}
      </div>

      {/* Tap Options */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))", gap: "0.55rem" }}>
        {(card.options || []).map((opt) => {
          const isTarget = opt.toLowerCase() === String(card.targetWord || "").toLowerCase();
          const isSelected = picked === opt;
          let borderCol = T.border;
          let bgCol = T.bgElevated;
          let textCol = T.textHeading;
          if (checked) {
            if (isTarget) {
              borderCol = T.success;
              bgCol = T.successBg;
              textCol = T.success;
            } else if (isSelected) {
              borderCol = T.danger;
              bgCol = T.dangerBg;
              textCol = T.danger;
            }
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={checked}
              onClick={() => handleChoose(opt)}
              className="ds-focusable"
              style={{
                minHeight: "46px",
                padding: "0.55rem 0.9rem",
                borderRadius: "10px",
                border: `1.5px solid ${borderCol}`,
                backgroundColor: bgCol,
                color: textCol,
                fontSize: "0.92rem",
                fontWeight: 800,
                cursor: checked ? "default" : "pointer",
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {checked && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: isRight ? T.successBg : T.dangerBg,
            border: `1px solid ${isRight ? T.successBorder : T.dangerBorder}`,
            borderRadius: "12px",
            padding: "0.85rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          <div style={{ fontSize: "0.88rem", fontWeight: 800, color: isRight ? T.success : T.danger }}>
            {isRight ? `✓ Tai nghe chuẩn xác! Từ khóa là “${card.targetWord}”.` : `✕ Từ đọc trong câu là “${card.targetWord}”.`}
          </div>
          {card.sentenceVi && (
            <div style={{ fontSize: "0.82rem", color: T.textSecondary }}>
              Dịch nghĩa: {card.sentenceVi}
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
                  backgroundColor: isRight ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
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
