import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../../components/layout/PublicSeoLayout";
import SeoHead from "../../../components/seo/SeoHead";
import {
  getAllThptExamSeoSlugs,
  getThptExamShardBySeoSlug,
  getUnlockedThptSitemapLimit,
} from "../../../lib/seo/thpt-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
} from "../../../lib/seo/constants";

export async function getStaticPaths() {
  // Pre-render Top 33 priority exams (13 Sở GD 2026 + 20 Exclusive 2027); remaining 48 render via ISR
  const topSlugs = getAllThptExamSeoSlugs(33);
  return {
    paths: topSlugs.map((slug) => ({ params: { slug } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }) {
  const data = getThptExamShardBySeoSlug(params.slug);
  if (!data) return { notFound: true };
  const unlockedLimit = await getUnlockedThptSitemapLimit();
  const isUnlockedInSitemap = data.examRankIndex >= 0 && data.examRankIndex < unlockedLimit;
  return {
    props: {
      ...data,
      isUnlockedInSitemap,
    },
    revalidate: 86400,
  };
}

export default function ThptExamSeoDetailPage({
  shard,
  prevExam,
  nextExam,
  siblingExams = [],
  hasProvinceSilo = false,
  isUnlockedInSitemap = true,
}) {
  const [picked, setPicked] = useState({});
  const pagePath = `/de-thi-thpt/${shard.seoSlug}`;
  const breadcrumbs = [
    { name: "Đề thi thử TN THPT", path: "/de-thi-thpt" },
    ...(hasProvinceSilo
      ? [{ name: `Đề ${shard.provinceName}`, path: `/de-thi-thpt/tinh/${shard.provinceSlug}` }]
      : []),
    { name: shard.displayTitle, path: pagePath },
  ];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: shard.displayTitle,
      description: shard.metaDescription,
      path: pagePath,
      educationalLevel: `Lớp 12 / Tốt nghiệp THPT (${shard.targetBand})`,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(shard.faqs || []),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={shard.seoTitle}
        description={shard.metaDescription}
        path={pagePath}
        noIndex={!isUnlockedInSitemap}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.6rem" }}>
        {/* ABOVE-THE-FOLD ANSWER-FIRST + ACTION CTA */}
        <header style={cardStyle}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.6rem" }}>
            <span style={pillStyle}>NĂM {shard.year} · {shard.provinceName.toUpperCase()}</span>
            <span style={pillStyle}>40 CÂU · 50 PHÚT · {shard.targetBand}</span>
            {shard.hasBilingual && <span style={pillStyle}>SONG NGỮ ANH–VIỆT</span>}
          </div>

          <h1 style={{ margin: "0 0 0.65rem", fontSize: "1.55rem", fontWeight: 900, color: "var(--ds-text-heading)", lineHeight: 1.32 }}>
            {shard.displayTitle}
          </h1>

          <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.65, color: "var(--ds-text)" }}>
            <strong>Tóm tắt cấu trúc đề:</strong> {shard.answerFirstVi}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.15rem" }}>
            <Link href={`/thpt/tests/${shard.examSlug}`} rel="nofollow" style={primaryBtnStyle}>
              Vào Phòng Thi Bấm Giờ 50 Phút →
            </Link>
            <Link href={`/de-thi-thpt/${shard.seoSlug}/dap-an`} style={secondaryBtnStyle}>
              Xem Bảng 40 Đáp Án &amp; 8 Câu Bẫy Khó
            </Link>
          </div>
        </header>

        {/* READING THEMES & SECTION BREAKDOWN */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Chủ Đề Đọc Hiểu &amp; Ma Trận 40 Câu Trong Đề</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
            {(shard.readingThemes || []).map((th, idx) => (
              <span key={idx} style={themeChipStyle}>
                📖 Chủ đề {idx + 1}: {th}
              </span>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.65rem" }}>
            {Object.entries(shard.sectionBreakdown || {}).map(([secKey, cnt]) => (
              <div key={secKey} style={statBoxStyle}>
                <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", fontWeight: 700 }}>{secKey}</div>
                <div style={{ fontSize: "1.05rem", fontWeight: 900, color: "var(--ds-text-heading)", marginTop: "0.15rem" }}>
                  {cnt} câu hỏi
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5 INTERACTIVE SAMPLE QUESTIONS WITH STATIC X-RAY & IRT BAND */}
        <section style={cardStyle}>
          <span style={pillStyle}>TRÍCH ĐOẠN THỰC CHIẾN · SENTENCE X-RAY 5 TẦNG</span>
          <h2 style={{ ...h2Style, marginTop: "0.45rem" }}>
            Làm Thử {shard.sampleQuestions.length} Câu Tiêu Biểu Trong Đề (Kèm Mức Điểm IRT &amp; X-Ray)
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            {(shard.sampleQuestions || []).map((q, qIdx) => {
              const userChoice = picked[q.number];
              const isAnswered = Boolean(userChoice);
              return (
                <div key={q.number || qIdx} style={questionBoxStyle}>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                      Câu {q.number} · {q.sectionLabelVi}
                    </span>
                    <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--ds-text-secondary)" }}>
                      Mức phân loại IRT: {q.calibratedBand}/10
                    </span>
                  </div>

                  {q.contextSentence && (
                    <p style={{ margin: "0 0 0.6rem", fontSize: "0.96rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.6 }}>
                      {q.contextSentence}
                    </p>
                  )}
                  {q.stem && q.stem !== q.contextSentence && (
                    <p style={{ margin: "0 0 0.6rem", fontSize: "0.94rem", fontWeight: 600, color: "var(--ds-text)", lineHeight: 1.55 }}>
                      {q.stem}
                    </p>
                  )}

                  {/* Utterances support for ARRANGEMENT questions */}
                  {Array.isArray(q.utterances) && q.utterances.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", marginBottom: "0.75rem", padding: "0.75rem", borderRadius: "10px", backgroundColor: "var(--ds-card)" }}>
                      {q.utterances.map((u, uIdx) => (
                        <div key={uIdx} style={{ fontSize: "0.88rem", lineHeight: 1.55, color: "var(--ds-text)" }}>
                          <strong>{u.label}.</strong> {u.speaker ? <em>({u.speaker}) </em> : null}
                          {u.text}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interactive 4 options */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.5rem" }}>
                    {["A", "B", "C", "D"].map((optKey) => {
                      const isCorrect = optKey === q.correctAnswer;
                      const isSelected = userChoice === optKey;
                      let borderColor = "var(--ds-border)";
                      if (isAnswered && isCorrect) borderColor = "var(--ds-success)";
                      else if (isAnswered && isSelected && !isCorrect) borderColor = "var(--ds-danger)";
                      return (
                        <button
                          key={optKey}
                          type="button"
                          onClick={() => setPicked((prev) => ({ ...prev, [q.number]: optKey }))}
                          style={{
                            textAlign: "left",
                            padding: "0.6rem 0.8rem",
                            borderRadius: "10px",
                            backgroundColor: "var(--ds-card)",
                            border: `1.5px solid ${borderColor}`,
                            color: "var(--ds-text-heading)",
                            fontSize: "0.88rem",
                            cursor: "pointer",
                          }}
                        >
                          <strong>({optKey})</strong> {q.options[optKey]}
                        </button>
                      );
                    })}
                  </div>

                  {/* Static SSR-Indexable Sentence X-Ray & Pedagogical Explanation */}
                  <details open={isAnswered} style={{ marginTop: "0.75rem", fontSize: "0.87rem", color: "var(--ds-text-secondary)" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 800, color: "var(--ds-accent)" }}>
                      {isAnswered
                        ? userChoice === q.correctAnswer
                          ? `✓ Chính xác! Đáp án (${q.correctAnswer}) — Phân tích X-Ray`
                          : `✕ Chưa đúng (Đáp án chuẩn: ${q.correctAnswer}) — Xem bẫy X-Ray`
                        : "Xem Đáp án, Công thức & Mỏ neo X-Ray"}
                    </summary>
                    <div style={{ marginTop: "0.55rem", display: "flex", flexDirection: "column", gap: "0.4rem", lineHeight: 1.6 }}>
                      <div>
                        <strong>Đáp án đúng: ({q.correctAnswer})</strong>
                        {q.keyClue ? ` · Mỏ neo nhận diện: "${q.keyClue}"` : ""}
                      </div>
                      {q.sentenceXray && (q.sentenceXray.leftAnchor || q.sentenceXray.rightAnchor) && (
                        <div style={xrayStripStyle}>
                          {q.sentenceXray.leftAnchor && (
                            <span>
                              [{q.sentenceXray.leftBadge || "TRƯỚC"}: <strong>{q.sentenceXray.leftAnchor}</strong>] →{" "}
                            </span>
                          )}
                          <strong style={{ color: "var(--ds-accent)" }}>[{q.sentenceXray.blankSlot || q.correctAnswer}]</strong>
                          {q.sentenceXray.rightAnchor && (
                            <span>
                              {" "}→ [{q.sentenceXray.rightBadge || "SAU"}: <strong>{q.sentenceXray.rightAnchor}</strong>]
                            </span>
                          )}
                          {q.sentenceXray.requiredRole && (
                            <span> · Vai trò cần điền: <strong>{q.sentenceXray.requiredRole}</strong></span>
                          )}
                        </div>
                      )}
                      {q.microRuleFormulaVi && (
                        <div>
                          <strong>Công thức cốt lõi:</strong> {q.microRuleFormulaVi}
                        </div>
                      )}
                      {q.commonTrapWarningVi && (
                        <div style={{ color: "var(--ds-danger)" }}>
                          <strong>⚠️ Cảnh báo bẫy hay sai:</strong> {q.commonTrapWarningVi}
                        </div>
                      )}
                      {q.explanationVi && (
                        <div style={{ whiteSpace: "pre-line", lineHeight: 1.65 }}>{q.explanationVi}</div>
                      )}
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        </section>

        {/* INTERNAL LINK GRAPH: GRAMMAR, VOCAB & DRILLS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Kiến Thức Ngữ Pháp, Từ Vựng &amp; Dạng Bài Trọng Tâm Trong Đề Này</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
            {(shard.relatedGrammarLessons || []).map((ls) => (
              <Link key={ls.slug} href={`/ngu-phap/${ls.slug}`} style={linkPillStyle}>
                📚 {ls.titleVi} ({ls.questionCountInExam} câu)
              </Link>
            ))}
            {(shard.relatedDrills || []).map((dr) => (
              <Link key={dr.seoSlug} href={`/luyen-thi-thpt/${dr.seoSlug}`} style={linkPillStyle}>
                🎯 {dr.shortLabel}
              </Link>
            ))}
            {(shard.relatedVocabWords || []).map((vw) => (
              <Link key={vw.slug} href={`/tu-vung-toeic/${vw.slug}`} style={linkPillStyle}>
                🔤 {vw.word}: {vw.meaningVi}
              </Link>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Câu Hỏi Thường Gặp Về Đề Thi Này</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {(shard.faqs || []).map((f, idx) => (
              <div key={idx} style={questionBoxStyle}>
                <h3 style={{ margin: "0 0 0.3rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                  {f.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.6, color: "var(--ds-text-secondary)" }}>{f.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SIBLING & PREV/NEXT NAVIGATION */}
        <nav aria-label="Đề thi liên quan" style={cardStyle}>
          <h2 style={h2Style}>Luyện Tiếp Các Đề Thi Thử THPT Cùng Nhóm</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {siblingExams.map((sib) => (
              <Link key={sib.seoSlug} href={`/de-thi-thpt/${sib.seoSlug}`} style={{ color: "var(--ds-accent)", fontWeight: 700, textDecoration: "none", fontSize: "0.9rem" }}>
                → {sib.displayTitle} ({sib.targetBand})
              </Link>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginTop: "1rem", paddingTop: "0.9rem", borderTop: "1px solid var(--ds-border)" }}>
            {prevExam ? (
              <Link href={`/de-thi-thpt/${prevExam.seoSlug}`} style={{ color: "var(--ds-text-heading)", fontWeight: 700, textDecoration: "none", fontSize: "0.88rem" }}>
                ← {prevExam.displayTitle}
              </Link>
            ) : <span />}
            {nextExam ? (
              <Link href={`/de-thi-thpt/${nextExam.seoSlug}`} style={{ color: "var(--ds-text-heading)", fontWeight: 700, textDecoration: "none", fontSize: "0.88rem" }}>
                {nextExam.displayTitle} →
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
const h2Style = { margin: "0 0 0.85rem", fontSize: "1.16rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.65rem 1.15rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 800,
  fontSize: "0.9rem",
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
  fontSize: "0.9rem",
  textDecoration: "none",
};
const themeChipStyle = {
  padding: "0.35rem 0.75rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  fontSize: "0.84rem",
  fontWeight: 600,
  color: "var(--ds-text-heading)",
};
const statBoxStyle = {
  padding: "0.75rem 0.95rem",
  borderRadius: "11px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
const questionBoxStyle = {
  padding: "1rem 1.1rem",
  borderRadius: "13px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
const xrayStripStyle = {
  padding: "0.55rem 0.75rem",
  borderRadius: "9px",
  backgroundColor: "var(--ds-card)",
  border: "1px dashed var(--ds-accent-border)",
  fontSize: "0.83rem",
  color: "var(--ds-text-heading)",
};
const linkPillStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.45rem 0.85rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontSize: "0.84rem",
  fontWeight: 700,
  textDecoration: "none",
};
