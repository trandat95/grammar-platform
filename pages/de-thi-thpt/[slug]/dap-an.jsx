import Link from "next/link";
import PublicSeoLayout from "../../../components/layout/PublicSeoLayout";
import SeoHead from "../../../components/seo/SeoHead";
import {
  getAllThptExamSeoSlugs,
  getThptExamShardBySeoSlug,
} from "../../../lib/seo/thpt-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../../lib/seo/constants";

export async function getStaticPaths() {
  const slugs = getAllThptExamSeoSlugs(15, { indexableOnly: true });
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }) {
  const data = getThptExamShardBySeoSlug(params.slug);
  if (!data) return { notFound: true };
  return {
    props: data,
    revalidate: 86400,
  };
}

export default function ThptExamAnswerKeySeoPage({ shard, prevExam, nextExam }) {
  const examPath = `/de-thi-thpt/${shard.seoSlug}`;
  const pagePath = `${examPath}/dap-an`;
  const breadcrumbs = [
    { name: "Đề thi thử TN THPT", path: "/de-thi-thpt" },
    { name: shard.displayTitle, path: examPath },
    { name: "Bảng 40 Đáp án & Giải chi tiết", path: pagePath },
  ];

  const seoTitle = `Đáp Án ${shard.seoTitle.replace(/\s*\(Đáp Án.*?\)/i, "")}`.slice(0, 60);
  const description = `Tra cứu nhanh bảng đáp án 40 câu ${shard.displayTitle} chuẩn cấu trúc mới 2027 kèm phân tích X-Ray 8 câu phân loại khó nhất (mức điểm 8.0–9.5+).`;

  const faqs = [
    {
      question: `Cách quy đổi điểm từ bảng đáp án 40 câu ${shard.displayTitle}?`,
      answer: `Theo quy chế đề thi Tốt nghiệp THPT môn Tiếng Anh 40 câu, mỗi câu trả lời đúng được tính 0.25 điểm trên thang điểm 10.0 (Đúng 32 câu = 8.0 điểm; 36 câu = 9.0 điểm).`,
    },
    {
      question: `Làm sao xem giải thích chi tiết toàn bộ 40/40 câu và xuất file PDF khổ A4?`,
      answer: `Bạn có thể vào Phòng thi bấm giờ 50 phút của đề này để làm bài chấm điểm tự động và dùng 200 phút trải nghiệm VIP miễn phí mở toàn bộ 40 lời giải X-Ray 5 tầng kèm in PDF khổ A4.`,
    },
  ];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `Bảng Đáp Án 40 Câu & Giải Chi Tiết — ${shard.displayTitle}`,
      description,
      path: pagePath,
      educationalLevel: "Lớp 12 / Tốt nghiệp THPT",
    }),
    ...(shard.isIndexable
      ? [
          buildSpeakableWebPageJsonLd({
            name: `Đáp Án 40 Câu — ${shard.displayTitle}`,
            description,
            path: pagePath,
          }),
        ]
      : []),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={seoTitle}
        description={description}
        path={pagePath}
        noIndex={!shard.isIndexable}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.6rem" }}>
        <header style={cardStyle}>
          <span style={pillStyle}>BẢNG ĐÁP ÁN CHÍNH THỨC · 40 CÂU (0.25Đ/CÂU)</span>
          <h1 style={{ margin: "0.5rem 0 0.6rem", fontSize: "1.5rem", fontWeight: 900, color: "var(--ds-text-heading)", lineHeight: 1.32 }}>
            Đáp Án &amp; Phân Tích Câu Phân Loại — {shard.displayTitle}
          </h1>
          <p className="geo-quotable-fact answer-first" style={{ margin: 0, fontSize: "0.94rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
            <strong>Tóm tắt bảng đáp án {shard.displayTitle}:</strong> Gồm đủ <strong>40 đáp án chính thức A/B/C/D</strong> (0,25 điểm/câu, thang điểm 10 cấu trúc mới 2027) kèm ngưỡng độ khó IRT và phân tích giải thích X-Ray chi tiết cho{" "}
            <strong>{shard.hardestSolutions.length} câu phân loại khó nhất</strong> ở mức điểm 8,0 – 9,5+.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.1rem" }}>
            <Link href={`/thpt/tests/${shard.examSlug}`} rel="nofollow" style={primaryBtnStyle}>
              Làm Đề Này &amp; Xem Full 40 Giải Thích →
            </Link>
            <Link href={examPath} style={secondaryBtnStyle}>
              ← Quay lại Thông tin Đề &amp; Câu mẫu
            </Link>
          </div>
        </header>

        {/* 40-QUESTION ANSWER GRID */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Bảng Tra Nhanh 40 Đáp Án (Câu 1 – Câu 40)</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(115px, 1fr))", gap: "0.5rem" }}>
            {(shard.answerKey || []).map((item) => (
              <div key={item.n} style={ansCellStyle}>
                <span style={{ fontWeight: 700, color: "var(--ds-text-secondary)", fontSize: "0.84rem" }}>
                  Câu {item.n}:
                </span>
                <strong style={{ fontSize: "1rem", color: "var(--ds-accent)", fontWeight: 900 }}>
                  {item.a}
                </strong>
              </div>
            ))}
          </div>
        </section>

        {/* TOP 8 HARDEST TRAPS WITH DETAILED X-RAY */}
        <section style={cardStyle}>
          <span style={pillStyle}>PHÂN TÍCH CÂU PHÂN LOẠI 8.0 – 9.5+</span>
          <h2 style={{ ...h2Style, marginTop: "0.45rem" }}>
            Giải Chi Tiết {shard.hardestSolutions.length} Câu Khó &amp; Nhiều Thí Sinh Sai Nhất Trong Đề
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {(shard.hardestSolutions || []).map((q, idx) => (
              <div key={q.number || idx} style={trapCardStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.45rem" }}>
                  <span style={{ fontWeight: 800, color: "var(--ds-accent)", fontSize: "0.84rem" }}>
                    Câu {q.number} · {q.sectionLabelVi}
                  </span>
                  <span style={{ fontWeight: 800, color: "var(--ds-danger)", fontSize: "0.8rem" }}>
                    Độ khó IRT: {q.calibratedBand}/10 · Đáp án: ({q.correctAnswer})
                  </span>
                </div>
                {(q.contextSentence || q.stem) && (
                  <p style={{ margin: "0 0 0.55rem", fontWeight: 700, color: "var(--ds-text-heading)", fontSize: "0.94rem", lineHeight: 1.55 }}>
                    {q.contextSentence || q.stem}
                  </p>
                )}
                {Array.isArray(q.utterances) && q.utterances.length > 0 && (
                  <div style={{ marginBottom: "0.55rem", fontSize: "0.86rem", color: "var(--ds-text)" }}>
                    {q.utterances.map((u, uIdx) => (
                      <div key={uIdx}>
                        <strong>{u.label}.</strong> {u.text}
                      </div>
                    ))}
                  </div>
                )}
                {q.microRuleFormulaVi && (
                  <div style={{ fontSize: "0.86rem", color: "var(--ds-text)", marginBottom: "0.3rem" }}>
                    <strong>Công thức áp dụng:</strong> {q.microRuleFormulaVi}
                  </div>
                )}
                {q.explanationVi && (
                  <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.65, whiteSpace: "pre-line" }}>
                    {q.explanationVi}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: "1.25rem", padding: "1.1rem", borderRadius: "13px", backgroundColor: "var(--ds-accent-bg)", border: "1px solid var(--ds-accent-border)" }}>
            <strong style={{ color: "var(--ds-text-heading)", display: "block", marginBottom: "0.35rem" }}>
              Cần xem giải thích đầy đủ cả 40/40 câu kèm bản dịch song ngữ &amp; xuất PDF khổ A4?
            </strong>
            <span style={{ fontSize: "0.88rem", color: "var(--ds-text-secondary)" }}>
              Tài khoản mới được tặng sẵn <strong>200 phút học chủ động VIP miễn phí</strong> (chỉ trừ phút khi đang mở bài).
            </span>
            <div style={{ marginTop: "0.75rem" }}>
              <Link href={`/thpt/tests/${shard.examSlug}`} rel="nofollow" style={primaryBtnStyle}>
                Mở Toàn Bộ 40 Lời Giải X-Ray Ngay →
              </Link>
            </div>
          </div>
        </section>

        <nav aria-label="Đáp án đề tiếp theo" style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
            {prevExam ? (
              <Link href={`/de-thi-thpt/${prevExam.seoSlug}/dap-an`} style={{ color: "var(--ds-accent)", fontWeight: 700, textDecoration: "none", fontSize: "0.88rem" }}>
                ← Đáp án {prevExam.displayTitle}
              </Link>
            ) : <span />}
            {nextExam ? (
              <Link href={`/de-thi-thpt/${nextExam.seoSlug}/dap-an`} style={{ color: "var(--ds-accent)", fontWeight: 700, textDecoration: "none", fontSize: "0.88rem" }}>
                Đáp án {nextExam.displayTitle} →
              </Link>
            ) : null}
          </div>
        </nav>
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "16px",
  padding: "1.4rem 1.5rem",
  boxShadow: "var(--ds-shadow-sm)",
};
const pillStyle = {
  display: "inline-block",
  padding: "0.22rem 0.65rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.73rem",
  fontWeight: 800,
};
const h2Style = { margin: "0 0 0.85rem", fontSize: "1.15rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.65rem 1.15rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 800,
  fontSize: "0.88rem",
  textDecoration: "none",
};
const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.65rem 1.15rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 700,
  fontSize: "0.88rem",
  textDecoration: "none",
};
const ansCellStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "0.55rem 0.8rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
const trapCardStyle = {
  padding: "1rem 1.1rem",
  borderRadius: "13px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
