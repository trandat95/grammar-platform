import React from "react";

/**
 * Phase 19 (Milestone M19.3): SSR-Pure Rich Content Blocks for 53 Public SEO Pages (`/ngu-phap/[slug]`)
 * Zero client-side JS overhead — renders semantic HTML tables, mental models, and Vietnamese trap comparisons
 * directly for Google Search & AI Search (ChatGPT / Gemini) E-E-A-T authority.
 */
export default function SeoLessonRichBlocks({ enrichment }) {
  if (!enrichment) return null;

  const hasMental = Boolean(enrichment.mentalModelVi || enrichment.memoryHookVi);
  const hasMatrix = Boolean(enrichment.confusionMatrix?.rows?.length);
  const hasWorkplace = Boolean(enrichment.workplaceExamples?.length);
  const hasTraps = Boolean(enrichment.vietnameseTraps?.length);
  const hasExamQs = Boolean(enrichment.linkedToeicQuestions?.length);

  if (!hasMental && !hasMatrix && !hasWorkplace && !hasTraps && !hasExamQs) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginTop: "1.25rem" }}>
      {/* 1. Mental Model & Memory Hook */}
      {hasMental && (
        <section style={cardStyle}>
          <span style={pillStyle}>TƯ DUY CỐT LÕI &amp; MẸO NHỚ 5 GIÂY</span>
          {enrichment.mentalModelVi && (
            <p style={{ margin: "0.45rem 0 0.65rem", fontSize: "0.96rem", lineHeight: 1.65, color: "var(--ds-text-heading)", fontWeight: 600 }}>
              {enrichment.mentalModelVi}
            </p>
          )}
          {enrichment.memoryHookVi && (
            <div style={hookBoxStyle}>
              <strong>⚡ Quy tắc nhớ nhanh:</strong> {enrichment.memoryHookVi}
            </div>
          )}
        </section>
      )}

      {/* 2. Confusion Matrix */}
      {hasMatrix && (
        <section style={cardStyle}>
          <h2 style={h2Style}>⚖️ {enrichment.confusionMatrix.title || "Bảng So Sánh Cặp Cấu Trúc Dễ Nhầm"}</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
              <thead>
                <tr style={{ backgroundColor: "var(--ds-bg-elevated)" }}>
                  <th style={thStyle}>Tiêu chí</th>
                  <th style={{ ...thStyle, color: "var(--ds-accent)" }}>{enrichment.confusionMatrix.leftHeader}</th>
                  <th style={{ ...thStyle, color: "var(--ds-success)" }}>{enrichment.confusionMatrix.rightHeader}</th>
                </tr>
              </thead>
              <tbody>
                {enrichment.confusionMatrix.rows.map((row, i) => (
                  <tr key={i}>
                    <td style={{ ...tdStyle, fontWeight: 800, color: "var(--ds-text-heading)" }}>{row.criterion}</td>
                    <td style={tdStyle}>{row.left}</td>
                    <td style={tdStyle}>{row.right}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3. Workplace Bilingual Examples */}
      {hasWorkplace && (
        <section style={cardStyle}>
          <h2 style={h2Style}>💼 Ví Dụ Thực Tế Công Sở &amp; Email Thương Mại</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            {enrichment.workplaceExamples.map((ex, i) => (
              <div key={i} style={subBoxStyle}>
                <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>{ex.en}</div>
                <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>→ {ex.vi}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Vietnamese Classic Traps */}
      {hasTraps && (
        <section style={{ ...cardStyle, borderColor: "var(--ds-danger-border)" }}>
          <h2 style={{ ...h2Style, color: "var(--ds-danger)" }}>🚨 Bẫy Kinh Điển Người Việt Hay Sai</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            {enrichment.vietnameseTraps.map((tr, i) => (
              <div key={i} style={subBoxStyle}>
                <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--ds-danger)", textDecoration: "line-through" }}>
                  ✕ {tr.wrong}
                </div>
                <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "var(--ds-success)", marginTop: "0.2rem" }}>
                  ✓ {tr.right}
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", marginTop: "0.25rem", lineHeight: 1.55 }}>
                  {tr.whyVi}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Real Exam Questions Applying This Grammar Topic */}
      {hasExamQs && (
        <section style={cardStyle}>
          <span style={pillStyle}>THỰC CHIẾN ĐỀ THI THẬT (SENTENCE X-RAY)</span>
          <h2 style={{ ...h2Style, marginTop: "0.45rem" }}>
            🎯 Câu Hỏi Đề Thi Áp Dụng Chuyên Đề Này ({enrichment.linkedToeicQuestions.length} câu mẫu)
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {enrichment.linkedToeicQuestions.map((q, idx) => (
              <div key={q.id || idx} style={subBoxStyle}>
                <div style={{ fontSize: "0.94rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                  Câu {idx + 1}: {q.stem}
                </div>
                {q.options && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.4rem", marginTop: "0.55rem", fontSize: "0.86rem" }}>
                    {["A", "B", "C", "D"].map((optKey) => (
                      <div key={optKey} style={{ color: "var(--ds-text-secondary)" }}>
                        <strong>({optKey})</strong> {q.options[optKey]}
                      </div>
                    ))}
                  </div>
                )}
                <details style={{ marginTop: "0.6rem", fontSize: "0.85rem", color: "var(--ds-text-secondary)" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 800, color: "var(--ds-accent)" }}>
                    Xem đáp án &amp; dấu hiệu X-Ray
                  </summary>
                  <div style={{ marginTop: "0.45rem", lineHeight: 1.6 }}>
                    <div>
                      <strong>Đáp án đúng: ({q.correctAnswer})</strong>
                      {q.keyClue ? ` · Dấu hiệu chốt: "${q.keyClue}"` : ""}
                    </div>
                    {q.explanationVi && <div style={{ marginTop: "0.25rem" }}>{q.explanationVi}</div>}
                  </div>
                </details>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "16px",
  padding: "1.35rem 1.5rem",
  boxShadow: "var(--ds-shadow-sm)",
};
const pillStyle = {
  display: "inline-block",
  padding: "0.2rem 0.6rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.72rem",
  fontWeight: 800,
};
const hookBoxStyle = {
  padding: "0.65rem 0.9rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px dashed var(--ds-accent-border)",
  fontSize: "0.88rem",
  color: "var(--ds-accent)",
  lineHeight: 1.5,
};
const h2Style = { margin: "0 0 0.75rem", fontSize: "1.12rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const thStyle = { padding: "0.6rem 0.75rem", textAlign: "left", borderBottom: "1px solid var(--ds-border)", color: "var(--ds-text-muted)", fontWeight: 800 };
const tdStyle = { padding: "0.6rem 0.75rem", borderBottom: "1px solid var(--ds-border-subtle)", color: "var(--ds-text-secondary)", lineHeight: 1.55 };
const subBoxStyle = { padding: "0.75rem 0.95rem", borderRadius: "11px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" };
