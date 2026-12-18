import React from "react";
import { KitIcon } from "../ui-2026/KitIcon";
import { useVocabDsStats } from "../../lib/ds/ds-client-hooks";

const TIER_UI = {
  S_CORE_2027: { label: "Top 20% Hay Ra Thi Nhất", icon: "flame", accent: "var(--ds-danger)" },
  A_HIGH_FREQ: { label: "Tần Suất Cao Trong Đề", icon: "star", accent: "var(--ds-accent)" },
  B_STANDARD: { label: "Từ Vựng Chuẩn TOEIC", icon: "book", accent: "var(--ds-text-secondary)" },
};

/**
 * Phase DS-1 Enhancement: PMI Collocation & Exam Frequency Card for FSRS-4.5 Flashcards
 * Drop-in widget for Flashcard back face. Zero client-bundle JSON bloat.
 * Zero OS emojis — strictly KitIcon + var(--ds-*) theme tokens.
 */
export default function DsVocabPmiCard({ flashcardId, isLight = false }) {
  void isLight;
  const stats = useVocabDsStats(flashcardId);

  if (!stats) return null;

  const tierMeta = TIER_UI[stats.priority_tier] || TIER_UI.B_STANDARD;
  const colls = Array.isArray(stats.top_collocations) ? stats.top_collocations : [];

  return (
    <div
      style={{
        marginTop: "0.65rem",
        padding: "0.7rem 0.85rem",
        borderRadius: "12px",
        backgroundColor: "var(--ds-bg-elevated)",
        border: "1px solid var(--ds-border)",
        display: "flex",
        flexDirection: "column",
        gap: "0.45rem",
        textAlign: "left",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.4rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
            fontSize: "0.72rem",
            fontWeight: 900,
            color: tierMeta.accent,
          }}
        >
          <KitIcon name={tierMeta.icon} size={13} color={tierMeta.accent} />
          <span>{tierMeta.label}</span>
        </span>
        {stats.toeic_corpus_freq > 0 && (
          <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--ds-text-muted)" }}>
            Xuất hiện {stats.toeic_corpus_freq}× trong 40 đề (Top {Math.max(1, Math.round(100 - stats.corpus_percentile))}%)
          </span>
        )}
      </div>

      {colls.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", alignItems: "center" }}>
          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--ds-text-secondary)" }}>
            Cụm hay đi kèm:
          </span>
          {colls.map((c, idx) => (
            <span
              key={idx}
              title={`Độ gắn kết: ${c.pmi} · Tần suất: ${c.freq} lần`}
              style={{
                padding: "0.18rem 0.5rem",
                borderRadius: "8px",
                backgroundColor: "var(--ds-card)",
                border: "1px solid var(--ds-accent-border, var(--ds-border))",
                color: "var(--ds-accent)",
                fontSize: "0.74rem",
                fontWeight: 800,
              }}
            >
              {c.phrase}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
