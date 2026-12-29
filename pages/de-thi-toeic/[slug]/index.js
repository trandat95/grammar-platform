import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../../components/layout/PublicSeoLayout";
import SeoHead from "../../../components/seo/SeoHead";
import { getAllMockExamSlugs, getMockExamBySlug } from "../../../lib/seo/exam-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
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

export default function MockExamSeoPage({
  exam,
  sampleQuestions = [],
  grammarMatrix = [],
  bandDistribution = null,
  readingContexts = [],
  featuredVocab = [],
  dynamicFaqs = [],
  prevExam,
  nextExam,
  siblingExams,
}) {
  const [selected, setSelected] = useState({});

  const pagePath = `/de-thi-toeic/${exam.slug}`;
  const breadcrumbs = [
    { name: "40 Đề Mô phỏng TOEIC", path: "/de-thi-toeic" },
    { name: exam.shortTitle, path: pagePath },
  ];

  const faqs = dynamicFaqs && dynamicFaqs.length > 0 ? dynamicFaqs : [];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: exam.title,
      description: exam.description,
      path: pagePath,
      educationalLevel: `TOEIC ${exam.targetBand}`,
    }),
    buildSpeakableWebPageJsonLd({
      name: exam.title,
      description: exam.description,
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    faqs.length > 0 ? buildFaqJsonLd(faqs) : null,
  ].filter(Boolean);

  const testRunHref = `/toeic/tests/${exam.publicSeriesSlug || "bo-de-2026-01"}/${exam.testInSet || 1}`;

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
          </div>
          <h1 style={h1Style}>{exam.title}</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>{exam.description}</p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.6rem 1.25rem",
              marginTop: "1rem",
              padding: "0.75rem 1rem",
              borderRadius: "var(--ds-radius-lg, 12px)",
              backgroundColor: "var(--ds-bg-elevated)",
              border: "1px solid var(--ds-border)",
              fontSize: "0.86rem",
              color: "var(--ds-text-secondary)",
            }}
          >
            <span><strong style={{ color: "var(--ds-text-heading)" }}>{exam.totalQuestions} câu</strong> · {exam.durationMinutes} phút</span>
            <span>Mục tiêu <strong style={{ color: "var(--ds-text-heading)" }}>{exam.targetBand}</strong></span>
            {bandDistribution && (
              <span>
                Phân bổ Reading: <strong style={{ color: "var(--ds-text-heading)" }}>{bandDistribution.foundation}</strong> nền tảng ·{" "}
                <strong style={{ color: "var(--ds-text-heading)" }}>{bandDistribution.intermediate}</strong> trung cấp ·{" "}
                <strong style={{ color: "var(--ds-text-heading)" }}>{bandDistribution.advanced}</strong> nâng cao
              </span>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.2rem" }}>
            <Link href={testRunHref} rel="nofollow" className="ds-focusable" style={primaryCtaStyle}>
              Bắt đầu làm {exam.shortTitle}
            </Link>
            <Link href={`/de-thi-toeic/${exam.slug}/dap-an`} className="ds-focusable" style={secondaryCtaStyle}>
              Đáp án &amp; 8 câu bẫy khó nhất →
            </Link>
            <Link href="/thong-ke-de-thi-toeic" className="ds-focusable" style={secondaryCtaStyle}>
              Thống kê 4.000 câu TOEIC
            </Link>
          </div>
        </header>

        {grammarMatrix.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Ma trận Ngữ pháp thực tế của {exam.shortTitle}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.7rem" }}>
              {grammarMatrix.map((item) => (
                <Link
                  key={item.topicId}
                  href={`/ngu-phap/${item.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.6rem",
                    padding: "0.8rem 0.95rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    textDecoration: "none",
                  }}
                >
                  <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                    {item.label}
                  </span>
                  <span
                    style={{
                      flexShrink: 0,
                      padding: "0.2rem 0.55rem",
                      borderRadius: "9999px",
                      backgroundColor: "var(--ds-accent-bg)",
                      border: "1px solid var(--ds-accent-border)",
                      color: "var(--ds-accent)",
                      fontSize: "0.78rem",
                      fontWeight: 800,
                    }}
                  >
                    {item.count} câu
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {sampleQuestions.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Thử sức nhanh {sampleQuestions.length} câu Part 5 trong {exam.shortTitle}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {sampleQuestions.map((q) => {
                const picked = selected[q.number] || "";
                const isRight = picked && picked === q.correctAnswer;
                return (
                  <div
                    key={q.number}
                    style={{
                      padding: "1.05rem",
                      borderRadius: "var(--ds-radius-lg, 12px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                    }}
                  >
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.4rem", fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-accent)", marginBottom: "0.35rem" }}>
                      <span>Câu {q.number} · {q.topicLabel}</span>
                      <span style={{ color: "var(--ds-text-secondary)" }}>Band {q.band}+</span>
                    </div>
                    <p style={{ margin: "0 0 0.8rem", fontSize: "0.96rem", fontWeight: 600, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                      {q.stem}
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "0.5rem" }}>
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
                          marginTop: "0.8rem",
                          padding: "0.8rem 1rem",
                          borderRadius: "var(--ds-radius-md, 8px)",
                          backgroundColor: "var(--ds-card)",
                          borderLeft: "4px solid var(--ds-accent)",
                          fontSize: "0.88rem",
                          lineHeight: 1.6,
                        }}
                      >
                        <div style={{ fontWeight: 700, color: "var(--ds-text-heading)", marginBottom: "0.25rem" }}>
                          {isRight ? "Chính xác!" : "Chưa chính xác."} Đáp án:{" "}
                          <span style={{ color: "var(--ds-accent)" }}>({q.correctAnswer}) {q.options[q.correctAnswer]}</span>
                        </div>
                        {q.keyClue && (
                          <div style={{ color: "var(--ds-text-secondary)" }}>
                            <strong>Dấu hiệu nhận diện:</strong> {q.keyClue}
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

        {readingContexts.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Bối cảnh Đọc hiểu Part 6 &amp; Part 7 trong {exam.shortTitle}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {readingContexts.map((ctx, idx) => (
                <div
                  key={`${ctx.part}-${ctx.questionRange}-${idx}`}
                  style={{
                    padding: "0.95rem 1.05rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "0.4rem" }}>
                    <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                      Part {ctx.part} · {ctx.questionRange}
                    </span>
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                      {ctx.docType}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.6, color: "var(--ds-text-secondary)", fontStyle: "italic" }}>
                    &ldquo;{ctx.excerptEn}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {featuredVocab.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Từ vựng trọng điểm xuất hiện trong {exam.shortTitle}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.65rem" }}>
              {featuredVocab.map((v) => {
                const inner = (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "0.4rem" }}>
                      <strong style={{ color: "var(--ds-text-heading)", fontSize: "0.95rem" }}>{v.word}</strong>
                      <span style={{ fontSize: "0.74rem", color: "var(--ds-accent)", fontWeight: 700 }}>
                        {v.questionNumber ? `Câu ${v.questionNumber}` : v.pos}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem", lineHeight: 1.45 }}>
                      {v.pos ? `(${v.pos}) ` : ""}{v.meaningVi}
                    </div>
                  </>
                );

                return v.slug ? (
                  <Link
                    key={v.word}
                    href={`/tu-vung-toeic/${v.slug}`}
                    className="ds-focusable"
                    style={{
                      display: "block",
                      padding: "0.75rem 0.9rem",
                      borderRadius: "var(--ds-radius-md, 8px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                      textDecoration: "none",
                    }}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div
                    key={v.word}
                    style={{
                      padding: "0.75rem 0.9rem",
                      borderRadius: "var(--ds-radius-md, 8px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                    }}
                  >
                    {inner}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {faqs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Giải đáp nhanh về {exam.shortTitle}</h2>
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
        )}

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
