import React, { useState, useEffect, useMemo } from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";
import { questSfx } from "../../../lib/audio/quest-sfx";

function getRoleColors(role, T) {
  switch (role) {
    case "subject":
      return { bg: T.accentBg, border: T.accentBorder, text: T.accent, tag: "S" };
    case "aux":
      return { bg: T.warningBg, border: T.warningBorder, text: T.warning, tag: "AUX" };
    case "verb":
      return { bg: T.successBg, border: T.successBorder, text: T.success, tag: "V" };
    default:
      return { bg: T.bgElevated, border: T.border, text: T.textHeading, tag: "+" };
  }
}

/**
 * Milestone M11.2: Tactile Formula Builder Mini-Game Card
 * Learners tap color-coded grammatical blocks in order to assemble the target formula.
 */
export default function FormulaBuilderCard({
  card,
  isLight = false,
  reducedMotion = false,
  onPlayAudio,
  onSuccess,
  onWrong,
  onNext,
}) {
  const T = getThemeTokens(isLight);
  const expected = Array.isArray(card?.expectedTokens) ? card.expectedTokens : [];
  const bank = Array.isArray(card?.bankTokens) ? card.bankTokens : [];

  const [placedIds, setPlacedIds] = useState([]);
  const [status, setStatus] = useState("idle"); // 'idle' | 'wrong' | 'correct'
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showXpBurst, setShowXpBurst] = useState(false);

  useEffect(() => {
    setPlacedIds([]);
    setStatus("idle");
    setHintsUsed(0);
    setShowXpBurst(false);
  }, [card?.id]);

  const bankById = useMemo(() => {
    const m = new Map();
    for (const item of bank) m.set(item.id, item);
    return m;
  }, [bank]);

  const placedItems = placedIds.map((id) => bankById.get(id)).filter(Boolean);
  const placedSet = new Set(placedIds);

  const handleTapBank = (item) => {
    if (status === "correct" || placedSet.has(item.id)) return;
    if (placedIds.length >= expected.length) return;
    questSfx.playTap();
    setPlacedIds((prev) => [...prev, item.id]);
    if (status === "wrong") setStatus("idle");
  };

  const handleRemovePlaced = (idx) => {
    if (status === "correct") return;
    questSfx.playTap();
    setPlacedIds((prev) => prev.filter((_, i) => i !== idx));
    if (status === "wrong") setStatus("idle");
  };

  const handleHint = () => {
    if (status === "correct") return;
    // Find first mismatched or empty slot
    let targetSlot = 0;
    while (
      targetSlot < expected.length &&
      placedItems[targetSlot] &&
      placedItems[targetSlot].text === expected[targetSlot].text
    ) {
      targetSlot += 1;
    }
    if (targetSlot >= expected.length) return;

    const neededText = expected[targetSlot].text;
    const prefixIds = placedIds.slice(0, targetSlot);
    const prefixSet = new Set(prefixIds);
    const matchBankItem = bank.find((b) => b.text === neededText && !prefixSet.has(b.id));
    if (!matchBankItem) return;

    questSfx.playTap();
    setHintsUsed((h) => h + 1);
    setPlacedIds([...prefixIds, matchBankItem.id]);
    setStatus("idle");
  };

  const handleCheck = () => {
    if (status === "correct" || placedItems.length !== expected.length) return;
    const allMatch = expected.every(
      (exp, idx) => placedItems[idx] && placedItems[idx].text === exp.text
    );
    if (allMatch) {
      setStatus("correct");
      setShowXpBurst(true);
      if (typeof onSuccess === "function") onSuccess({ hintsUsed });
    }else {
      setStatus("wrong");
      if (typeof onWrong === "function") onWrong();
    }
  };

  const handleReveal = () => {
    const used = new Set();
    const solvedIds = [];
    for (const exp of expected) {
      const found = bank.find((b) => b.text === exp.text && !used.has(b.id));
      if (found) {
        used.add(found.id);
        solvedIds.push(found.id);
      }
    }
    setPlacedIds(solvedIds);
    setStatus("correct");
    if (typeof onSuccess === "function") onSuccess({ hintsUsed: hintsUsed + 2, revealed: true });
  };

  const canCheck = placedItems.length === expected.length && status !== "correct";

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
        <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 800, color: T.textHeading, lineHeight: 1.35 }}>
          {card.title || "Ghép đúng công thức ngữ pháp"}
        </h2>
        {card.subtitle && (
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.84rem", color: T.textSecondary, lineHeight: 1.5 }}>
            {card.subtitle}
          </p>
        )}
      </div>

      {/* Assembly Target Tray */}
      <div
        style={{
          minHeight: "68px",
          padding: "0.75rem",
          borderRadius: "12px",
          backgroundColor: T.bgElevated,
          border: `1.5px dashed ${
            status === "correct"
              ? T.success
              : status === "wrong"
              ? T.danger
              : T.accentBorder
          }`,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0.45rem",
          transition: reducedMotion ? "none" : "border-color 0.15s ease",
        }}
      >
        {placedItems.length === 0 ? (
          <span style={{ fontSize: "0.82rem", color: T.textMuted, fontWeight: 600 }}>
            Chạm các mảnh bên dưới theo đúng thứ tự công thức ({expected.length} mảnh)...
          </span>
        ) : (
          placedItems.map((item, idx) => {
            const col = getRoleColors(item.role, T);
            const isSlotWrong =
              status === "wrong" && expected[idx] && item.text !== expected[idx].text;
            return (
              <React.Fragment key={item.id}>
                                  <button
                    type="button"
                    disabled={status === "correct"}
                    onClick={() => handleRemovePlaced(idx)}
                    title="Chạm để bỏ mảnh này"
                    className={`ds-focusable gp-study-keycap ${isSlotWrong ? "gp-study-shake" : ""}`}
                  style={{
                    minHeight: "40px",
                    padding: "0.38rem 0.78rem",
                    borderRadius: "9px",
                    border: `1.5px solid ${isSlotWrong ? T.danger : col.border}`,
                    backgroundColor: isSlotWrong ? T.dangerBg : col.bg,
                    color: isSlotWrong ? T.danger : col.text,
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    cursor: status === "correct" ? "default" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                  }}
                >
                  <span>{item.text}</span>
                </button>
                {idx < expected.length - 1 && (
                  <span style={{ color: T.textMuted, fontWeight: 800, fontSize: "0.85rem" }}>+</span>
                )}
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* Selectable Token Bank */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {bank.map((item) => {
          const isUsed = placedSet.has(item.id);
          const col = getRoleColors(item.role, T);
          return (
            <button
              key={item.id}
              type="button"
              disabled={isUsed || status === "correct"}
              onClick={() => handleTapBank(item)}
              className="ds-focusable gp-study-keycap"
              style={{
                minHeight: "42px",
                padding: "0.4rem 0.85rem",
                borderRadius: "9px",
                border: `1.5px solid ${isUsed ? T.borderSubtle : col.border}`,
                backgroundColor: isUsed ? T.bgElevated : T.card,
                color: isUsed ? T.textMuted : col.text,
                opacity: isUsed ? 0.35 : 1,
                fontSize: "0.86rem",
                fontWeight: 700,
                cursor: isUsed || status === "correct" ? "default" : "pointer",
                transition: reducedMotion ? "none" : "all 0.14s ease",
              }}
            >
              {item.text}
            </button>
          );
        })}
      </div>

      {/* Wrong Feedback */}
      {status === "wrong" && (
        <div
          style={{
            backgroundColor: T.dangerBg,
            border: `1px solid ${T.dangerBorder}`,
            borderRadius: "10px",
            padding: "0.7rem 0.9rem",
            fontSize: "0.82rem",
            color: T.danger,
            fontWeight: 700,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          <span>Chưa khớp thứ tự ở ô màu đỏ. Chạm vào mảnh sai để tháo ra hoặc bấm Gợi ý!</span>
          <button
            type="button"
            onClick={() => {
              questSfx.playTap();
              setPlacedIds([]);
              setStatus("idle");
            }}
            style={{
              padding: "0.3rem 0.65rem",
              borderRadius: "6px",
              border: `1px solid ${T.dangerBorder}`,
              backgroundColor: T.card,
              color: T.danger,
              fontSize: "0.76rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Xếp lại
          </button>
        </div>
      )}

      {/* Action Buttons (Before Solved) */}
      {status !== "correct" && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleHint}
              className="ds-focusable"
              style={{
                minHeight: "40px",
                padding: "0.4rem 0.85rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textSecondary,
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
                          <KitIcon name="bulb" size={14}/>
            <span>Gợi ý (+1 khối)</span>
          </button>
          {placedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                questSfx.playTap();
                setPlacedIds((prev) => prev.slice(0, -1));
                if (status === "wrong") setStatus("idle");
              }}
              className="ds-focusable gp-study-keycap"
              style={{
                minHeight: "40px",
                padding: "0.4rem 0.78rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textHeading,
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              ↶ Hoàn tác
            </button>
          )}
            {hintsUsed >= 1 && (
              <button
                type="button"
                onClick={handleReveal}
                className="ds-focusable"
                style={{
                  minHeight: "40px",
                  padding: "0.4rem 0.8rem",
                  borderRadius: "8px",
                  border: `1px solid ${T.border}`,
                  backgroundColor: "transparent",
                  color: T.textMuted,
                  fontSize: "0.76rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Xem đáp án
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!canCheck}
            onClick={handleCheck}
            className="ds-focusable"
            style={{
              minHeight: "42px",
              padding: "0.5rem 1.3rem",
              borderRadius: "10px",
              border: "none",
              backgroundColor: canCheck ? "var(--ds-btn-primary)" : T.bgElevated,
              color: canCheck ? "var(--ds-text-on-accent)" : T.textMuted,
              fontSize: "0.86rem",
              fontWeight: 800,
              cursor: canCheck ? "pointer" : "not-allowed",
            }}
          >
            Kiểm tra công thức
          </button>
        </div>
      )}

      {/* Solved Banner + Example Audio */}
      {status === "correct" && (
        <div
          style={{
            backgroundColor: T.successBg,
            border: `1px solid ${T.successBorder}`,
            borderRadius: "12px",
            padding: "0.9rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.55rem",
          }}
        >
          <div style={{ fontSize: "0.88rem", fontWeight: 800, color: T.success }}>
            ✓ Chuẩn xác! Công thức: {card.rawFormula}
          </div>
          {card.exampleEn && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap" }}>
              <div style={{ fontSize: "0.84rem", color: T.text, fontWeight: 600 }}>
                Ví dụ: “{card.exampleEn}”
                {card.exampleVi && (
                  <div style={{ fontSize: "0.76rem", color: T.textSecondary, fontWeight: 500, marginTop: "0.15rem" }}>
                    {card.exampleVi}
                  </div>
                )}
              </div>
              {typeof onPlayAudio === "function" && (
                <button
                  type="button"
                  onClick={() => onPlayAudio(card.exampleEn)}
                  className="ds-focusable"
                  style={{
                    minHeight: "34px",
                    padding: "0.28rem 0.65rem",
                    borderRadius: "8px",
                    border: `1px solid ${T.successBorder}`,
                    backgroundColor: T.card,
                    color: T.success,
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                  }}
                >
                  <KitIcon name="tool-audio" size={13} />
                  <span>Nghe</span>
                </button>
              )}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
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
