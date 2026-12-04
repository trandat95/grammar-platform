import React, { useEffect, useState, useRef } from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";

/**
 * Milestone M11.3: Mastery Speed Blitz Energy Timer (15s/question)
 * - Soft, calm energy bar (no anxiety-inducing flashing)
 * - Respects reducedMotion & pauses when tab is hidden or question is answered
 * - Pedagogical rule: running out of 15s removes the x2 Speed Bonus, never locks the learner out
 */
export default function SpeedBlitzTimer({
  cardId,
  durationSec = 15,
  paused = false,
  isLight = false,
  reducedMotion = false,
  onTickRemaining,
  onTimeout,
}) {
  const T = getThemeTokens(isLight);
  const [remainingMs, setRemainingMs] = useState(durationSec * 1000);
  const timedOutRef = useRef(false);

  useEffect(() => {
    setRemainingMs(durationSec * 1000);
    timedOutRef.current = false;
  }, [cardId, durationSec]);

  useEffect(() => {
    if (paused || remainingMs <= 0) return undefined;
    const stepMs = reducedMotion ? 1000 : 100;
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      setRemainingMs((prev) => {
        const next = Math.max(0, prev - stepMs);
        if (typeof onTickRemaining === "function") {
          onTickRemaining(next / 1000);
        }
        if (next === 0 && !timedOutRef.current) {
          timedOutRef.current = true;
          if (typeof onTimeout === "function") onTimeout();
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [paused, remainingMs <= 0, reducedMotion, onTickRemaining, onTimeout]);

  const pct = Math.max(0, Math.min(100, (remainingMs / (durationSec * 1000)) * 100));
  const secLeft = Math.ceil(remainingMs / 1000);
  const isLow = secLeft <= 5 && secLeft > 0;
  const isExpired = secLeft === 0;

  const barColor = isExpired ? T.textMuted : isLow ? T.danger : T.warning;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem",
        padding: "0.55rem 0.75rem",
        borderRadius: "10px",
        backgroundColor: isExpired ? T.bgElevated : isLow ? T.dangerBg : T.warningBg,
        border: `1px solid ${isExpired ? T.borderSubtle : isLow ? T.dangerBorder : T.warningBorder}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.75rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            fontWeight: 800,
            color: barColor,
          }}
        >
          <KitIcon name="bolt" size={13} />
          <span>
            {isExpired
              ? "Hết nhịp 15s (vẫn có thể chọn đáp án để học tiếp)"
              : paused
              ? `Speed Blitz • Đã chốt ở ${secLeft}s`
              : "Speed Blitz • Trả lời trong 15s để nhận Combo x2"}
          </span>
        </span>
        <strong style={{ color: barColor, fontVariantNumeric: "tabular-nums" }}>
          {secLeft}s
        </strong>
      </div>

      <div
        style={{
          width: "100%",
          height: "6px",
          borderRadius: "999px",
          backgroundColor: T.card,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: "999px",
            backgroundColor: barColor,
            transition: reducedMotion ? "none" : "width 100ms linear",
          }}
        />
      </div>
    </div>
  );
}
