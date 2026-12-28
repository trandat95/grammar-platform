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
  buildSpeakableWebPageJsonLd,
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

function CompactAnswerRows({ label, items = [] }) {
  if (!items.length) return null;
  const rows = [];
  for (let i = 0; i < items.length; i += 10) {
    rows.push(items.slice(i, i + 10));
  }
  return (
    <div style={{ marginTop: "0.85rem" }}>
      <h3 style={{ margin: "0 0 0.45rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
        {label} ({items.length} câu)
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontFamily: "monospace", fontSize: "0.86rem" }}>
        {rows.map((chunk) => {
          const first = chunk[0].n;
          const last = chunk[chunk.length - 1].n;
          return (
            <div
              key={first}
              style={{
                padding: "0.45rem 0.7rem",
                borderRadius: "8px",
                backgroundColor: "var(--ds-bg-elevated)",
                border: "1px solid var(--ds-border)",
                color: "var(--ds-text-heading)",
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: "var(--ds-text-secondary)", marginRight: "0.5rem" }}>
                {first}–{last}:
              </strong>
              {chunk.map((it) => `${it.n}${it.a}`).join(" · ")}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MockExamAnswerKeyPage({
  exam,
  readingAnswers = [],
  listeningAnswers = [],
  hardestTraps = [],
  topTrapTopics = [],
  answerDistribution = { A: 0, B: 0, C: 0, D: 0 },
  partCounts = {},
  prevExam,
  nextExam,
}) {
  const [selectedTraps, setSelectedTraps] = useState({});

  const pagePath = `/de-thi-toeic/${exam.slug}/dap-an`;
  const breadcrumbs = [
    { name: "40 Đề thi thử TOEIC", path: "/de-thi-toeic" },
    { name: exam.shortTitle, path: `/de-thi-toeic/${exam.slug}` },
    { name: "Đáp án & 8 Câu Bẫy Part 5–6", path: pagePath },
  ];

  const trapNumsText = hardestTraps.slice(0, 4).map((q) => `Câu ${q.number}`).join(", ");
  const topTopicsText = topTrapTopics.slice(0, 3).map((t) => `${t.label} (${t.count} câu)`).join(", ");
  const totalAns = listeningAnswers.length + readingAnswers.length;
  const distText = `A:${answerDistribution.A} · B:${answerDistribution.B} · C:${answerDistribution.C} · D:${answerDistribution.D}`;

  const metaDescription = `Đáp án ${exam.shortTitle} TOEIC (${totalAns} câu) kèm giải thích nguyên văn ${hardestTraps.length} câu bẫy Part 5–6 khó nhất (${trapNumsText || "Band 750+"}) và ma trận ${topTopicsText || "Reading"}.`.slice(0, 158);

  const v = exam.number % 4;
  const firstTrap = hardestTraps[0];
  const faqs = [
    [
      {
        question: `Những câu bẫy nào dễ sai nhất trong ${exam.shortTitle}?`,
        answer: `Trong 100 câu Reading của ${exam.shortTitle}, nhóm phân hóa điểm ${exam.targetBand} tập trung ở ${trapNumsText || "Part 5–6"} thuộc chuyên đề ${topTopicsText || "Từ loại và Liên từ"}${firstTrap?.keyClue ? ` (tiêu biểu Câu ${firstTrap.number} với mỏ neo "${firstTrap.keyClue}")` : ""}.`,
      },
      {
        question: `Phân bổ đáp án và trọng tâm ngữ pháp của ${exam.shortTitle} như thế nào?`,
        answer: `Bảng ${totalAns} câu của ${exam.shortTitle} có tỷ lệ phương án đúng (${distText}). Riêng Reading (${partCounts.part5 || 30} câu Part 5, ${partCounts.part6 || 16} câu Part 6, ${partCounts.part7 || 54} câu Part 7) xoáy sâu vào ${topTopicsText || "ngữ pháp thương mại"}.`,
      },
      {
        question: `Cần chú ý lỗi gì khi đối chiếu đáp án Part 5–6 của ${exam.shortTitle}?`,
        answer: `${exam.shortTitle} đặt nhiều bẫy nhiễu ở ${topTopicsText || "họ từ và giới từ"}, đặc biệt tại ${trapNumsText || "các câu cuối Part 5"}. Hãy đọc kỹ mỏ neo ngữ cảnh của từng câu trước khi chuyển sang đề mới.`,
      },
      {
        question: `Thống kê câu hỏi khó Band 750+ trong ${exam.shortTitle} gồm những câu nào?`,
        answer: `${hardestTraps.length} câu phân loại nặng nhất của ${exam.shortTitle} rơi vào ${trapNumsText || "Part 5–6"}, kiểm tra trực tiếp ${topTopicsText || "cấu trúc câu thương mại"} với tỷ lệ phân bổ toàn đề (${distText}).`,
      },
    ][v],
    [
      {
        question: `Cách tính điểm thang 990 từ kết quả ${exam.shortTitle}?`,
        answer: `Sau khi đếm số câu đúng ở Listening (${listeningAnswers.length} câu) và Reading (${readingAnswers.length} câu) của ${exam.shortTitle}, bạn nhập vào bảng Quy đổi điểm TOEIC trên GrammarPro để ước lượng band điểm sát mục tiêu ${exam.targetBand}.`,
      },
      {
        question: `Làm sao khắc phục các chuyên đề sai nhiều ở ${exam.shortTitle}?`,
        answer: `Dựa trên các câu sai thuộc nhóm ${topTopicsText || "Part 5–6"}, bạn nên mở bài ngữ pháp tương ứng để ôn lại công thức gốc rồi luyện lại trực tuyến ${exam.shortTitle}.`,
      },
    ][v % 2],
  ];

  const faqJsonLd = buildFaqJsonLd(faqs);

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `Đáp án & Phân tích ${hardestTraps.length} Câu Bẫy Khó Nhất — ${exam.shortTitle}`,
      description: metaDescription,
      path: pagePath,
      educationalLevel: `TOEIC ${exam.targetBand}`,
    }),
    buildSpeakableWebPageJsonLd({
      name: `Đáp án & Giải thích ${exam.shortTitle}`,
      description: metaDescription,
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    ...(faqJsonLd ? [faqJsonLd] : []),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`Đáp án ${exam.shortTitle} & Giải ${hardestTraps.length} Câu Bẫy Part 5–6 | GrammarPro`}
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
          <h1 style={h1Style}>
            Đáp án {exam.shortTitle} &amp; Giải Thích {hardestTraps.length} Câu Bẫy Part 5–6
          </h1>

          <div
            className="geo-quotable-fact answer-first"
            style={{
              marginTop: "1rem",
              padding: "0.95rem 1.05rem",
              borderRadius: "var(--ds-radius-lg, 12px)",
              backgroundColor: "var(--ds-bg-elevated)",
              borderLeft: "4px solid var(--ds-accent)",
              fontSize: "0.93rem",
              lineHeight: 1.65,
              color: "var(--ds-text)",
            }}
          >
            <strong>Hồ sơ đáp án {exam.shortTitle}:</strong> Tổng cộng <strong>{totalAns} câu</strong> ({distText}), trọng tâm Reading rơi vào{" "}
            <strong>{topTopicsText || exam.focusLabel}</strong>. Ngay bên dưới là lời giải nguyên văn cho{" "}
            <strong>{hardestTraps.length} câu bẫy phân loại khó nhất ({trapNumsText})</strong> kèm bảng tra nhanh toàn đề.
          </div>

          {topTrapTopics.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.9rem" }}>
              {topTrapTopics.map((tp) => (
                <Link
                  key={`${tp.slug}-${tp.label}`}
                  href={`/ngu-phap/${tp.slug}`}
                  style={{
                    padding: "0.35rem 0.75rem",
                    borderRadius: "999px",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "var(--ds-text-heading)",
                    textDecoration: "none",
                  }}
                >
                  📚 {tp.label} ({tp.count} câu)
                </Link>
              ))}
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1.1rem" }}>
            <Link href={`/de-thi-toeic/${exam.slug}`} className="ds-focusable" style={primaryBtnStyle}>
              Xem cấu trúc &amp; câu mẫu {exam.shortTitle}
            </Link>
            <Link href="/cong-cu/tinh-diem-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Quy đổi điểm TOEIC 990
            </Link>
            <Link href="/thong-ke-de-thi-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Thống kê 15 Bẫy Error DNA
            </Link>
          </div>
        </header>

        {/* ABOVE THE FOLD: Top 8 Hardest Full-Stem Part 5-6 Traps (High-CTR Exact-Stem Search Wedge) */}
        {hardestTraps.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>
              {hardestTraps.length} Câu Bẫy Phân Loại Khó Nhất Trong {exam.shortTitle} (Nguyên Văn &amp; X-Ray)
            </h2>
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
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.4rem", marginBottom: "0.5rem" }}>
                      <span style={badgeStyle}>
                        Câu {q.number} · Part {q.part} · {q.topicLabel}
                      </span>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>
                        Band {q.band}+ · Đáp án ({q.correctAnswer})
                      </span>
                    </div>
                    <p style={{ margin: "0 0 0.75rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.6 }}>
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
                              minHeight: "40px",
                              padding: "0.45rem 0.75rem",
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
                              fontSize: "0.89rem",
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
                      <div style={{ marginTop: "0.6rem", fontSize: "0.86rem", fontWeight: 700, color: isRight ? "var(--ds-success)" : "var(--ds-danger)" }}>
                        {isRight ? `✓ Đúng (${q.correctAnswer}).` : `✕ Đáp án chuẩn: (${q.correctAnswer}) ${q.options?.[q.correctAnswer] || ""}.`}
                      </div>
                    )}
                    <div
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
                      {q.keyClue && (
                        <div style={{ color: "var(--ds-text-heading)", marginBottom: "0.25rem" }}>
                          <strong>Mỏ neo Câu {q.number}:</strong> {q.keyClue}
                        </div>
                      )}
                      {q.explanationVi && <div>{q.explanationVi}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Collapsible Compact 200-Answer Table (Zero 200-cell DOM trigram bloat) */}
        <section style={cardStyle}>
          <details>
            <summary style={{ cursor: "pointer", fontSize: "1.08rem", fontWeight: 800, color: "var(--ds-accent)" }}>
              Mở bảng tra nhanh {totalAns} đáp án {exam.shortTitle} ({distText})
            </summary>
            <CompactAnswerRows label="Listening (Câu 1–100)" items={listeningAnswers} />
            <CompactAnswerRows label="Reading (Câu 101–200)" items={readingAnswers} />
          </details>
        </section>

        {/* FAQs */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Giải đáp về {exam.shortTitle}</h2>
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
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>← Đáp án trước</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{prevExam.shortTitle}</span>
            </Link>
          ) : <div />}
          {nextExam && (
            <Link href={`/de-thi-toeic/${nextExam.slug}/dap-an`} className="ds-focusable" style={{ ...navCardStyle, textAlign: "right", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>Đáp án tiếp →</span>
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
  padding: "1.65rem",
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
  fontSize: "clamp(1.45rem, 3vw, 2rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 0.9rem",
  fontSize: "1.14rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "42px",
  padding: "0.55rem 1.1rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.87rem",
  textDecoration: "none",
};

const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "42px",
  padding: "0.55rem 1.1rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 600,
  fontSize: "0.87rem",
  textDecoration: "none",
  cursor: "pointer",
};

const navCardStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
  padding: "0.95rem 1.1rem",
  minHeight: "60px",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  textDecoration: "none",
};
