import React from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";

/**
 * Phase DS-2 (Enhanced): Behavioral Telemetry, Answer-Switch Psychology & Stamina Decay Card
 * Visualizes:
 *  - Accuracy across 25-question blocks (Stamina Decay)
 *  - Rapid Guessing Count (<3s Part 5/6, <5s Part 7)
 *  - Hesitation & Answer-Switch Direction (Right -> Wrong vs Wrong -> Right)
 *  - Median Response Time per item
 * 100% Design Tokens, 0 OS Emoji, 0 external chart libraries.
 */
export default function DsStaminaDecayCard({ summary, isLight = false }) {
  const T = getThemeTokens(isLight);

  if (!summary || !summary.totalItems) return null;

  const {
    totalItems,
    rapidGuessCount = 0,
    hesitationCount = 0,
    switchedCount = 0,
    switchedRightToWrong = 0,
    switchedWrongToRight = 0,
    medianTimeSec = 0,
    blocks = [],
    fatigueDropPct = 0,
  } = summary;

  const hasFatigue = fatigueDropPct >= 12;

  return (
    <div
      style={{
        backgroundColor: T.card,
        border: `1px solid ${hasFatigue ? T.warningBorder : T.border}`,
        borderRadius: "16px",
        padding: "1.1rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.85rem",
        boxShadow: T.shadowSm,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <KitIcon name="bolt" size={16} color={T.accent} />
          <span style={{ fontSize: "0.92rem", fontWeight: 800, color: T.textHeading }}>
            Phân Tích Nhịp Độ & Thể Lực Làm Bài (DS-2)
          </span>
        </div>
        {hasFatigue ? (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              fontSize: "0.72rem",
              fontWeight: 800,
              padding: "0.2rem 0.6rem",
              borderRadius: "999px",
              backgroundColor: T.warningBg,
              color: T.warning,
              border: `1px solid ${T.warningBorder}`,
            }}
          >
            <KitIcon name="warning" size={12} />
            <span>Hụt thể lực cuối bài (-{fatigueDropPct}%)</span>
          </span>
        ) : (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              fontSize: "0.72rem",
              fontWeight: 800,
              padding: "0.2rem 0.6rem",
              borderRadius: "999px",
              backgroundColor: T.successBg,
              color: T.success,
              border: `1px solid ${T.successBorder}`,
            }}
          >
            <KitIcon name="check-circle" size={12} />
            <span>Phong độ ổn định ({totalItems} câu)</span>
          </span>
        )}
      </div>

      {/* 3 Telemetry KPI Pills */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))",
          gap: "0.55rem",
        }}
      >
        <div style={{ padding: "0.65rem 0.8rem", borderRadius: "10px", backgroundColor: T.bgElevated, border: `1px solid ${T.borderSubtle}` }}>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: T.textMuted }}>Tốc độ trung vị</div>
          <div style={{ fontSize: "1.05rem", fontWeight: 900, color: T.textHeading, marginTop: "0.15rem" }}>
            {medianTimeSec}s / câu
          </div>
        </div>

        <div
          style={{
            padding: "0.65rem 0.8rem",
            borderRadius: "10px",
            backgroundColor: rapidGuessCount > 0 ? T.dangerBg : T.bgElevated,
            border: `1px solid ${rapidGuessCount > 0 ? T.dangerBorder : T.borderSubtle}`,
          }}
        >
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: rapidGuessCount > 0 ? T.danger : T.textMuted }}>
            Nghi vấn đoán nhanh
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 900, color: rapidGuessCount > 0 ? T.danger : T.textHeading, marginTop: "0.15rem" }}>
            {rapidGuessCount} câu
          </div>
        </div>

        <div style={{ padding: "0.65rem 0.8rem", borderRadius: "10px", backgroundColor: T.bgElevated, border: `1px solid ${T.borderSubtle}` }}>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: T.textMuted }}>Phân vân (đổi đáp án)</div>
          <div style={{ fontSize: "1.05rem", fontWeight: 900, color: T.textHeading, marginTop: "0.15rem" }}>
            {Math.max(switchedCount, hesitationCount)} câu
          </div>
        </div>
      </div>

      {/* Answer-Switch Psychology Callout */}
      {switchedCount > 0 && (switchedRightToWrong > 0 || switchedWrongToRight > 0) && (
        <div
          style={{
            padding: "0.6rem 0.8rem",
            borderRadius: "10px",
            backgroundColor: switchedRightToWrong > switchedWrongToRight ? T.warningBg : T.accentBg,
            border: `1px solid ${switchedRightToWrong > switchedWrongToRight ? T.warningBorder : T.accentBorder}`,
            fontSize: "0.76rem",
            color: T.text,
            lineHeight: 1.45,
          }}
        >
          <strong>Tâm lý đổi đáp án ({switchedCount} câu):</strong>{" "}
          <span style={{ color: T.danger, fontWeight: 800 }}>{switchedRightToWrong} lần Đúng → Sai</span>
          {" · "}
          <span style={{ color: T.success, fontWeight: 800 }}>{switchedWrongToRight} lần Sai → Đúng</span>.{" "}
          {switchedRightToWrong > switchedWrongToRight
            ? "Trực giác đầu tiên của bạn đang chính xác hơn — hạn chế đổi đáp án khi không có bằng chứng ngữ pháp rõ ràng."
            : "Việc rà soát lại đang giúp bạn cứu điểm hiệu quả."}
        </div>
      )}

      {/* Stamina Decay Block Bars */}
      {blocks.length >= 2 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          <div style={{ fontSize: "0.74rem", fontWeight: 800, color: T.textSecondary }}>
            Độ chính xác theo từng chặng (Stamina Decay):
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${blocks.length}, 1fr)`, gap: "0.5rem", alignItems: "end" }}>
            {blocks.map((b, idx) => {
              const barColor =
                b.accuracyPct >= 75 ? T.success : b.accuracyPct >= 50 ? T.accent : T.danger;
              return (
                <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25rem" }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, color: barColor }}>
                    {b.accuracyPct}%
                  </span>
                  <div
                    style={{
                      width: "100%",
                      height: "54px",
                      borderRadius: "8px",
                      backgroundColor: T.bgElevated,
                      border: `1px solid ${T.borderSubtle}`,
                      display: "flex",
                      alignItems: "flex-end",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: `${Math.max(8, b.accuracyPct)}%`,
                        backgroundColor: barColor,
                        borderRadius: "6px 6px 0 0",
                      }}
                    />
                  </div>
                  <span style={{ fontSize: "0.68rem", fontWeight: 700, color: T.textMuted }}>
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
