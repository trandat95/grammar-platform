import React, { useState, useEffect, useMemo } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";

const TOEIC_WEAK_GAPS_KEY = "gp_toeic_weak_gaps_v1";

function ProgressRing({ pct = 0, size = 36, stroke = 3.5, color = "#10b981", trackColor = "rgba(148,163,184,0.22)" }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));
  const offset = circ - (clamped / 100) * circ;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0, transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.35s ease" }}
      />
    </svg>
  );
}

/**
 * Phase 18 (Milestone M18.3): 12-Chapter Mastery Map with Live TOEIC Weak-Gap Beacon
 * - Displays SVG Progress Rings per chapter (completed / total lessons)
 * - Reads `gp_toeic_weak_gaps_v1` (Phase 13) to surface pulsing "⚠️ Cần vá" badges on chapters & lessons
 * - Filter tabs: Tất cả | ⚠️ Cần vá TOEIC | Chưa xong
 */
export default function StudyChapterMap({
  chapters = [],
  selectedChapterId = null,
  selectedLessonId = null,
  completedLessons = [],
  onSelectChapter,
  onSelectLesson,
  isLight = false,
}) {
  const T = getThemeTokens(isLight);
  const [filterMode, setFilterMode] = useState("all"); // 'all' | 'gaps' | 'incomplete'
  const [expandedId, setExpandedId] = useState(selectedChapterId || chapters?.[0]?.id || null);
  const [toeicGaps, setToeicGaps] = useState([]);

  useEffect(() => {
    if (selectedChapterId) setExpandedId(selectedChapterId);
  }, [selectedChapterId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = JSON.parse(window.localStorage.getItem(TOEIC_WEAK_GAPS_KEY) || "[]");
      if (Array.isArray(raw)) setToeicGaps(raw);
    } catch {}
  }, []);

  const completedSet = useMemo(() => {
    if (completedLessons instanceof Set) return completedLessons;
    return new Set(Array.isArray(completedLessons) ? completedLessons : []);
  }, [completedLessons]);

  // Index TOEIC weak gaps by chapterNumber and lessonCode
  const gapIndex = useMemo(() => {
    const byChapter = new Map();
    const byLessonCode = new Map();
    for (const g of toeicGaps) {
      const chNum = Number(g.chapterNumber || 0);
      const miss = Number(g.missCount || 1);
      if (chNum > 0) {
        byChapter.set(chNum, (byChapter.get(chNum) || 0) + miss);
      }
      if (g.lessonCode) {
        byLessonCode.set(String(g.lessonCode).toUpperCase(), {
          missCount: miss,
          grammarTitleVi: g.grammarTitleVi || "",
          quickRuleVi: g.quickRuleVi || "",
        });
      }
    }
    return { byChapter, byLessonCode };
  }, [toeicGaps]);

  const enrichedChapters = useMemo(() => {
    return (chapters || []).map((ch, idx) => {
      const lessons = Array.isArray(ch.lessons) ? ch.lessons : [];
      const doneCount = lessons.filter((l) => completedSet.has(l.id) || completedSet.has(l.code)).length;
      const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;
      const chNum = Number(ch.number || idx + 1);
      const gapMisses = gapIndex.byChapter.get(chNum) || 0;
      return {
        ...ch,
        chNum,
        lessons,
        doneCount,
        totalCount: lessons.length,
        pct,
        gapMisses,
      };
    });
  }, [chapters, completedSet, gapIndex]);

  const totalGapChapters = enrichedChapters.filter((c) => c.gapMisses > 0).length;
  const totalDoneLessons = enrichedChapters.reduce((s, c) => s + c.doneCount, 0);
  const totalLessons = enrichedChapters.reduce((s, c) => s + c.totalCount, 0);

  const visibleChapters = useMemo(() => {
    if (filterMode === "gaps") return enrichedChapters.filter((c) => c.gapMisses > 0);
    if (filterMode === "incomplete") return enrichedChapters.filter((c) => c.pct < 100);
    return enrichedChapters;
  }, [enrichedChapters, filterMode]);

  return (
    <div
      className="ge-study-chapter-sidebar"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.7rem",
        backgroundColor: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: "14px",
        padding: "0.8rem",
        boxShadow: T.shadowSm,
      }}
    >
      {/* Header Summary */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.45rem", flexWrap: "wrap" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "0.68rem", fontWeight: 800, color: T.accent, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Bản Đồ Chinh Phục
          </div>
          <div style={{ fontSize: "0.9rem", fontWeight: 900, color: T.textHeading, lineHeight: 1.3 }}>
            {totalDoneLessons}/{totalLessons} bài hoàn thành
          </div>
        </div>
        {totalGapChapters > 0 && (
          <span
            className="gp-gap-beacon"
            style={{
              fontSize: "0.68rem",
              fontWeight: 800,
              padding: "0.2rem 0.5rem",
              borderRadius: "999px",
              backgroundColor: T.dangerBg,
              color: T.danger,
              border: `1px solid ${T.dangerBorder}`,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            ⚠️ {totalGapChapters} chương cần vá
          </span>
        )}
      </div>

      {/* Quick Filter Pills */}
      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
        {[
          { id: "all", label: `Tất cả (${enrichedChapters.length})` },
          ...(totalGapChapters > 0 ? [{ id: "gaps", label: `⚠️ Cần vá (${totalGapChapters})` }] : []),
          { id: "incomplete", label: "Chưa xong" },
        ].map((tab) => {
          const active = filterMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className="ds-focusable"
              style={{
                minHeight: "36px",
                padding: "0.35rem 0.7rem",
                borderRadius: "999px",
                border: `1px solid ${active ? T.accent : T.border}`,
                backgroundColor: active ? T.accentBg : T.bgElevated,
                color: active ? T.accent : T.textSecondary,
                fontSize: "0.72rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 12-Chapter Accordion Map — scrolls naturally with parent sidebar/drawer without squashing items */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {visibleChapters.length === 0 ? (
          <div style={{ padding: "1rem", textAlign: "center", fontSize: "0.82rem", color: T.textMuted }}>
            {filterMode === "gaps"
              ? "Tuyệt vời! Chưa ghi nhận lỗ hổng nào từ đề thi TOEIC."
              : "Bạn đã hoàn thành toàn bộ các chương!"}
          </div>
        ) : (
          visibleChapters.map((ch) => {
            const isSelectedCh = ch.id === selectedChapterId;
            const isExpanded = ch.id === expandedId;
            const ringColor = ch.pct === 100 ? T.success : ch.gapMisses > 0 ? T.warning : T.accent;

            return (
              <div
                key={ch.id}
                style={{
                  flexShrink: 0,
                  borderRadius: "12px",
                  border: `1.5px solid ${isSelectedCh ? T.accent : ch.gapMisses > 0 ? T.warningBorder : T.border}`,
                  backgroundColor: isSelectedCh ? T.accentBg : T.bgElevated,
                  overflow: "hidden",
                  transition: "border-color 0.16s ease",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setExpandedId((prev) => (prev === ch.id ? null : ch.id));
                    if (typeof onSelectChapter === "function" && ch.id !== selectedChapterId) {
                      onSelectChapter(ch.id);
                    }
                  }}
                  className="ds-focusable"
                  style={{
                    width: "100%",
                    minHeight: "56px",
                    padding: "0.6rem 0.7rem",
                    border: "none",
                    background: "transparent",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ position: "relative", width: 34, height: 34, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <ProgressRing pct={ch.pct} size={34} stroke={3.2} color={ringColor} />
                    <span style={{ position: "absolute", fontSize: "0.68rem", fontWeight: 900, color: T.textHeading }}>
                      {ch.chNum}
                    </span>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 800,
                        color: T.textHeading,
                        lineHeight: 1.3,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {ch.title_vi || ch.titleVi || ch.title || `Chương ${ch.chNum}`}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginTop: "0.18rem", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "0.7rem", fontWeight: 700, color: ch.pct === 100 ? T.success : T.textMuted }}>
                        {ch.doneCount}/{ch.totalCount} bài
                      </span>
                      {ch.gapMisses > 0 && (
                        <span
                          className="gp-gap-beacon"
                          style={{
                            fontSize: "0.64rem",
                            fontWeight: 800,
                            padding: "0.08rem 0.4rem",
                            borderRadius: "999px",
                            backgroundColor: T.dangerBg,
                            color: T.danger,
                            whiteSpace: "nowrap",
                          }}
                        >
                          ⚠️ Sai {ch.gapMisses} câu TOEIC
                        </span>
                      )}
                    </div>
                  </div>

                  <span style={{ fontSize: "0.72rem", color: T.textMuted, fontWeight: 800, flexShrink: 0 }}>
                    {isExpanded ? "▾" : "▸"}
                  </span>
                </button>

                {isExpanded && ch.lessons.length > 0 && (
                  <div
                    style={{
                      padding: "0.4rem 0.5rem 0.55rem",
                      borderTop: `1px solid ${T.borderSubtle}`,
                      backgroundColor: T.card,
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.28rem",
                    }}
                  >
                    {ch.lessons.map((ls) => {
                      const isDone = completedSet.has(ls.id) || completedSet.has(ls.code);
                      const isCur = ls.id === selectedLessonId;
                      const lsGap = ls.code ? gapIndex.byLessonCode.get(String(ls.code).toUpperCase()) : null;

                      return (
                        <button
                          key={ls.id}
                          type="button"
                          data-lesson-item="true"
                          onClick={() => {
                            if (typeof onSelectChapter === "function" && ch.id !== selectedChapterId) {
                              onSelectChapter(ch.id);
                            }
                            if (typeof onSelectLesson === "function") {
                              onSelectLesson(ls.id, { hasToeicGap: Boolean(lsGap) });
                            }
                          }}
                          className="ds-focusable ge-drawer-lesson-btn"
                          style={{
                            width: "100%",
                            flexShrink: 0,
                            padding: "0.45rem 0.55rem",
                            borderRadius: "9px",
                            border: `1px solid ${isCur ? T.accent : lsGap ? T.dangerBorder : "transparent"}`,
                            backgroundColor: isCur ? T.accentBg : lsGap ? T.dangerBg : "transparent",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.4rem",
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", minWidth: 0, flex: 1 }}>
                            <span style={{ fontSize: "0.76rem", flexShrink: 0, color: isDone ? T.success : T.textMuted }}>
                              {isDone ? "✓" : lsGap ? "🎯" : "○"}
                            </span>
                            <span
                              style={{
                                fontSize: "0.77rem",
                                fontWeight: isCur || lsGap ? 800 : 600,
                                color: isCur ? T.accent : T.textHeading,
                                lineHeight: 1.35,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {ls.title_vi || ls.titleVi || ls.title || ls.code}
                            </span>
                          </div>

                          {lsGap && (
                            <span
                              style={{
                                fontSize: "0.64rem",
                                fontWeight: 900,
                                color: T.danger,
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                              }}
                            >
                              Vá ngay ({lsGap.missCount})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
