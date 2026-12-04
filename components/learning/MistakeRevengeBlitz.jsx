import React, { useState } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { questSfx } from "../../lib/audio/quest-sfx";

function normalizeAns(s = "") {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "")
    .replace(/\s+/g, " ");
}

/**
 * Polish #3: Mistake Revenge Blitz ("Xóa sổ câu sai trong 2 phút")
 * 1-card-at-a-time rapid focus runner for clearing accumulated mistakes in the Mistakes Notebook.
 */
export default function MistakeRevengeBlitz({
  mistakes = [],
  isLight = false,
  onResolveMistake,
  onAwardXp,
  onClose,
}) {
  const T = getThemeTokens(isLight);
  const [deck] = useState(() => (mistakes || []).slice(0, 12));
  const [idx, setIdx] = useState(0);
  const [inputVal, setInputVal] = useState("");
  const [checked, setChecked] = useState(false);
  const [isRight, setIsRight] = useState(false);
  const [clearedCount, setClearedCount] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!Array.isArray(deck) || deck.length === 0) return null;

  const current = deck[idx];

  const handleVerify = (e) => {
    e.preventDefault();
    if (checked || !inputVal.trim()) return;
    questSfx.playTap();
    const cleanUser = normalizeAns(inputVal);
    const answersList = Array.isArray(current.answers) ? current.answers : [];
    const right = answersList.some((acc) => {
      const parts = String(acc || "").split("/").map((p) => normalizeAns(p));
      return parts.includes(cleanUser) || normalizeAns(acc) === cleanUser;
    });

    setChecked(true);
    setIsRight(right);
    if (right) {
      questSfx.playCorrect(clearedCount + 1);
      setClearedCount((c) => c + 1);
      if (typeof onResolveMistake === "function") {
        onResolveMistake(current.id);
      }
    } else {
      questSfx.playWrong();
    }
  };

  const handleNext = () => {
    questSfx.playTap();
    if (idx + 1 >= deck.length) {
      setFinished(true);
      questSfx.playComplete();
      if (clearedCount > 0 && typeof onAwardXp === "function") {
        onAwardXp(clearedCount * 10, clearedCount);
      }
      return;
    }
    setIdx((i) => i + 1);
    setInputVal("");
    setChecked(false);
    setIsRight(false);
  };

  return (
    <div
      style={{
        backgroundColor: T.card,
        border: `1.5px solid ${T.warningBorder}`,
        borderRadius: "16px",
        padding: "1.35rem 1.45rem",
        marginBottom: "1.5rem",
        boxShadow: T.shadow,
        display: "flex",
        flexDirection: "column",
        gap: "0.95rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.22rem 0.65rem",
            borderRadius: "999px",
            backgroundColor: T.warningBg,
            border: `1px solid ${T.warningBorder}`,
            color: T.warning,
            fontSize: "0.75rem",
            fontWeight: 800,
          }}
        >
          <KitIcon name="bolt" size={13} />
          <span>PHỤC THÙ SIÊU TỐC · THẺ {Math.min(idx + 1, deck.length)}/{deck.length}</span>
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 800, color: T.success }}>
            Đã xóa sổ: {clearedCount} câu
          </span>
          {typeof onClose === "function" && (
            <button
              type="button"
              onClick={onClose}
              className="ds-focusable"
              style={{
                padding: "0.25rem 0.6rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textSecondary,
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Đóng
            </button>
          )}
        </div>
      </div>

      {finished ? (
        <div style={{ textAlign: "center", padding: "0.75rem 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
          <img src={MASCOT_PATHS.celebrate} alt="Hoàn thành phục thù câu sai" width={72} height={72} style={{ width: 72, height: 72, objectFit: "contain" }} />
          <h3 style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, color: T.textHeading }}>
            Bạn đã phục thù thành công {clearedCount}/{deck.length} câu sai!
          </h3>
          <p style={{ margin: 0, fontSize: "0.88rem", color: T.textSecondary }}>
            {clearedCount > 0
              ? `Các câu làm đúng đã được tự động gỡ khỏi Sổ tay câu sai và cộng +${clearedCount * 10} XP!`
              : "Các câu chưa đúng vẫn được giữ lại trong Sổ tay để bạn ôn tiếp."}
          </p>
          {typeof onClose === "function" && (
            <button
              type="button"
              onClick={onClose}
              className="ds-focusable"
              style={{
                minHeight: "42px",
                padding: "0.5rem 1.25rem",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.85rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Quay lại Sổ tay →
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          <div style={{ fontSize: "0.76rem", fontWeight: 700, color: T.textMuted }}>
            Chuyên đề: {current.topic_name || "Ngữ pháp"}
          </div>
          <div
            style={{
              padding: "0.95rem 1.1rem",
              borderRadius: "12px",
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.border}`,
              fontSize: "1rem",
              fontWeight: 700,
              color: T.textHeading,
              lineHeight: 1.55,
            }}
          >
            {current.stem}
          </div>

          <form onSubmit={handleVerify} style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
            <input
              type="text"
              disabled={checked}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={current.starter_prompt ? `Tiếp tục: "${current.starter_prompt}..."` : "Gõ đáp án chuẩn để xóa câu sai này..."}
              className="ds-focusable"
              style={{
                flex: "1 1 220px",
                minHeight: "44px",
                padding: "0.55rem 0.85rem",
                borderRadius: "10px",
                border: `1.5px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.text,
                fontSize: "0.92rem",
              }}
            />
            {!checked && (
              <button
                type="submit"
                className="ds-focusable"
                style={{
                  minHeight: "44px",
                  padding: "0.55rem 1.25rem",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.86rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Phục thù
              </button>
            )}
          </form>

          {checked && (
            <div
              style={{
                padding: "0.8rem 0.95rem",
                borderRadius: "10px",
                backgroundColor: isRight ? T.successBg : T.dangerBg,
                border: `1px solid ${isRight ? T.successBorder : T.dangerBorder}`,
                display: "flex",
                flexDirection: "column",
                gap: "0.45rem",
              }}
            >
              <div style={{ fontSize: "0.88rem", fontWeight: 800, color: isRight ? T.success : T.danger }}>
                {isRight
                  ? "✓ Tuyệt vời! Đã xóa câu này khỏi Sổ tay câu sai (+10 XP)."
                  : `✕ Chưa khớp. Đáp án chuẩn: “${(current.answers || []).join(" / ")}”`}
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleNext}
                  className="ds-focusable"
                  style={{
                    minHeight: "40px",
                    padding: "0.45rem 1.2rem",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {idx + 1 >= deck.length ? "Hoàn tất phiên phục thù →" : "Thẻ tiếp theo →"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
