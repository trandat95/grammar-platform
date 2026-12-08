import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../../components/layout/PublicSeoLayout";
import SeoHead from "../../../components/seo/SeoHead";
import {
  getAllMockExamSlugs,
  getMockExamAnswerKeyBySlug,
} from "../../../lib/seo/exam-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
} from "../../../lib/seo/constants";

export async function getStaticPaths() {
  return {
    paths: getAllMockExamSlugs().map((slug) => ({ params: { slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const data = getMockExamAnswerKeyBySlug(params.slug);
  if (!data) return { notFound: true };
  return { props: data };
}

function AnswerKeyGrid({ title, items }) {
  if (!items || items.length === 0) return null;
  return (
    <div style={{ marginTop: "1rem" }}>
      <h3 style={{ margin: "0 0 0.65rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
        {title} ({items.length} câu)
      </h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(76px, 1fr))",
          gap: "0.4rem",
        }}
      >
        {items.map((item) => (
          <div
            key={item.n}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.38rem 0.55rem",
              borderRadius: "var(--ds-radius-md, 8px)",
              backgroundColor: "var(--ds-bg-elevated)",
              border: "1px solid var(--ds-border)",
              fontSize: "0.84rem",
            }}
          >
            <span style={{ color: "var(--ds-text-secondary)", fontWeight: 600 }}>{item.n}.</span>
            <strong style={{ color: "var(--ds-accent)" }}>{item.a}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MockExamAnswerKeyPage({
  exam,
  readingAnswers = [],
  listeningAnswers = [],
  hardestTraps = [],
  partCounts = {},
  prevExam,
  nextExam,
}) {
  const [selectedTraps, setSelectedTraps] = useState({});
  const [showKey, setShowKey] = useState(true);

  const pagePath = `/de-thi-toeic/${exam.slug}/dap-an`;
  const breadcrumbs = [
    { name: "40 Đề thi thử TOEIC", path: "/de-thi-toeic" },
    { name: exam.shortTitle, path: `/de-thi-toeic/${exam.slug}` },
    { name: "Đáp án & Giải thích X-Ray", path: pagePath },
  ];

  const metaDescription = `Bảng đáp án đầy đủ ${exam.shortTitle} (${exam.setLabel}) kèm phân tích X-Ray 5 câu bẫy khó nhất Part 5–6 và công cụ quy đổi điểm TOEIC miễn phí.`.slice(0, 155);

  const faqs = [
    {
      question: `Đáp án ${exam.shortTitle} gồm những phần nào?`,
      answer: `Trang này tổng hợp đầy đủ bảng đáp án chuẩn ${listeningAnswers.length > 0 ? `Listening (1–100) và ` : ""}Reading (101–200: Part 5 gồm ${partCounts.part5 || 30} câu, Part 6 gồm ${partCounts.part6 || 16} câu, Part 7 gồm ${partCounts.part7 || 54} câu) kèm phân tích X-Ray 5 câu bẫy khó nhất trong đề.`,
    },
    {
      question: `Sau khi chấm xong ${exam.shortTitle}, làm sao quy đổi ra điểm TOEIC 990?`,
      answer: `Bạn chỉ cần đếm tổng số câu đúng Listening (0–100) và Reading (0–100), sau đó nhập vào Công cụ Tính điểm TOEIC trên GrammarPro để xem mức điểm quy đổi và lộ trình cải thiện kỹ năng yếu.`,
    },
  ];

  const faqJsonLd = buildFaqJsonLd(faqs);

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `Đáp án & Giải thích X-Ray ${exam.shortTitle}`,
      description: metaDescription,
      path: pagePath,
      educationalLevel: `TOEIC ${exam.targetBand}`,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    ...(faqJsonLd ? [faqJsonLd] : []),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`Đáp án ${exam.shortTitle} & Giải thích X-Ray 5 câu bẫy | GrammarPro`}
        description={metaDescription}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.45rem" }}>
        <header style={cardStyle}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.7rem" }}>
            <span style={badgeStyle}>{exam.setLabel}</span>
            <span style={badgeStyle}>Mục tiêu {exam.targetBand}</span>
          </div>
          <h1 style={h1Style}>Đáp án &amp; Giải thích X-Ray: {exam.shortTitle}</h1>

          {/* Answer-First Box */}
          <div
            style={{
              marginTop: "1rem",
              padding: "0.95rem 1.05rem",
              borderRadius: "var(--ds-radius-lg, 12px)",
              backgroundColor: "var(--ds-bg-elevated)",
              borderLeft: "4px solid var(--ds-accent)",
              fontSize: "0.94rem",
              lineHeight: 1.65,
              color: "var(--ds-text)",
            }}
          >
            <strong>Hướng dẫn đối chiếu nhanh:</strong> Bên dưới là bảng đáp án chuẩn{" "}
            <strong>{listeningAnswers.length + readingAnswers.length} câu</strong> của{" "}
            <strong>{exam.shortTitle}</strong> (trọng tâm: {exam.focusLabel}) cùng phân tích{" "}
            <strong>5 câu bẫy Part 5–6 dễ mất điểm nhất</strong>. Đừng chỉ xem A/B/C/D — hãy kiểm tra 5 câu bẫy X-Ray để sửa lỗi gốc trước khi làm đề tiếp theo.
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1.15rem" }}>
            <Link href={`/de-thi-toeic/${exam.slug}`} className="ds-focusable" style={primaryBtnStyle}>
              Làm lại {exam.shortTitle} trực tuyến
            </Link>
            <Link href="/cong-cu/tinh-diem-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Quy đổi số câu đúng → Điểm TOEIC 990
            </Link>
            <Link href="/phan-biet" className="ds-focusable" style={secondaryBtnStyle}>
              Ôn 12 cặp từ bẫy Part 5
            </Link>
          </div>
        </header>

        {/* Quick Answer Key Section */}
        <section style={cardStyle}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
            <h2 style={{ ...h2Style, margin: 0 }}>Bảng đáp án nhanh {exam.shortTitle}</h2>
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="ds-focusable"
              style={secondaryBtnStyle}
            >
              {showKey ? "Ẩn bảng đáp án" : "Hiện bảng đáp án"}
            </button>
          </div>
          {showKey && (
            <>
              <AnswerKeyGrid title="Phần Listening (Câu 1 – 100)" items={listeningAnswers} />
              <AnswerKeyGrid title="Phần Reading (Câu 101 – 200)" items={readingAnswers} />
            </>
          )}
        </section>

        {/* Top 5 Hardest Traps with Interactive X-Ray */}
        {hardestTraps.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>
              Phân tích X-Ray {hardestTraps.length} câu bẫy khó nhất trong {exam.shortTitle}
            </h2>
            <p style={{ margin: "0 0 1rem", fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
              Đây là 5 câu Part 5–6 có độ khó cao nhất trong đề. Thử chọn đáp án rồi mở phân tích X-Ray để xem dấu hiệu nhận diện trong 5 giây:
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {hardestTraps.map((q) => {
                const chosen = selectedTraps[q.number];
                const isRight = chosen && chosen === q.correctAnswer;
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
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.5rem" }}>
                      <span style={badgeStyle}>Câu {q.number} · Part {q.part}</span>
                      <span style={badgeStyle}>Band {q.band}+</span>
                    </div>
                    <p style={{ margin: "0 0 0.8rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.6 }}>
                      {q.stem}
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", gap: "0.5rem" }}>
                      {["A", "B", "C", "D"].map((letter) => {
                        const text = q.options?.[letter];
                        if (!text) return null;
                        const isPicked = chosen === letter;
                        const isRightOpt = Boolean(chosen) && letter === q.correctAnswer;
                        const isWrongPick = isPicked && letter !== q.correctAnswer;
                        return (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => setSelectedTraps((prev) => ({ ...prev, [q.number]: letter }))}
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
                        {isRight ? `Chính xác! Đáp án là (${q.correctAnswer}).` : `Chưa đúng. Đáp án chuẩn là (${q.correctAnswer}).`}
                      </div>
                    )}
                    <details
                      open={Boolean(chosen)}
                      style={{
                        marginTop: "0.65rem",
                        padding: "0.65rem 0.85rem",
                        borderRadius: "var(--ds-radius-md, 8px)",
                        backgroundColor: "var(--ds-card)",
                        border: "1px solid var(--ds-border)",
                        fontSize: "0.86rem",
                        lineHeight: 1.6,
                        color: "var(--ds-text-secondary)",
                      }}
                    >
                      <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--ds-accent)" }}>
                        Xem phân tích X-Ray chi tiết
                      </summary>
                      {q.keyClue && (
                        <div style={{ marginTop: "0.4rem", color: "var(--ds-text-heading)" }}>
                          <strong>Dấu hiệu vàng:</strong> {q.keyClue}
                        </div>
                      )}
                      {q.explanationVi && <div style={{ marginTop: "0.35rem" }}>{q.explanationVi}</div>}
                    </details>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FAQs */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp về {exam.shortTitle}</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {faqs.map((f, i) => (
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

        {/* Prev / Next Answer Keys */}
        <nav aria-label="Điều hướng đáp án đề thi" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
          {prevExam ? (
            <Link href={`/de-thi-toeic/${prevExam.slug}/dap-an`} className="ds-focusable" style={navCardStyle}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>← Đáp án đề trước</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{prevExam.shortTitle}</span>
            </Link>
          ) : <div />}
          {nextExam && (
            <Link href={`/de-thi-toeic/${nextExam.slug}/dap-an`} className="ds-focusable" style={{ ...navCardStyle, textAlign: "right", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>Đáp án đề tiếp theo →</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{nextExam.shortTitle}</span>
            </Link>
          )}
        </nav>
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
  fontSize: "clamp(1.5rem, 3vw, 2.1rem)",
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
  cursor: "pointer",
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
