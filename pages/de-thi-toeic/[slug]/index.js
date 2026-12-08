import { useState } from "react";
import { toPublicSeriesSlug } from "../../../lib/toeic/series-slugs";
import Link from "next/link";
import PublicSeoLayout from "../../../components/layout/PublicSeoLayout";
import SeoHead from "../../../components/seo/SeoHead";
import AiContentBadge from "../../../components/ui-2026/AiContentBadge";
import { getAllMockExamSlugs, getMockExamBySlug } from "../../../lib/seo/exam-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
} from "../../../lib/seo/constants";

export async function getStaticPaths() {
  const slugs = getAllMockExamSlugs();
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const data = getMockExamBySlug(params.slug);
  if (!data) return { notFound: true };
  return { props: data };
}

export default function MockExamSeoPage({ exam, sampleQuestions = [], prevExam, nextExam, siblingExams }) {
  const [selected, setSelected] = useState({});

  const pagePath = `/de-thi-toeic/${exam.slug}`;
  const breadcrumbs = [
    { name: "20 Đề Mô phỏng TOEIC", path: "/de-thi-toeic" },
    { name: exam.shortTitle, path: pagePath },
  ];

  const faqs = [
    {
      question: `${exam.shortTitle} gồm bao nhiêu câu hỏi và làm trong bao lâu?`,
      answer: `Đề gồm trọn bộ ${exam.totalQuestions} câu (${exam.listeningQuestions} câu Nghe trong 45 phút và ${exam.readingQuestions} câu Đọc trong 75 phút), tổng thời gian ${exam.durationMinutes} phút theo cấu trúc Format Mới 2026.`,
    },
    {
      question: "Sau khi nộp bài trên GrammarPro tôi nhận được phân tích gì?",
      answer:
        "Hệ thống chấm điểm tự động ngay lập tức, phân tích chi tiết từng câu bằng Sentence X-Ray, chỉ ra Top bẫy lỗi Error DNA và tự động gom từ vựng sai vào hàng đợi ôn tập FSRS-4.5.",
    },
  ];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: exam.title,
      description: exam.description,
      path: pagePath,
      educationalLevel: `TOEIC ${exam.targetBand}`,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`${exam.title} | GrammarPro`}
        description={exam.description}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
            <span style={{ ...badgeStyle, marginBottom: 0 }}>{exam.setLabel}</span>
            <AiContentBadge label="Đề mô phỏng & lời giải tạo bởi AI" compact />
          </div>
          <h1 style={h1Style}>{exam.title}</h1>
          <p style={leadStyle}>{exam.description}</p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.75rem", marginTop: "1.25rem" }}>
            {[
              ["Tổng số câu", `${exam.totalQuestions} câu`],
              ["Thời gian", `${exam.durationMinutes} phút`],
              ["Mục tiêu điểm", exam.targetBand],
              ["Chế độ", "Thi thật & Luyện từng phần"],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  padding: "0.85rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                }}
              >
                <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>{k}</div>
                <div style={{ fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)", marginTop: "0.2rem" }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href={`/toeic/tests/${toPublicSeriesSlug(exam.series)}/${exam.testNumber}`} className="ds-focusable" style={primaryCtaStyle}>
              Bắt đầu làm {exam.shortTitle}
            </Link>
            <Link href={`/de-thi-toeic/${exam.slug}/dap-an`} className="ds-focusable" style={secondaryCtaStyle}>
              Xem đáp án &amp; 5 câu bẫy X-Ray →
            </Link>
            <Link href="/de-thi-toeic" className="ds-focusable" style={secondaryCtaStyle}>
              Xem đủ 40 đề mô phỏng
            </Link>
          </div>
        </header>

        {sampleQuestions.length > 0 && (
          <section style={cardStyle}>
            <span style={badgeStyle}>XEM TRƯỚC & THỬ SỨC NGAY · KHÔNG CẦN TÀI KHOẢN</span>
            <h2 style={h2Style}>3 Câu Part 5 trích từ {exam.shortTitle}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {sampleQuestions.map((q) => {
                const picked = selected[q.number] || "";
                const isRight = picked && picked === q.correctAnswer;
                return (
                  <div
                    key={q.number}
                    style={{
                      padding: "1.1rem",
                      borderRadius: "var(--ds-radius-lg, 12px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                    }}
                  >
                    <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-accent)", marginBottom: "0.35rem" }}>
                      Câu {q.number} · Part 5
                    </div>
                    <p style={{ margin: "0 0 0.85rem", fontSize: "0.98rem", fontWeight: 600, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                      {q.stem}
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.5rem" }}>
                      {["A", "B", "C", "D"].map((optKey) => {
                        const isChosen = picked === optKey;
                        const isAnswer = picked && optKey === q.correctAnswer;
                        return (
                          <button
                            key={optKey}
                            type="button"
                            onClick={() => setSelected((prev) => ({ ...prev, [q.number]: optKey }))}
                            className="ds-focusable"
                            style={{
                              minHeight: "44px",
                              padding: "0.5rem 0.75rem",
                              borderRadius: "var(--ds-radius-md, 8px)",
                              border: isAnswer || isChosen ? "2px solid var(--ds-accent)" : "1px solid var(--ds-border)",
                              backgroundColor: isAnswer ? "var(--ds-accent-bg)" : "var(--ds-card)",
                              color: "var(--ds-text-heading)",
                              textAlign: "left",
                              fontSize: "0.9rem",
                              fontWeight: isAnswer || isChosen ? 700 : 500,
                              cursor: "pointer",
                            }}
                          >
                            <strong>({optKey})</strong> {q.options[optKey]}
                          </button>
                        );
                      })}
                    </div>

                    {picked && (
                      <div
                        style={{
                          marginTop: "0.85rem",
                          padding: "0.8rem 1rem",
                          borderRadius: "var(--ds-radius-md, 8px)",
                          backgroundColor: "var(--ds-card)",
                          borderLeft: "4px solid var(--ds-accent)",
                          fontSize: "0.88rem",
                          lineHeight: 1.6,
                        }}
                      >
                        <div style={{ fontWeight: 700, color: "var(--ds-text-heading)", marginBottom: "0.25rem" }}>
                          {isRight ? "Chính xác!" : "Chưa chính xác."} Đáp án đúng:{" "}
                          <span style={{ color: "var(--ds-accent)" }}>({q.correctAnswer}) {q.options[q.correctAnswer]}</span>
                        </div>
                        {q.keyClue && (
                          <div style={{ color: "var(--ds-text-secondary)" }}>
                            <strong>Từ khóa nhận diện:</strong> {q.keyClue}
                          </div>
                        )}
                        {q.explanationVi && (
                          <div style={{ color: "var(--ds-text-secondary)" }}>
                            <strong>Giải thích:</strong> {q.explanationVi}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section style={cardStyle}>
          <h2 style={h2Style}>Cấu trúc 7 phần & Trọng tâm ôn luyện</h2>
          <p style={{ margin: "0 0 0.85rem", fontSize: "0.95rem", color: "var(--ds-text-secondary)", lineHeight: 1.65 }}>
            <strong>Trọng tâm đề này:</strong> {exam.focusLabel}.
          </p>
          <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.92rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
            <li><strong>Listening (Part 1–4 · 100 câu · 45 phút):</strong> Mô tả tranh, Hỏi–Đáp, Hội thoại ngắn và Bài nói chuyện có hỗ trợ luyện chép chính tả Dictation.</li>
            <li><strong>Reading (Part 5–7 · 100 câu · 75 phút):</strong> Hoàn thành câu, Hoàn thành đoạn văn và Đọc hiểu đơn/đa văn bản với giao diện chia đôi màn hình Split-Passage Reader.</li>
          </ul>

          {exam.grammarLinks && exam.grammarLinks.length > 0 && (
            <div style={{ marginTop: "1rem" }}>
              <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--ds-text-heading)", marginBottom: "0.45rem" }}>
                Chuyên đề ngữ pháp nên ôn trước khi làm đề:
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {exam.grammarLinks.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/ngu-phap/${g.slug}`}
                    className="ds-focusable"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      minHeight: "40px",
                      padding: "0.35rem 0.8rem",
                      borderRadius: "var(--ds-radius-md, 8px)",
                      backgroundColor: "var(--ds-accent-bg)",
                      border: "1px solid var(--ds-accent-border)",
                      color: "var(--ds-accent)",
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    {g.label} →
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {faqs.map((faq) => (
              <div key={faq.question}>
                <h3 style={{ margin: "0 0 0.3rem", fontSize: "1rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                  {faq.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        <nav aria-label="Điều hướng đề thi" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
          {prevExam ? (
            <Link href={`/de-thi-toeic/${prevExam.slug}`} className="ds-focusable" style={navCardStyle}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>← Đề trước</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{prevExam.shortTitle}</span>
            </Link>
          ) : <div />}
          {nextExam && (
            <Link href={`/de-thi-toeic/${nextExam.slug}`} className="ds-focusable" style={{ ...navCardStyle, textAlign: "right", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>Đề tiếp theo →</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{nextExam.shortTitle}</span>
            </Link>
          )}
        </nav>

        {siblingExams && siblingExams.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Các đề khác trong cùng bộ</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
              {siblingExams.map((sib) => (
                <Link
                  key={sib.slug}
                  href={`/de-thi-toeic/${sib.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: "40px",
                    padding: "0.35rem 0.8rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    color: "var(--ds-text-heading)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  {sib.shortTitle}
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.75rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.22rem 0.65rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.75rem",
  fontWeight: 700,
  marginBottom: "0.55rem",
};

const h1Style = {
  margin: "0 0 0.65rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 0.9rem",
  fontSize: "1.18rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "0.98rem",
  lineHeight: 1.65,
  color: "var(--ds-text-secondary)",
};

const primaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.65rem 1.25rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.88rem",
  textDecoration: "none",
};

const secondaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.65rem 1.25rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.88rem",
  textDecoration: "none",
};

const navCardStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
  padding: "1rem 1.15rem",
  minHeight: "64px",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  textDecoration: "none",
};
