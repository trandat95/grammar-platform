import React, { useState, useMemo } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import AcademicSectionBody from "./AcademicSectionBody";
import LessonEnrichmentPanel from "./LessonEnrichmentPanel";

/**
 * Phase 18 (Milestone M18.4): Living Reference Handbook (Sổ Tay Sống)
 * - Sticky Cheat-Sheet Pill at top while scrolling long grammar notes
 * - Collapsible Accordion sections (open all / collapse all)
 * - 1-tap "⚡ Luyện nhanh phần này" CTA at the bottom of every section to jump into Quest Mode
 */
export default function StudyReferenceHandbook({
  lesson = null,
  sections = [],
  isLight = false,
  onSwitchToQuest,
  onPlayAudio,
}) {
  const T = getThemeTokens(isLight);
  const safeSections = Array.isArray(sections) ? sections : [];

  const [openIndices, setOpenIndices] = useState(() => new Set([0]));
  const [expandedRulesMap, setExpandedRulesMap] = useState({});

  const coreFormula = useMemo(() => {
    if (lesson?.formula) return lesson.formula;
    for (const sec of safeSections) {
      if (sec?.formula) return sec.formula;
      if (Array.isArray(sec?.formulas) && sec.formulas[0]) {
        return typeof sec.formulas[0] === "string"
          ? sec.formulas[0]
          : sec.formulas[0]?.formula || sec.formulas[0]?.text || "";
      }
    }
    return lesson?.title_vi || lesson?.title || "Tóm tắt công thức trọng tâm";
  }, [lesson, safeSections]);

  const toggleIdx = (idx) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const allOpen = safeSections.length > 0 && openIndices.size >= safeSections.length;

  return (
    <div className="gp-study-sticky-safe" style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
      {/* 1. STICKY CHEAT-SHEET PILL */}
      <div
        className="gp-ref-sticky-pill"
        style={{
          position: "sticky",
          top: "0.5rem",
          zIndex: 15,
          padding: "0.7rem 1rem",
          borderRadius: "14px",
          backgroundColor: T.card,
          border: `1.5px solid ${T.accentBorder}`,
          boxShadow: "0 8px 22px rgba(15, 23, 42, 0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.6rem",
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", minWidth: 0, flex: "1 1 220px" }}>
          <span
            style={{
              padding: "0.2rem 0.55rem",
              borderRadius: "8px",
              backgroundColor: T.accentBg,
              color: T.accent,
              fontSize: "0.7rem",
              fontWeight: 900,
              whiteSpace: "nowrap",
            }}
          >
            📌 CÔNG THỨC GHIM
          </span>
          <span
            style={{
              fontSize: "0.86rem",
              fontWeight: 800,
              color: T.textHeading,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={coreFormula}
          >
            {coreFormula}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexShrink: 0 }}>
          {safeSections.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setOpenIndices(
                  allOpen ? new Set([0]) : new Set(safeSections.map((_, i) => i))
                )
              }
              className="ds-focusable"
              style={{
                padding: "0.35rem 0.65rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textSecondary,
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {allOpen ? "Thu gọn" : "Mở tất cả"}
            </button>
          )}
          {typeof onSwitchToQuest === "function" && (
            <button
              type="button"
              onClick={() => onSwitchToQuest("commuter")}
              className="ds-focusable gp-study-keycap"
              style={{
                padding: "0.38rem 0.8rem",
                borderRadius: "9px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.76rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              ⚡ Luyện Quest 3p →
            </button>
          )}
        </div>
      </div>

      {/* 1.5. PHASE 19 (M19.1): 5-LAYER RICH CONTENT & NEW TOEIC 2027 PRACTICE */}
      <LessonEnrichmentPanel lesson={lesson} isLight={isLight} />

      {/* 2. COLLAPSIBLE ACCORDION SECTIONS */}
      {safeSections.map((sec, idx) => {
        const isOpen = openIndices.has(idx);
        const heading = sec.heading || sec.title_vi || sec.title || `Phần ${idx + 1}`;
        return (
          <div
            key={sec.id || idx}
            style={{
              borderRadius: "14px",
              border: `1px solid ${isOpen ? T.accentBorder : T.border}`,
              backgroundColor: T.card,
              overflow: "hidden",
              transition: "border-color 0.16s ease",
            }}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggleIdx(idx)}
              className="ds-focusable"
              style={{
                width: "100%",
                padding: "0.85rem 1.05rem",
                border: "none",
                backgroundColor: isOpen ? T.accentBg : T.bgElevated,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.6rem",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                <span
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "7px",
                    backgroundColor: isOpen ? T.accent : T.card,
                    color: isOpen ? "#ffffff" : T.textSecondary,
                    fontSize: "0.74rem",
                    fontWeight: 900,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </span>
                <span style={{ fontSize: "0.94rem", fontWeight: 800, color: isOpen ? T.accent : T.textHeading }}>
                  {heading}
                </span>
              </div>
              <span style={{ fontSize: "0.8rem", fontWeight: 800, color: T.textMuted }}>
                {isOpen ? "▾" : "▸"}
              </span>
            </button>

            {isOpen && (
              <div style={{ padding: "1rem 1.1rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <AcademicSectionBody
                  sec={sec}
                  secIdx={idx}
                  lessonId={lesson?.id}
                  isLight={isLight}
                  expandedRulesMap={expandedRulesMap}
                  setExpandedRulesMap={setExpandedRulesMap}
                  playWordAudio={onPlayAudio}
                />

                {typeof onSwitchToQuest === "function" && (
                  <div
                    style={{
                      paddingTop: "0.75rem",
                      borderTop: `1px dashed ${T.borderSubtle}`,
                      display: "flex",
                      justifyContent: "flex-end",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSwitchToQuest("foundation")}
                      className="ds-focusable gp-study-keycap"
                      style={{
                        padding: "0.42rem 0.9rem",
                        borderRadius: "9px",
                        border: `1px solid ${T.accentBorder}`,
                        backgroundColor: T.accentBg,
                        color: T.accent,
                        fontSize: "0.8rem",
                        fontWeight: 800,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <KitIcon name="bolt" size={13} />
                      <span>Luyện nhanh 2 câu phần này →</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
