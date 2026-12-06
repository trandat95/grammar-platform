import React, { useState, useEffect, useCallback } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";

/**
 * Phase 20 — Milestone M20.3: Anti-Rote Twin Drilling Modal
 * Forces conceptual mastery by testing the learner on 2 brand-new twin questions
 * sharing the exact same grammar rule as a previously missed item.
 */
export default function TwinDrillModal({
  isOpen = false,
  onClose,
  mistakeItem = null,
  isLight = false,
  onMastered,
  onAwardXp,
}) {
  const T = getThemeTokens(isLight);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const loadTwins = useCallback(async () => {
    if (!mistakeItem) return;
    setLoading(true);
    setErrorMsg("");
    setQuestions([]);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setCorrectCount(0);
    setFinished(false);

    try {
      const params = new URLSearchParams({ count: "2" });
      if (mistakeItem.topicId || mistakeItem.primary_grammar_topic_id) {
        params.set("topicId", String(mistakeItem.topicId || mistakeItem.primary_grammar_topic_id));
      }
      if (mistakeItem.id || mistakeItem.questionId) {
        params.set("excludeId", String(mistakeItem.id || mistakeItem.questionId));
      }
      if (mistakeItem.topic_name || mistakeItem.topicNameVi) {
        params.set("topicName", String(mistakeItem.topic_name || mistakeItem.topicNameVi));
      }

      const res = await fetch(`/api/toeic/practice/twin-drill?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data?.success || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error(data?.error || "Không tìm thấy câu hỏi song sinh phù hợp.");
      }
      setQuestions(data.questions);
    } catch (err) {
      setErrorMsg(err?.message || "Lỗi tải câu hỏi song sinh.");
    } finally {
      setLoading(false);
    }
  }, [mistakeItem]);

  useEffect(() => {
    if (isOpen && mistakeItem) {
      loadTwins();
    }
  }, [isOpen, mistakeItem, loadTwins]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && typeof onClose === "function") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeQ = questions[currentIdx] || null;
  const isAnswered = selectedOpt !== null;
  const isRight = isAnswered && activeQ && selectedOpt === activeQ.correctAnswer;
  const passedAll = finished && questions.length > 0 && correctCount === questions.length;

  const handleChoose = (optKey) => {
    if (isAnswered || !activeQ) return;
    setSelectedOpt(optKey);
    if (optKey === activeQ.correctAnswer) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
      const finalCorrect = correctCount;
      if (finalCorrect === questions.length && questions.length > 0) {
        if (typeof onMastered === "function") onMastered(mistakeItem);
        if (typeof onAwardXp === "function") onAwardXp(20);
      }
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedOpt(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Luyện câu song sinh chống học vẹt (Twin Drilling)"
      onClick={(e) => {
        if (e.target === e.currentTarget && typeof onClose === "function") onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1200,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "640px",
          maxHeight: "90vh",
          overflowY: "auto",
          backgroundColor: T.card,
          border: `1px solid ${T.border}`,
          borderRadius: "18px",
          padding: "1.35rem 1.4rem",
          boxShadow: T.shadowElevated,
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.72rem", fontWeight: 800, color: T.accent, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              <KitIcon name="target" size={14} />
              <span>Anti-Rote Twin Drilling · Chống Học Vẹt</span>
            </div>
            <h3 style={{ margin: "0.25rem 0 0", fontSize: "1.08rem", fontWeight: 900, color: T.textHeading }}>
              Phá bẫy bằng {questions.length || 2} câu song sinh cùng quy tắc
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="ds-focusable"
            style={{
              minWidth: "36px",
              minHeight: "36px",
              borderRadius: "10px",
              border: `1px solid ${T.border}`,
              backgroundColor: T.bgElevated,
              color: T.textSecondary,
              fontSize: "1rem",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div style={{ padding: "2rem 1rem", textAlign: "center", color: T.textMuted, fontSize: "0.88rem", fontWeight: 700 }}>
            Đang tìm câu hỏi song sinh mới 100% cùng chủ điểm ngữ pháp...
          </div>
        ) : errorMsg ? (
          <div style={{ padding: "1.1rem", borderRadius: "12px", backgroundColor: T.dangerBg, border: `1px solid ${T.dangerBorder}`, color: T.danger, fontSize: "0.86rem", fontWeight: 700 }}>
            {errorMsg}
            <div style={{ marginTop: "0.75rem" }}>
              <button
                type="button"
                onClick={loadTwins}
                className="ds-focusable"
                style={{
                  padding: "0.45rem 0.9rem",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.8rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Thử tải lại
              </button>
            </div>
          </div>
        ) : finished ? (
          <div
            style={{
              padding: "1.25rem",
              borderRadius: "14px",
              backgroundColor: passedAll ? T.successBg : T.warningBg,
              border: `1.5px solid ${passedAll ? T.successBorder : T.warningBorder}`,
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "1.05rem", fontWeight: 900, color: passedAll ? T.success : T.warning }}>
              {passedAll
                ? `Xuất sắc! Bạn đã vượt qua ${correctCount}/${questions.length} câu song sinh (+20 XP)`
                : `Đạt ${correctCount}/${questions.length} câu song sinh — Hãy thử thêm 1 lượt để phá bẫy hoàn toàn!`}
            </div>
            <p style={{ margin: 0, fontSize: "0.84rem", color: T.textSecondary, lineHeight: 1.55 }}>
              {passedAll
                ? "Bạn đã chứng minh hiểu bản chất quy tắc trên ngữ cảnh hoàn toàn mới (không học vẹt đáp án cũ)."
                : "Mỗi lượt thử mới sẽ bốc câu hoàn toàn khác cùng quy tắc ngữ pháp để rèn phản xạ thật."}
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "0.6rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
              {!passedAll && (
                <button
                  type="button"
                  onClick={loadTwins}
                  className="ds-focusable"
                  style={{
                    minHeight: "42px",
                    padding: "0.5rem 1.1rem",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Luyện cặp song sinh mới
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="ds-focusable"
                style={{
                  minHeight: "42px",
                  padding: "0.5rem 1.1rem",
                  borderRadius: "10px",
                  border: `1px solid ${T.border}`,
                  backgroundColor: T.card,
                  color: T.textHeading,
                  fontSize: "0.84rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Đóng
              </button>
            </div>
          </div>
        ) : activeQ ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "0.2rem 0.6rem",
                  borderRadius: "999px",
                  backgroundColor: T.accentBg,
                  border: `1px solid ${T.accentBorder}`,
                  color: T.accent,
                }}
              >
                Câu song sinh {currentIdx + 1}/{questions.length} · {activeQ.topicNameVi}
              </span>
              <span style={{ fontSize: "0.72rem", fontWeight: 700, color: T.textMuted }}>
                {activeQ.sourceBadge}
              </span>
            </div>

            <div
              style={{
                padding: "1rem 1.1rem",
                borderRadius: "12px",
                backgroundColor: T.bgElevated,
                border: `1px solid ${T.border}`,
                fontSize: "0.95rem",
                fontWeight: 700,
                color: T.textHeading,
                lineHeight: 1.6,
              }}
            >
              {activeQ.stem}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.55rem" }}>
              {["A", "B", "C", "D"].map((key) => {
                const isPicked = selectedOpt === key;
                const isCorrectOpt = key === activeQ.correctAnswer;
                let borderColor = T.border;
                let bg = T.card;
                let color = T.text;

                if (isAnswered) {
                  if (isCorrectOpt) {
                    borderColor = T.success;
                    bg = T.successBg;
                    color = T.success;
                  } else if (isPicked) {
                    borderColor = T.danger;
                    bg = T.dangerBg;
                    color = T.danger;
                  }
                }

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleChoose(key)}
                    className="ds-focusable"
                    style={{
                      minHeight: "46px",
                      padding: "0.6rem 0.85rem",
                      borderRadius: "10px",
                      border: `1.5px solid ${borderColor}`,
                      backgroundColor: bg,
                      color,
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      textAlign: "left",
                      cursor: isAnswered ? "default" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <span style={{ fontWeight: 900 }}>{key}.</span>
                    <span>{activeQ.options[key]}</span>
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "12px",
                  backgroundColor: isRight ? T.successBg : T.dangerBg,
                  border: `1px solid ${isRight ? T.successBorder : T.dangerBorder}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.45rem",
                }}
              >
                <div style={{ fontSize: "0.84rem", fontWeight: 900, color: isRight ? T.success : T.danger }}>
                  {isRight ? "Chính xác! Bạn đã nhận diện đúng quy tắc." : `Chưa chuẩn — Đáp án đúng là ${activeQ.correctAnswer}.`}
                </div>
                {activeQ.explanationVi && (
                  <div style={{ fontSize: "0.82rem", color: T.textSecondary, lineHeight: 1.55 }}>
                    {activeQ.explanationVi}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.25rem" }}>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="ds-focusable"
                    style={{
                      minHeight: "40px",
                      padding: "0.45rem 1.1rem",
                      borderRadius: "10px",
                      border: "none",
                      backgroundColor: isRight ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
                      color: "var(--ds-text-on-accent)",
                      fontSize: "0.84rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {currentIdx + 1 >= questions.length ? "Xem kết quả phá bẫy →" : "Câu song sinh tiếp theo →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
