import React, { useState, useEffect } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { getLessonEnrichment } from "../../lib/learning/lesson-enrichment-loader";
import { questSfx } from "../../lib/audio/quest-sfx";

function speakSample(text) {
  if (typeof window === "undefined" || !window.speechSynthesis || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
  } catch {}
}

/**
 * Phase 19 (M19.1): 5-Layer Rich Learning Content Panel
 * Renders inside StudyReferenceHandbook & public SEO pages:
 *   1. Tư duy cốt lõi & Mẹo nhớ 5 giây (Mental Model + Memory Hook)
 *   2. Bảng So Sánh Cặp Dễ Nhầm (Confusion Matrix)
 *   3. Ví dụ Công sở Song ngữ có phát âm (Workplace Examples)
 *   4. Bẫy Kinh Điển Người Việt (Vietnamese Traps)
 *   5. 3 Câu Thực Chiến New TOEIC 2027 tương tác chấm ngay
 */
export default function LessonEnrichmentPanel({ lesson, isLight = false }) {
  const T = getThemeTokens(isLight);
  const rich = getLessonEnrichment(lesson);
  const [pickedAnswers, setPickedAnswers] = useState({});

  useEffect(() => {
    setPickedAnswers({});
  }, [lesson?.code, lesson?.id]);

  if (!rich) return null;

  const hasRichTheory = Boolean(
    rich.mentalModelVi ||
      rich.confusionMatrix ||
      (rich.workplaceExamples && rich.workplaceExamples.length > 0) ||
      (rich.vietnameseTraps && rich.vietnameseTraps.length > 0)
  );
  const toeicQs = Array.isArray(rich.linkedToeicQuestions) ? rich.linkedToeicQuestions : [];

  if (!hasRichTheory && toeicQs.length === 0) return null;

  const handlePickToeic = (qid, optKey, correctKey) => {
    if (pickedAnswers[qid]) return;
    setPickedAnswers((prev) => ({ ...prev, [qid]: optKey }));
    if (optKey === correctKey) questSfx.playCorrect(1);
    else questSfx.playWrong();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* LAYER 1: MENTAL MODEL & 5-SECOND MEMORY HOOK */}
      {(rich.mentalModelVi || rich.memoryHookVi) && (
        <div
          style={{
            padding: "1.05rem 1.2rem",
            borderRadius: "16px",
            background: isLight
              ? "linear-gradient(135deg, rgba(37, 99, 235, 0.06) 0%, rgba(16, 185, 129, 0.07) 100%)"
              : "linear-gradient(135deg, rgba(59, 130, 246, 0.14) 0%, rgba(16, 185, 129, 0.12) 100%)",
            border: `1.5px solid ${T.accentBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.55rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.74rem", fontWeight: 900, color: T.accent, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            <KitIcon name="bulb" size={14} />
            <span>Tư Duy Cốt Lõi &amp; Mẹo Nhớ 5 Giây</span>
          </div>
          {rich.mentalModelVi && (
            <p style={{ margin: 0, fontSize: "0.92rem", color: T.textHeading, lineHeight: 1.6, fontWeight: 600 }}>
              {rich.mentalModelVi}
            </p>
          )}
          {rich.memoryHookVi && (
            <div
              style={{
                padding: "0.55rem 0.8rem",
                borderRadius: "10px",
                backgroundColor: T.card,
                border: `1px dashed ${T.accentBorder}`,
                fontSize: "0.84rem",
                fontWeight: 800,
                color: T.accent,
              }}
            >
              ⚡ {rich.memoryHookVi}
            </div>
          )}
        </div>
      )}

      {/* LAYER 2: CONFUSION MATRIX */}
      {rich.confusionMatrix && Array.isArray(rich.confusionMatrix.rows) && (
        <div
          style={{
            padding: "1rem 1.1rem",
            borderRadius: "14px",
            backgroundColor: T.card,
            border: `1px solid ${T.border}`,
          }}
        >
          <div style={{ fontSize: "0.92rem", fontWeight: 800, color: T.textHeading, marginBottom: "0.65rem" }}>
            ⚖️ {rich.confusionMatrix.title || "Bảng So Sánh Cặp Dễ Nhầm"}
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
              <thead>
                <tr style={{ backgroundColor: T.bgElevated }}>
                  <th style={{ padding: "0.55rem 0.7rem", textAlign: "left", borderBottom: `1px solid ${T.border}`, color: T.textMuted, width: "20%" }}>
                    Tiêu chí
                  </th>
                  <th style={{ padding: "0.55rem 0.7rem", textAlign: "left", borderBottom: `1px solid ${T.border}`, color: T.accent }}>
                    {rich.confusionMatrix.leftHeader}
                  </th>
                  <th style={{ padding: "0.55rem 0.7rem", textAlign: "left", borderBottom: `1px solid ${T.border}`, color: T.success }}>
                    {rich.confusionMatrix.rightHeader}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rich.confusionMatrix.rows.map((row, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: "0.55rem 0.7rem", borderBottom: `1px solid ${T.borderSubtle}`, fontWeight: 800, color: T.textHeading }}>
                      {row.criterion}
                    </td>
                    <td style={{ padding: "0.55rem 0.7rem", borderBottom: `1px solid ${T.borderSubtle}`, color: T.textSecondary, lineHeight: 1.5 }}>
                      {row.left}
                    </td>
                    <td style={{ padding: "0.55rem 0.7rem", borderBottom: `1px solid ${T.borderSubtle}`, color: T.textSecondary, lineHeight: 1.5 }}>
                      {row.right}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* LAYER 3: WORKPLACE BILINGUAL EXAMPLES */}
      {Array.isArray(rich.workplaceExamples) && rich.workplaceExamples.length > 0 && (
        <div
          style={{
            padding: "1rem 1.1rem",
            borderRadius: "14px",
            backgroundColor: T.card,
            border: `1px solid ${T.border}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.6rem",
          }}
        >
          <div style={{ fontSize: "0.92rem", fontWeight: 800, color: T.textHeading }}>
            💼 Ví Dụ Thực Tế Công Sở &amp; Email Thương Mại
          </div>
          {rich.workplaceExamples.map((ex, i) => (
            <div
              key={i}
              style={{
                padding: "0.7rem 0.85rem",
                borderRadius: "11px",
                backgroundColor: T.bgElevated,
                border: `1px solid ${T.borderSubtle}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "0.65rem",
              }}
            >
              <div>
                <div style={{ fontSize: "0.88rem", fontWeight: 700, color: T.textHeading, lineHeight: 1.5 }}>
                  {ex.en}
                </div>
                <div style={{ fontSize: "0.8rem", color: T.textSecondary, marginTop: "0.2rem" }}>
                  → {ex.vi}
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakSample(ex.en)}
                title="Nghe phát âm chuẩn Mỹ"
                className="ds-focusable"
                style={{
                  padding: "0.3rem 0.55rem",
                  borderRadius: "8px",
                  border: `1px solid ${T.accentBorder}`,
                  backgroundColor: T.accentBg,
                  color: T.accent,
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                🔊 Nghe
              </button>
            </div>
          ))}
        </div>
      )}

      {/* LAYER 4: VIETNAMESE CLASSIC TRAPS */}
      {Array.isArray(rich.vietnameseTraps) && rich.vietnameseTraps.length > 0 && (
        <div
          style={{
            padding: "1rem 1.1rem",
            borderRadius: "14px",
            backgroundColor: T.card,
            border: `1px solid ${T.dangerBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.65rem",
          }}
        >
          <div style={{ fontSize: "0.92rem", fontWeight: 800, color: T.danger }}>
            🚨 Bẫy Kinh Điển Người Việt Hay Sai
          </div>
          {rich.vietnameseTraps.map((tr, i) => (
            <div
              key={i}
              style={{
                padding: "0.75rem 0.9rem",
                borderRadius: "11px",
                backgroundColor: T.bgElevated,
                border: `1px solid ${T.border}`,
                display: "flex",
                flexDirection: "column",
                gap: "0.3rem",
              }}
            >
              <div style={{ fontSize: "0.84rem", fontWeight: 700, color: T.danger, textDecoration: "line-through" }}>
                ✕ {tr.wrong}
              </div>
              <div style={{ fontSize: "0.86rem", fontWeight: 800, color: T.success }}>
                ✓ {tr.right}
              </div>
              <div style={{ fontSize: "0.8rem", color: T.textSecondary, lineHeight: 1.5 }}>
                {tr.whyVi}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LAYER 5: 3 REAL-WORLD NEW TOEIC 2027 MINI-QUESTIONS */}
      {toeicQs.length > 0 && (
        <div
          style={{
            padding: "1.05rem 1.15rem",
            borderRadius: "16px",
            backgroundColor: T.card,
            border: `1.5px solid ${T.accentBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.8rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ fontSize: "0.95rem", fontWeight: 900, color: T.textHeading }}>
              🎯 Thực Chiến Ngay: {toeicQs.length} Câu Chuẩn New TOEIC 2027
            </div>
            <span
              style={{
                fontSize: "0.7rem",
                fontWeight: 800,
                padding: "0.18rem 0.55rem",
                borderRadius: "999px",
                backgroundColor: T.accentBg,
                color: T.accent,
              }}
            >
              Chạm chọn đáp án để chấm ngay
            </span>
          </div>

          {toeicQs.map((q, idx) => {
            const picked = pickedAnswers[q.id];
            const isCorrect = picked && picked === q.correctAnswer;
            return (
              <div
                key={q.id}
                style={{
                  padding: "0.85rem 0.95rem",
                  borderRadius: "12px",
                  backgroundColor: T.bgElevated,
                  border: `1px solid ${picked ? (isCorrect ? T.successBorder : T.dangerBorder) : T.border}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, color: T.accent }}>
                    Câu {idx + 1} · {q.sourceBadge || "New TOEIC 2027"}
                  </span>
                </div>
                <div style={{ fontSize: "0.9rem", fontWeight: 700, color: T.textHeading, lineHeight: 1.55 }}>
                  {q.stem}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))", gap: "0.45rem" }}>
                  {["A", "B", "C", "D"].map((k) => {
                    const showRight = picked && k === q.correctAnswer;
                    const showWrong = picked === k && k !== q.correctAnswer;
                    return (
                      <button
                        key={k}
                        type="button"
                        disabled={Boolean(picked)}
                        onClick={() => handlePickToeic(q.id, k, q.correctAnswer)}
                        className="ds-focusable gp-study-keycap"
                        style={{
                          padding: "0.45rem 0.7rem",
                          borderRadius: "9px",
                          border: `1.5px solid ${showRight ? T.success : showWrong ? T.danger : T.border}`,
                          backgroundColor: showRight ? T.successBg : showWrong ? T.dangerBg : T.card,
                          color: showRight ? T.success : showWrong ? T.danger : T.textHeading,
                          fontSize: "0.83rem",
                          fontWeight: 700,
                          textAlign: "left",
                          cursor: picked ? "default" : "pointer",
                        }}
                      >
                        <strong>({k})</strong> {q.options?.[k]}
                      </button>
                    );
                  })}
                </div>
                {picked && (
                  <div style={{ fontSize: "0.81rem", color: T.textSecondary, lineHeight: 1.5, paddingTop: "0.25rem", borderTop: `1px dashed ${T.borderSubtle}` }}>
                    <strong style={{ color: isCorrect ? T.success : T.danger }}>
                      {isCorrect ? "✓ Chính xác!" : `✕ Đáp án đúng là (${q.correctAnswer}).`}
                    </strong>{" "}
                    {q.explanationVi || q.keyClue}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
