import React, { useState, useEffect } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";

const pairCache = new Map();

/**
 * Phase DS-4: Interactive Counterfactual Minimal-Pair Drill Card
 * When a learner misses (or reviews) a Part 5 question, challenges them with a 1-cue
 * syntactic flip where the correct answer strictly inverts — verifying true grammar mastery
 * instead of rote memorization.
 * 100% Design Tokens, 0 OS Emoji, zero client bundle JSON bloat.
 */
export default function DsMinimalPairDrillCard({ questionId, isLight = false }) {
  const T = getThemeTokens(isLight);
  const [pair, setPair] = useState(() => (questionId ? pairCache.get(questionId) || null : null));
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    setPicked(null);
    if (!questionId) {
      setPair(null);
      return;
    }
    if (pairCache.has(questionId)) {
      setPair(pairCache.get(questionId));
      return;
    }
    let active = true;
    fetch(`/api/ds/minimal-pairs?questionId=${encodeURIComponent(questionId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        const p = d?.pair || null;
        pairCache.set(questionId, p);
        setPair(p);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [questionId]);

  if (!pair) return null;

  const isCorrect = picked && picked === pair.correct_answer;

  return (
    <div
      style={{
        marginTop: "0.85rem",
        padding: "0.95rem 1.05rem",
        borderRadius: "14px",
        backgroundColor: T.bgElevated,
        border: `1.5px dashed ${T.accentBorder}`,
        display: "flex",
        flexDirection: "column",
        gap: "0.6rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.4rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: T.accent, fontSize: "0.76rem", fontWeight: 900 }}>
          <KitIcon name="bolt" size={14} color={T.accent} />
          <span>THỬ THÁCH CÂU ĐỐI CHỨNG (MINIMAL PAIR · DS-4)</span>
        </div>
        <span style={{ fontSize: "0.7rem", fontWeight: 700, color: T.textMuted }}>
          Đảo 1 chi tiết cú pháp → Đáp án đổi ngược
        </span>
      </div>

      <div style={{ fontSize: "0.88rem", fontWeight: 700, color: T.textHeading, lineHeight: 1.55 }}>
        {pair.stem}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: "0.45rem" }}>
        {["A", "B", "C", "D"].map((k) => {
          const showRight = picked && k === pair.correct_answer;
          const showWrong = picked === k && k !== pair.correct_answer;
          return (
            <button
              key={k}
              type="button"
              disabled={Boolean(picked)}
              onClick={() => setPicked(k)}
              style={{
                padding: "0.45rem 0.7rem",
                borderRadius: "9px",
                border: `1.5px solid ${showRight ? T.success : showWrong ? T.danger : T.border}`,
                backgroundColor: showRight ? T.successBg : showWrong ? T.dangerBg : T.card,
                color: showRight ? T.success : showWrong ? T.danger : T.textHeading,
                fontSize: "0.82rem",
                fontWeight: 700,
                textAlign: "left",
                cursor: picked ? "default" : "pointer",
              }}
            >
              <strong>({k})</strong> {pair.options?.[k]}
            </button>
          );
        })}
      </div>

      {picked && (
        <div
          style={{
            paddingTop: "0.45rem",
            borderTop: `1px solid ${T.borderSubtle}`,
            fontSize: "0.78rem",
            color: T.textSecondary,
            lineHeight: 1.5,
          }}
        >
          <strong style={{ color: isCorrect ? T.success : T.danger }}>
            {isCorrect
              ? "Chuẩn xác! Bạn đã hiểu bản chất chứ không học vẹt."
              : `Đáp án đối chứng là (${pair.correct_answer}).`}
          </strong>{" "}
          {pair.what_changed_vi}
        </div>
      )}
    </div>
  );
}
