import React, { useState, useEffect, useMemo } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";

/**
 * Phase 21 (Milestone M21.1): Sticky Right Sidebar Question Palette (CBT Exam Studio)
 * - Fixed/Sticky on Desktop (>= 1024px) alongside SplitPassageReader & Question Matrix
 * - Collapses to Thumb-Zone Bottom Bar + Slide-Up Drawer on Mobile (< 1024px)
 * - Groups questions cleanly by Part 5 (101-130), Part 6 (131-146), Part 7 (147-200)
 * - Supports instant jump, flagging/bookmarking, real-time pacing timer, and submit CTA
 */
export default function RightSidebarQuestionPalette({
  questions = [],
  answers = {},
  flaggedIds = [],
  activeQuestionId = null,
  isSubmitted = false,
  formattedTime = "75:00",
  isTimeLow = false,
  onJumpToQuestion,
  onToggleFlag,
  onSubmitExam,
  isLight = false,
}) {
  const T = getThemeTokens(isLight);
  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'unanswered' | 'flagged'
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const flaggedSet = useMemo(() => {
    if (flaggedIds instanceof Set) return flaggedIds;
    return new Set(Array.isArray(flaggedIds) ? flaggedIds : []);
  }, [flaggedIds]);

  const normalizedQuestions = useMemo(() => {
    return (questions || []).map((q, idx) => {
      const qNum = Number(q.question_number || q.questionNumber || idx + 101);
      let part = Number(q.part || 0);
      if (!part) {
        if (qNum <= 130) part = 5;
        else if (qNum <= 146) part = 6;
        else part = 7;
      }
      const userAns = answers[q.id] || answers[String(qNum)] || null;
      const correctAns = String(q.correct_answer || q.correctAnswer || "").trim().toUpperCase();
      const isAnswered = Boolean(userAns);
      const isCorrect = isSubmitted && isAnswered && String(userAns).toUpperCase() === correctAns;
      const isWrong = isSubmitted && isAnswered && String(userAns).toUpperCase() !== correctAns;
      const isFlagged = flaggedSet.has(q.id) || flaggedSet.has(qNum);

      return {
        ...q,
        qNum,
        part,
        userAns,
        isAnswered,
        isCorrect,
        isWrong,
        isFlagged,
      };
    });
  }, [questions, answers, flaggedSet, isSubmitted]);

  const stats = useMemo(() => {
    const total = normalizedQuestions.length;
    const answered = normalizedQuestions.filter((q) => q.isAnswered).length;
    const flagged = normalizedQuestions.filter((q) => q.isFlagged).length;
    const correct = normalizedQuestions.filter((q) => q.isCorrect).length;
    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { total, answered, flagged, correct, pct };
  }, [normalizedQuestions]);

  const filteredQuestions = useMemo(() => {
    if (filterStatus === "unanswered") return normalizedQuestions.filter((q) => !q.isAnswered);
    if (filterStatus === "flagged") return normalizedQuestions.filter((q) => q.isFlagged);
    return normalizedQuestions;
  }, [normalizedQuestions, filterStatus]);

  const partGroups = useMemo(() => {
    const groups = [
      { part: 5, label: "Part 5 · Hoàn thành câu", items: [] },
      { part: 6, label: "Part 6 · Hoàn thành đoạn văn", items: [] },
      { part: 7, label: "Part 7 · Đọc hiểu chuyên sâu", items: [] },
    ];
    for (const q of filteredQuestions) {
      const target = groups.find((g) => g.part === q.part) || groups[2];
      target.items.push(q);
    }
    return groups.filter((g) => g.items.length > 0);
  }, [filteredQuestions]);

  const activeQuestionObj = useMemo(
    () => normalizedQuestions.find((q) => q.id === activeQuestionId || q.qNum === activeQuestionId) || null,
    [normalizedQuestions, activeQuestionId]
  );

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileDrawerOpen]);

  const handleSelectQ = (q) => {
    if (typeof onJumpToQuestion === "function") {
      onJumpToQuestion(q);
    }
    setMobileDrawerOpen(false);
  };

  const renderPaletteBody = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
      {/* Mini Status Header: Timer + Progress */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
          padding: "0.7rem 0.85rem",
          borderRadius: "12px",
          backgroundColor: T.bgElevated,
          border: `1px solid ${isTimeLow && !isSubmitted ? T.dangerBorder : T.border}`,
        }}
      >
        <div>
          <div style={{ fontSize: "0.68rem", fontWeight: 800, color: T.textMuted, textTransform: "uppercase" }}>
            {isSubmitted ? "Kết quả bài làm" : "Tiến độ làm bài"}
          </div>
          <div style={{ fontSize: "1rem", fontWeight: 900, color: T.textHeading }}>
            {isSubmitted ? `${stats.correct}/${stats.total} đúng` : `${stats.answered}/${stats.total} câu`}
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: T.accent, marginLeft: "0.35rem" }}>
              ({stats.pct}%)
            </span>
          </div>
        </div>

        <div
          style={{
            padding: "0.35rem 0.65rem",
            borderRadius: "10px",
            backgroundColor: isTimeLow && !isSubmitted ? T.dangerBg : T.accentBg,
            border: `1px solid ${isTimeLow && !isSubmitted ? T.dangerBorder : T.accentBorder}`,
            color: isTimeLow && !isSubmitted ? T.danger : T.accent,
            fontWeight: 900,
            fontSize: "0.88rem",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ⏱ {formattedTime}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ width: "100%", height: "6px", borderRadius: "999px", backgroundColor: T.borderSubtle, overflow: "hidden" }}>
        <div
          style={{
            width: `${stats.pct}%`,
            height: "100%",
            backgroundColor: isSubmitted ? T.success : T.accent,
            borderRadius: "999px",
            transition: "width 0.25s ease",
          }}
        />
      </div>

      {/* Quick Filter Tabs + Flag Current Button */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
          {[
            { id: "all", label: `Tất cả (${stats.total})` },
            { id: "unanswered", label: `Chưa làm (${stats.total - stats.answered})` },
            { id: "flagged", label: `🚩 (${stats.flagged})` },
          ].map((tab) => {
            const active = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className="ds-focusable"
                style={{
                  padding: "0.28rem 0.55rem",
                  borderRadius: "999px",
                  border: `1px solid ${active ? T.accent : T.border}`,
                  backgroundColor: active ? T.accentBg : T.bgElevated,
                  color: active ? T.accent : T.textSecondary,
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeQuestionObj && typeof onToggleFlag === "function" && (
          <button
            type="button"
            onClick={() => onToggleFlag(activeQuestionObj.id)}
            className="ds-focusable"
            title="Đánh dấu xem lại câu đang làm"
            style={{
              padding: "0.28rem 0.55rem",
              borderRadius: "999px",
              border: `1px solid ${activeQuestionObj.isFlagged ? T.warningBorder : T.border}`,
              backgroundColor: activeQuestionObj.isFlagged ? T.warningBg : T.bgElevated,
              color: activeQuestionObj.isFlagged ? T.warning : T.textSecondary,
              fontSize: "0.7rem",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {activeQuestionObj.isFlagged ? "🚩 Đã gắn cờ" : "🏳️ Gắn cờ Q" + activeQuestionObj.qNum}
          </button>
        )}
      </div>

      {/* Part-Grouped Question Keycap Matrix */}
      <div
        className="gp-right-palette-scroll"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.85rem",
          maxHeight: "52vh",
          overflowY: "auto",
          paddingRight: "2px",
        }}
      >
        {partGroups.length === 0 ? (
          <div style={{ padding: "1.25rem 0.5rem", textAlign: "center", fontSize: "0.8rem", color: T.textMuted }}>
            Không có câu hỏi nào khớp bộ lọc hiện tại.
          </div>
        ) : (
          partGroups.map((grp) => (
            <div key={grp.part}>
              <div
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  color: T.textSecondary,
                  marginBottom: "0.45rem",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{grp.label}</span>
                <span style={{ color: T.textMuted }}>
                  {grp.items.filter((x) => x.isAnswered).length}/{grp.items.length}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                  gap: "0.35rem",
                }}
              >
                {grp.items.map((q) => {
                  const isActive = q.id === activeQuestionId || q.qNum === activeQuestionId;
                  let bg = T.bgElevated;
                  let border = T.border;
                  let color = T.textHeading;

                  if (isSubmitted) {
                    if (q.isCorrect) {
                      bg = T.successBg;
                      border = T.successBorder;
                      color = T.success;
                    } else if (q.isWrong) {
                      bg = T.dangerBg;
                      border = T.dangerBorder;
                      color = T.danger;
                    }
                  } else if (q.isAnswered) {
                    bg = T.accentBg;
                    border = T.accentBorder;
                    color = T.accent;
                  }

                  if (isActive) {
                    border = T.accent;
                  }

                  return (
                    <button
                      key={q.id || q.qNum}
                      type="button"
                      onClick={() => handleSelectQ(q)}
                      className="gp-keycap-btn ds-focusable"
                      style={{
                        position: "relative",
                        height: "36px",
                        borderRadius: "9px",
                        border: `${isActive ? "2px" : "1px"} solid ${border}`,
                        backgroundColor: bg,
                        color,
                        fontSize: "0.76rem",
                        fontWeight: isActive || q.isAnswered ? 900 : 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: isActive ? `0 0 0 2px ${T.accentBg}` : "none",
                      }}
                    >
                      <span>{q.qNum}</span>
                      {q.isFlagged && (
                        <span
                          style={{
                            position: "absolute",
                            top: "2px",
                            right: "3px",
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            backgroundColor: T.warning,
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Compact Color Legend */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.4rem",
          paddingTop: "0.5rem",
          borderTop: `1px solid ${T.borderSubtle}`,
          fontSize: "0.68rem",
          fontWeight: 700,
          color: T.textMuted,
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
          <span style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: T.accentBg, border: `1px solid ${T.accentBorder}` }} />
          Đã làm
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
          <span style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: T.bgElevated, border: `1px solid ${T.border}` }} />
          Chưa làm
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: T.warning }} />
          Xem lại
        </span>
      </div>

      {/* Footer Submit CTA */}
      {!isSubmitted && typeof onSubmitExam === "function" && (
        <button
          type="button"
          onClick={onSubmitExam}
          className="ds-focusable"
          style={{
            width: "100%",
            minHeight: "44px",
            borderRadius: "12px",
            border: "none",
            backgroundColor: T.accent,
            color: T.btnPrimaryText || "#ffffff",
            fontSize: "0.86rem",
            fontWeight: 900,
            cursor: "pointer",
            boxShadow: T.shadowSm,
          }}
        >
          Nộp Bài & Xem X-Ray ({stats.answered}/{stats.total})
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className="gp-toeic-right-sidebar"
        aria-label="Bảng theo dõi câu hỏi toàn đề"
        style={{
          position: "sticky",
          top: "76px",
          alignSelf: "start",
          backgroundColor: T.card,
          border: `1px solid ${T.border}`,
          borderRadius: "18px",
          padding: "1rem",
          boxShadow: T.shadowSm,
        }}
      >
        {renderPaletteBody()}
      </aside>

      {/* Mobile Thumb-Zone Bottom Bar */}
      <div
        className="gp-toeic-mobile-thumb-bar"
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 210,
          backgroundColor: T.card,
          borderTop: `1px solid ${T.border}`,
          padding: "0.55rem 0.85rem calc(0.55rem + env(safe-area-inset-bottom, 0px))",
          display: "none",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.6rem",
          boxShadow: T.shadowMd,
        }}
      >
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="ds-focusable"
          style={{
            minHeight: "42px",
            padding: "0 0.85rem",
            borderRadius: "11px",
            border: `1px solid ${T.border}`,
            backgroundColor: T.bgElevated,
            color: T.textHeading,
            fontSize: "0.8rem",
            fontWeight: 800,
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            cursor: "pointer",
          }}
        >
          <span>📋 Bảng câu ({stats.answered}/{stats.total}) ▴</span>
        </button>

        <span
          style={{
            fontSize: "0.82rem",
            fontWeight: 900,
            color: isTimeLow && !isSubmitted ? T.danger : T.accent,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ⏱ {formattedTime}
        </span>

        {!isSubmitted && typeof onSubmitExam === "function" && (
          <button
            type="button"
            onClick={onSubmitExam}
            className="ds-focusable"
            style={{
              minHeight: "42px",
              padding: "0 0.95rem",
              borderRadius: "11px",
              border: "none",
              backgroundColor: T.accent,
              color: "#ffffff",
              fontSize: "0.8rem",
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            Nộp bài
          </button>
        )}
      </div>

      {/* Mobile Slide-Up Question Matrix Drawer */}
      {mobileDrawerOpen && (
        <div
          onClick={() => setMobileDrawerOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1200,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: T.card,
              borderTopLeftRadius: "20px",
              borderTopRightRadius: "20px",
              borderTop: `1px solid ${T.border}`,
              padding: "1rem 1rem calc(1.25rem + env(safe-area-inset-bottom, 0px))",
              maxHeight: "82vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.92rem", fontWeight: 900, color: T.textHeading }}>
                Bảng Theo Dõi Toàn Đề ({stats.answered}/{stats.total})
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "50%",
                  border: `1px solid ${T.border}`,
                  backgroundColor: T.bgElevated,
                  color: T.textHeading,
                  fontWeight: 900,
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
            {renderPaletteBody()}
          </div>
        </div>
      )}
    </>
  );
}
