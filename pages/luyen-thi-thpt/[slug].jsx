import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import { getAllThptDrillSlugs, getThptDrillBySlug } from "../../lib/seo/thpt-loader";
import { getClusterBlogArticles } from "../../lib/seo/blog-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticPaths() {
  const slugs = getAllThptDrillSlugs();
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const data = getThptDrillBySlug(params.slug);
  if (!data) return { notFound: true };
  const thptArticles = await getClusterBlogArticles("thpt_exam_hub", 3);
  return {
    props: {
      ...data,
      thptArticles,
    },
    revalidate: 86400,
  };
}

export default function ThptDrillGuideSeoPage({ drill, otherDrills = [], thptArticles = [] }) {
  const [picked, setPicked] = useState({});
  const pagePath = `/luyen-thi-thpt/${drill.seoSlug}`;
  const breadcrumbs = [
    { name: "Đề thi thử TN THPT", path: "/de-thi-thpt" },
    { name: drill.shortLabel, path: pagePath },
  ];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: drill.title,
      description: drill.metaDescription,
      path: pagePath,
      educationalLevel: "Lớp 12 / Tốt nghiệp THPT (Cấu trúc mới 2027)",
    }),
    buildSpeakableWebPageJsonLd({
      name: drill.title,
      description: drill.metaDescription,
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(drill.faqs || []),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead title={drill.title} description={drill.metaDescription} path={pagePath} jsonLd={jsonLd} />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.6rem" }}>
        <header style={cardStyle}>
          <span style={pillStyle}>CHUYÊN ĐỀ DẠNG BÀI MỚI Cấu trúc mới 2027 · {drill.totalQuestionsInPack} CÂU</span>
          <h1 style={{ margin: "0.5rem 0 0.65rem", fontSize: "1.55rem", fontWeight: 900, color: "var(--ds-text-heading)", lineHeight: 1.32 }}>
            {drill.title}
          </h1>
          <p style={{ margin: "0 0 0.7rem", fontSize: "0.94rem", color: "var(--ds-accent)", fontWeight: 700 }}>
            Tỷ trọng trong đề thi: {drill.examWeightVi}
          </p>
          <div className="geo-quotable-fact answer-first" style={formulaBoxStyle}>
            <strong>Công thức cốt lõi 5 giây ({drill.shortLabel}):</strong> {drill.formulaSummaryVi}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.15rem" }}>
            <Link href={`/thpt/practice/${drill.drillId}`} rel="nofollow" style={primaryBtnStyle}>
              Luyện Trọn Bộ {drill.totalQuestionsInPack} Câu Dạng Này →
            </Link>
            <Link href={`/ngu-phap/${drill.relatedLessonSlug}`} style={secondaryBtnStyle}>
              Ôn Lý Thuyết Ngữ Pháp Nền Tảng
            </Link>
          </div>
        </header>

        {/* 3-STEP SOLVING STRATEGY */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Quy Trình 3 Bước Xử Lý Nhanh Không Mất Điểm Oan</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            {(drill.solvingStepsVi || []).map((step, idx) => (
              <div key={idx} style={boxStyle}>
                <div style={{ fontSize: "0.93rem", lineHeight: 1.6, color: "var(--ds-text-heading)", fontWeight: 600 }}>
                  {step}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3 INTERACTIVE MINI-QUIZ QUESTIONS */}
        <section style={cardStyle}>
          <span style={pillStyle}>MINI-QUIZ TƯƠNG TÁC · CHẤM ĐIỂM TỨC THÌ</span>
          <h2 style={{ ...h2Style, marginTop: "0.45rem" }}>
            Thực Chiến 3 Câu Mẫu Chuẩn Đề Minh Họa Mới
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {(drill.sampleQuestions || []).map((q, idx) => {
              const key = idx + 1;
              const choice = picked[key];
              return (
                <div key={key} style={boxStyle}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--ds-accent)", marginBottom: "0.4rem" }}>
                    Bài tập mẫu #{key} · Band IRT {q.calibratedBand}/10
                  </div>
                  {(q.contextSentence || q.stem) && (
                    <p style={{ margin: "0 0 0.6rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                      {q.contextSentence || q.stem}
                    </p>
                  )}
                  {Array.isArray(q.utterances) && q.utterances.length > 0 && (
                    <div style={{ marginBottom: "0.65rem", padding: "0.7rem", borderRadius: "10px", backgroundColor: "var(--ds-card)", fontSize: "0.88rem", lineHeight: 1.55 }}>
                      {q.utterances.map((u, uIdx) => (
                        <div key={uIdx}>
                          <strong>{u.label}.</strong> {u.speaker ? <em>({u.speaker}) </em> : null}
                          {u.text}
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.45rem" }}>
                    {["A", "B", "C", "D"].map((optKey) => (
                      <button
                        key={optKey}
                        type="button"
                        onClick={() => setPicked((p) => ({ ...p, [key]: optKey }))}
                        style={{
                          textAlign: "left",
                          padding: "0.55rem 0.8rem",
                          borderRadius: "10px",
                          backgroundColor: "var(--ds-card)",
                          border: `1.5px solid ${
                            choice
                              ? optKey === q.correctAnswer
                                ? "var(--ds-success)"
                                : choice === optKey
                                ? "var(--ds-danger)"
                                : "var(--ds-border)"
                              : "var(--ds-border)"
                          }`,
                          color: "var(--ds-text-heading)",
                          fontSize: "0.87rem",
                          cursor: "pointer",
                        }}
                      >
                        <strong>({optKey})</strong> {q.options[optKey]}
                      </button>
                    ))}
                  </div>
                  <details open={Boolean(choice)} style={{ marginTop: "0.65rem", fontSize: "0.86rem", color: "var(--ds-text-secondary)" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 800, color: "var(--ds-accent)" }}>
                      Xem đáp án &amp; giải thích X-Ray
                    </summary>
                    <div style={{ marginTop: "0.45rem", lineHeight: 1.6 }}>
                      <strong>Đáp án đúng: ({q.correctAnswer})</strong>
                      {q.explanationVi && <div style={{ marginTop: "0.25rem" }}>{q.explanationVi}</div>}
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2-Way Reverse Silo: Related THPT Pillar Guides */}
        {thptArticles.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Bài Viết Chiến Thuật Ôn Thi THPT Liên Quan</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
              {thptArticles.map((art) => (
                <Link key={art.slug} href={`/bai-viet/${art.slug}`} style={{ ...boxStyle, textDecoration: "none", display: "block" }}>
                  <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)" }}>{art.category}</div>
                  <div style={{ fontSize: "0.93rem", fontWeight: 800, color: "var(--ds-text-heading)", marginTop: "0.2rem", lineHeight: 1.45 }}>
                    {art.title}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* OTHER DRILLS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Luyện Tiếp Các Dạng Bài Trọng Tâm Khác</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
            {otherDrills.map((od) => (
              <Link key={od.seoSlug} href={`/luyen-thi-thpt/${od.seoSlug}`} style={secondaryBtnStyle}>
                {od.shortLabel} ({od.totalQuestionsInPack} câu)
              </Link>
            ))}
            <Link href="/de-thi-thpt" style={secondaryBtnStyle}>
              ← Kho 81 Đề Thi Thử THPT
            </Link>
          </div>
        </section>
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
const formulaBoxStyle = {
  padding: "0.85rem 1rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px dashed var(--ds-accent-border)",
  fontSize: "0.91rem",
  lineHeight: 1.6,
  color: "var(--ds-text-heading)",
};
const boxStyle = {
  padding: "0.95rem 1.05rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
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
  padding: "0.55rem 1rem",
  borderRadius: "11px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 700,
  fontSize: "0.86rem",
  textDecoration: "none",
};
