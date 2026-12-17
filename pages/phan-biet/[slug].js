import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import SafeVisualBox from "../../components/visuals/SafeVisualBox";
import {
  ToeicTrapVisual,
  resolveToeicTrapVisual,
} from "../../components/visuals/ToeicTrapsVisuals20";
import {
  getAllConfusableSlugs,
  getConfusablePairBySlugWithDynamic,
} from "../../lib/seo/confusable-loader";
import {
  buildBreadcrumbJsonLd,
  buildDefinedTermJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticPaths() {
  return {
    paths: getAllConfusableSlugs().map((slug) => ({ params: { slug } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }) {
  const data = await getConfusablePairBySlugWithDynamic(params.slug);
  if (!data) return { notFound: true };
  return {
    props: data,
    revalidate: 86400,
  };
}

export default function ConfusablePairDetailPage({ pair, prevPair, nextPair, relatedPairs }) {
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const pagePath = `/phan-biet/${pair.slug}`;
  const trapVisualId = resolveToeicTrapVisual(`${pair.slug} ${pair.title} ${(pair.items || []).join(" ")}`);
  const breadcrumbs = [
    { name: "Phân biệt từ dễ nhầm", path: "/phan-biet" },
    { name: pair.items.join(" vs "), path: pagePath },
  ];

  const metaDescription = `${pair.title}. ${pair.answerFirst}`.slice(0, 155);
  const faqJsonLd = buildFaqJsonLd(pair.faqs || []);

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: pair.title,
      description: metaDescription,
      path: pagePath,
      educationalLevel: `TOEIC ${pair.toeicBand}`,
      dateModified: pair.updatedAt || "2026-12-17",
    }),
    buildDefinedTermJsonLd({
      name: (pair.items || []).join(" vs "),
      description: pair.answerFirst,
      path: pagePath,
    }),
    buildSpeakableWebPageJsonLd({
      name: pair.title,
      description: metaDescription,
      path: pagePath,
      dateModified: pair.updatedAt || "2026-12-17",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    ...(faqJsonLd ? [faqJsonLd] : []),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`${pair.title} | GrammarPro`}
        description={metaDescription}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.4rem" }}>
        <header style={cardStyle}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.7rem" }}>
            <span style={badgeStyle}>{pair.category}</span>
            <span style={badgeStyle}>TOEIC Band {pair.toeicBand}</span>
          </div>
          <h1 style={h1Style}>{pair.title}</h1>

          {/* Answer-First Box */}
          <div
            className="geo-quotable-fact answer-first"
            style={{
              marginTop: "1rem",
              padding: "1rem 1.1rem",
              borderRadius: "var(--ds-radius-lg, 12px)",
              backgroundColor: "var(--ds-bg-elevated)",
              borderLeft: "4px solid var(--ds-accent)",
              fontSize: "0.96rem",
              lineHeight: 1.7,
              color: "var(--ds-text-heading)",
            }}
          >
            <strong>Chốt nhanh trong 3 giây:</strong> {pair.answerFirst}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1.1rem" }}>
            <Link href={`/ngu-phap/${pair.relatedGrammarSlug || "danh-tu"}`} className="ds-focusable" style={primaryBtnStyle}>
              Học chuyên đề ngữ pháp gốc →
            </Link>
            <Link href="/toeic/diagnostic" className="ds-focusable" style={secondaryBtnStyle}>
              Kiểm tra lỗ hổng TOEIC (30 câu)
            </Link>
          </div>
        </header>

        {trapVisualId && (
          <SafeVisualBox style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <ToeicTrapVisual trapId={trapVisualId} />
            </div>
          </SafeVisualBox>
        )}

        {/* Comparison Table */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Bảng so sánh trực diện {pair.items.join(" & ")}</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
              <thead>
                <tr>
                  <th style={thStyle}>Tiêu chí</th>
                  {pair.items.map((item) => (
                    <th key={item} style={thStyle}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(pair.comparisonTable || []).map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-text-heading)" }}>{row.criterion}</td>
                    {row.values.map((val, cIdx) => (
                      <td key={cIdx} style={tdStyle}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Vietnamese Traps */}
        {pair.trapsVi && pair.trapsVi.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Bẫy người Việt hay mất điểm nhất</h2>
            <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.6rem", lineHeight: 1.65 }}>
              {pair.trapsVi.map((trap, i) => (
                <li key={i} style={{ color: "var(--ds-text)" }}>{trap}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Bilingual Examples */}
        {pair.examples && pair.examples.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Ví dụ song ngữ thực tế trong công sở</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {pair.examples.map((ex, i) => (
                <div
                  key={i}
                  style={{
                    padding: "0.9rem 1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                  }}
                >
                  <div style={{ fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>{ex.en}</div>
                  <div style={{ fontSize: "0.9rem", color: "var(--ds-text-secondary)", marginTop: "0.25rem" }}>→ {ex.vi}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Mini-Quiz */}
        {pair.miniQuiz && pair.miniQuiz.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Bài tập thực chiến TOEIC Part 5 (Giải thích X-Ray)</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {pair.miniQuiz.map((q, idx) => {
                const chosen = selectedAnswers[idx];
                const isRight = chosen && chosen === q.answer;
                return (
                  <div
                    key={idx}
                    style={{
                      padding: "1.05rem",
                      borderRadius: "var(--ds-radius-lg, 12px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                    }}
                  >
                    <p style={{ margin: "0 0 0.8rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.6 }}>
                      Câu {idx + 1}: {q.stem}
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.5rem" }}>
                      {["A", "B", "C", "D"].map((letter) => {
                        const text = q.options?.[letter];
                        if (!text) return null;
                        const isPicked = chosen === letter;
                        const isRightOpt = Boolean(chosen) && letter === q.answer;
                        const isWrongPick = isPicked && letter !== q.answer;
                        return (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [idx]: letter }))}
                            className="ds-focusable"
                            style={{
                              textAlign: "left",
                              minHeight: "42px",
                              padding: "0.5rem 0.75rem",
                              borderRadius: "var(--ds-radius-md, 8px)",
                              border: `1px solid ${
                                isRightOpt
                                  ? "var(--ds-success)"
                                  : isWrongPick
                                  ? "var(--ds-danger)"
                                  : isPicked
                                  ? "var(--ds-accent)"
                                  : "var(--ds-border)"
                              }`,
                              backgroundColor: isRightOpt ? "var(--ds-accent-bg)" : "var(--ds-card)",
                              color: "var(--ds-text-heading)",
                              fontSize: "0.9rem",
                              fontWeight: isPicked || isRightOpt ? 700 : 500,
                              cursor: "pointer",
                            }}
                          >
                            <strong>({letter})</strong> {text}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && (
                      <div style={{ marginTop: "0.7rem", fontSize: "0.88rem", fontWeight: 700, color: isRight ? "var(--ds-success)" : "var(--ds-danger)" }}>
                        {isRight ? `Chính xác! Đáp án là (${q.answer}).` : `Chưa đúng. Đáp án chuẩn là (${q.answer}).`}
                      </div>
                    )}
                    <details
                      open={Boolean(chosen)}
                      style={{
                        marginTop: "0.65rem",
                        padding: "0.65rem 0.8rem",
                        borderRadius: "var(--ds-radius-md, 8px)",
                        backgroundColor: "var(--ds-card)",
                        border: "1px solid var(--ds-border)",
                        fontSize: "0.86rem",
                        lineHeight: 1.6,
                        color: "var(--ds-text-secondary)",
                      }}
                    >
                      <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--ds-accent)" }}>
                        Xem giải thích X-Ray chi tiết
                      </summary>
                      <div style={{ marginTop: "0.35rem" }}>{q.explanationVi}</div>
                    </details>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FAQs */}
        {pair.faqs && pair.faqs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Câu hỏi thường gặp</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {pair.faqs.map((f, i) => (
                <div
                  key={i}
                  style={{
                    padding: "0.9rem 1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                  }}
                >
                  <h3 style={{ margin: "0 0 0.35rem", fontSize: "0.96rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                    {f.question}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 }}>
                    {f.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Prev / Next + Related Pairs */}
        <nav aria-label="Điều hướng cặp từ" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
          {prevPair ? (
            <Link href={`/phan-biet/${prevPair.slug}`} className="ds-focusable" style={navCardStyle}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>← Cặp trước</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{prevPair.title}</span>
            </Link>
          ) : <div />}
          {nextPair && (
            <Link href={`/phan-biet/${nextPair.slug}`} className="ds-focusable" style={{ ...navCardStyle, textAlign: "right", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>Cặp tiếp theo →</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{nextPair.title}</span>
            </Link>
          )}
        </nav>

        {relatedPairs && relatedPairs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Các cặp từ dễ nhầm khác</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
              {relatedPairs.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/phan-biet/${rp.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: "40px",
                    padding: "0.35rem 0.85rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    color: "var(--ds-text-heading)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  {rp.label}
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
};

const h1Style = {
  margin: 0,
  fontSize: "clamp(1.55rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 0.9rem",
  fontSize: "1.16rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const thStyle = {
  textAlign: "left",
  padding: "0.7rem 0.85rem",
  backgroundColor: "var(--ds-bg-elevated)",
  borderBottom: "2px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 800,
};

const tdStyle = {
  padding: "0.7rem 0.85rem",
  borderBottom: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  lineHeight: 1.55,
  verticalAlign: "top",
};

const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "44px",
  padding: "0.6rem 1.15rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.88rem",
  textDecoration: "none",
};

const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "44px",
  padding: "0.6rem 1.15rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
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
