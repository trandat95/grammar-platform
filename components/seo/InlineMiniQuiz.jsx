import { useState } from "react";

/**
 * Milestone 5.2: Interactive 3-Question Mini-Quiz Embedded on SEO Pages
 * - Zero login required, instant client-side grading & 3-part pedagogy reveal
 * - Increases Dwell Time & reduces Bounce Rate on Google Organic landing pages
 * - 100% Design System CSS tokens (zero hardcoded HEX)
 */

function normalizeAnswer(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, "")
    .replace(/\s+/g, " ");
}

export default function InlineMiniQuiz({ questions = [], lessonTitle = "" }) {
  const [inputs, setInputs] = useState({});
  const [checked, setChecked] = useState({});

  if (!Array.isArray(questions) || questions.length === 0) return null;

  const handleCheck = (qId) => {
    setChecked((prev) => ({ ...prev, [qId]: true }));
  };

  return (
    <section
      aria-label="Bài tập thực hành nhanh"
      style={{
        backgroundColor: "var(--ds-card)",
        border: "1px solid var(--ds-card-border)",
        borderRadius: "var(--ds-radius-xl, 16px)",
        padding: "1.75rem",
        boxShadow: "var(--ds-shadow-sm)",
      }}
    >
      <div style={{ marginBottom: "1.25rem" }}>
        <span
          style={{
            display: "inline-block",
            padding: "0.2rem 0.65rem",
            borderRadius: "9999px",
            backgroundColor: "var(--ds-accent-bg)",
            border: "1px solid var(--ds-accent-border)",
            color: "var(--ds-accent)",
            fontSize: "0.75rem",
            fontWeight: 700,
            marginBottom: "0.5rem",
          }}
        >
          THỬ SỨC NGAY · CHƯA CẦN TÀI KHOẢN
        </span>
        <h2 style={{ margin: "0 0 0.35rem", fontSize: "1.25rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
          3 Câu thực hành nhanh: {lessonTitle}
        </h2>
        <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ds-text-secondary)" }}>
          Gõ đáp án của bạn và bấm <strong>Kiểm tra</strong> để xem giải thích dấu hiệu nhận biết ngay tại chỗ.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {questions.map((q, idx) => {
          const userVal = inputs[q.id] || "";
          const isChecked = Boolean(checked[q.id]);
          const normUser = normalizeAnswer(userVal);
          const isCorrect =
            isChecked &&
            normUser.length > 0 &&
            (q.answers || []).some((ans) => normalizeAnswer(ans) === normUser);

          return (
            <div
              key={q.id || idx}
              style={{
                backgroundColor: "var(--ds-bg-elevated)",
                border: "1px solid var(--ds-border)",
                borderRadius: "var(--ds-radius-lg, 12px)",
                padding: "1.15rem",
              }}
            >
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ds-accent)", marginBottom: "0.35rem" }}>
                Câu {idx + 1} · {q.instruction}
              </div>
              <p style={{ margin: "0 0 0.85rem", fontSize: "1rem", fontWeight: 600, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                {q.stem}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                <input
                  type="text"
                  value={userVal}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInputs((prev) => ({ ...prev, [q.id]: val }));
                    if (isChecked) setChecked((prev) => ({ ...prev, [q.id]: false }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCheck(q.id);
                  }}
                  placeholder="Nhập đáp án của bạn..."
                  aria-label={`Đáp án cho câu ${idx + 1}`}
                  className="ds-focusable"
                  style={{
                    flex: "1 1 220px",
                    minHeight: "44px",
                    padding: "0.5rem 0.85rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    border: "1px solid var(--ds-border)",
                    backgroundColor: "var(--ds-card)",
                    color: "var(--ds-text)",
                    fontSize: "0.95rem",
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleCheck(q.id)}
                  className="ds-focusable"
                  style={{
                    minHeight: "44px",
                    padding: "0.5rem 1.1rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    cursor: "pointer",
                  }}
                >
                  {isChecked ? "Kiểm tra lại" : "Kiểm tra / Xem đáp án"}
                </button>
              </div>

              {isChecked && (
                <div
                  style={{
                    marginTop: "0.85rem",
                    padding: "0.85rem 1rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    backgroundColor: "var(--ds-card)",
                    borderLeft: "4px solid var(--ds-accent)",
                    fontSize: "0.88rem",
                    lineHeight: 1.6,
                  }}
                >
                  <div style={{ fontWeight: 700, color: "var(--ds-text-heading)", marginBottom: "0.35rem" }}>
                    {isCorrect ? "Chính xác!" : "Đáp án chuẩn:"}{" "}
                    <span style={{ color: "var(--ds-accent)" }}>{(q.answers || []).join(" / ")}</span>
                  </div>
                  {q.pedagogy?.signal && (
                    <div style={{ color: "var(--ds-text-secondary)" }}>
                      <strong>Dấu hiệu:</strong> {q.pedagogy.signal}
                    </div>
                  )}
                  {q.pedagogy?.rule && (
                    <div style={{ color: "var(--ds-text-secondary)" }}>
                      <strong>Quy tắc:</strong> {q.pedagogy.rule}
                    </div>
                  )}
                  {q.pedagogy?.translation && (
                    <div style={{ color: "var(--ds-text-secondary)" }}>
                      <strong>Dịch nghĩa:</strong> {q.pedagogy.translation}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
