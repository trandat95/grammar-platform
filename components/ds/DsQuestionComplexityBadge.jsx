import React from "react";
import { KitIcon } from "../ui-2026/KitIcon";
import { useQuestionDsProfile } from "../../lib/ds/ds-client-hooks";

/**
 * Phase DS-1 Enhancement: Syntactic Complexity & Structural Twin Indicator
 * Drop-in badge for Sentence X-Ray / TOEIC Review / Question Detail views.
 * Zero client-bundle JSON bloat (fetches lazily via /api/ds/enrichment).
 * Zero OS emojis — strictly KitIcon + var(--ds-*) theme tokens.
 */
export default function DsQuestionComplexityBadge({ questionId, isLight = false, onOpenTwins = null }) {
  void isLight;
  const profile = useQuestionDsProfile(questionId);

  if (!profile?.nlp) return null;

  const { complexity_score, dep_tree_depth, sv_distance } = profile.nlp;
  const twins = profile.twins || [];

  const level =
    complexity_score >= 62
      ? { label: "Cú pháp Khó (800+)", color: "var(--ds-danger)", bg: "var(--ds-danger-bg)", border: "var(--ds-danger-border, var(--ds-danger))" }
      : complexity_score >= 42
      ? { label: "Cú pháp Trung bình", color: "var(--ds-warning)", bg: "var(--ds-warning-bg, var(--ds-bg-elevated))", border: "var(--ds-warning-border, var(--ds-border))" }
      : { label: "Cú pháp Cơ bản", color: "var(--ds-success)", bg: "var(--ds-success-bg)", border: "var(--ds-success-border, var(--ds-success))" };

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "0.45rem",
        marginTop: "0.55rem",
      }}
    >
      <span
        title={`Độ sâu cây cú pháp: ${dep_tree_depth} · Điểm phức tạp: ${complexity_score}/100`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.3rem",
          padding: "0.2rem 0.55rem",
          borderRadius: "999px",
          fontSize: "0.72rem",
          fontWeight: 800,
          backgroundColor: level.bg,
          color: level.color,
          border: `1px solid ${level.border}`,
        }}
      >
        <KitIcon name="sparkle" size={12} color={level.color} />
        <span>{level.label}</span>
        <span style={{ opacity: 0.85 }}>({Math.round(complexity_score)}/100)</span>
      </span>

      {sv_distance >= 4 && (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.28rem",
            padding: "0.2rem 0.55rem",
            borderRadius: "999px",
            fontSize: "0.72rem",
            fontWeight: 700,
            backgroundColor: "var(--ds-bg-elevated)",
            color: "var(--ds-text-secondary)",
            border: "1px solid var(--ds-border)",
          }}
        >
          <KitIcon name="warning" size={12} color="var(--ds-warning)" />
          <span>S–V tách xa ({sv_distance} từ)</span>
        </span>
      )}

      {twins.length > 0 && (
        <button
          type="button"
          onClick={() => onOpenTwins && onOpenTwins(twins)}
          disabled={!onOpenTwins}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.28rem",
            padding: "0.2rem 0.6rem",
            borderRadius: "999px",
            fontSize: "0.72rem",
            fontWeight: 800,
            backgroundColor: "var(--ds-accent-bg)",
            color: "var(--ds-accent)",
            border: "1px solid var(--ds-accent-border, var(--ds-accent))",
            cursor: onOpenTwins ? "pointer" : "default",
          }}
        >
          <KitIcon name="bolt" size={12} color="var(--ds-accent)" />
          <span>{twins.length} Câu sinh đôi cùng bẫy</span>
        </button>
      )}
    </div>
  );
}
