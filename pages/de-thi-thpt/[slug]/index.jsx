import { useState } from "react";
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
  // Pre-render all 58 indexable unique real & flagship 2027 exams; remaining render via ISR
  const topSlugs = getAllThptExamSeoSlugs(null, { indexableOnly: true });
  return {
    paths: topSlugs.map((slug) => ({ params: { slug } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }) {
  const data = getThptExamShardBySeoSlug(params.slug);
  if (!data) return { notFound: true };
  const sampleNums = new Set((data.shard.sampleQuestions || []).map((q) => q.number));
  const extraHighlights = (data.shard.hardestSolutions || [])
    .filter((q) => !sampleNums.has(q.number) && (q.contextSentence || q.stem))
    .slice(0, 3)
    .map((q) => ({
      number: q.number,
      calibratedBand: q.calibratedBand,
      correctAnswer: q.correctAnswer,
      excerpt: q.contextSentence || q.stem,
      keyClue: q.keyClue || "",
    }));
  const { answerKey, hardestSolutions, ...slimShard } = data.shard;
  return {
    props: {
      ...data,
      shard: {
        ...slimShard,
        extraHighlights,
      },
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
    buildSpeakableWebPageJsonLd({
      name: shard.displayTitle,
      description: shard.metaDescription,
      path: pagePath,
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
        noIndex={!shard.isIndexable}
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

          <p className="geo-quotable-fact answer-first" style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.65, color: "var(--ds-text)" }}>
            <strong>Tóm tắt đề thi:</strong> {shard.geoCapsuleVi || shard.answerFirstVi}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.15rem" }}>
            <Link href={`/thpt/tests/${shard.examSlug}`} rel="nofollow" style={primaryBtnStyle}>
              Bấm Giờ Làm Đề 50 Phút →
            </Link>
            <Link href={`/de-thi-thpt/${shard.seoSlug}/dap-an`} style={secondaryBtnStyle}>
              Bảng 40 Đáp Án &amp; 8 Câu Phân Loại
            </Link>
          </div>
        </header>

        {/* READING THEMES & SECTION BREAKDOWN */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Chủ Đề Văn Bản &amp; Phân Bổ 40 Câu — {shard.provinceName} ({shard.year})</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
            {(shard.readingThemes || []).map((th, idx) => (
              <span key={idx} style={themeChipStyle}>
                📖 Văn bản {idx + 1}: {th}
              </span>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.65rem" }}>
            {(shard.sectionBreakdownVi || []).map((sec) => (
              <div key={sec.key} style={statBoxStyle}>
                <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", fontWeight: 700 }}>{sec.labelVi}</div>
                <div style={{ fontSize: "1.05rem", fontWeight: 900, color: "var(--ds-text-heading)", marginTop: "0.15rem" }}>
                  {sec.count} câu ({(sec.count * 0.25).toFixed(2).replace(/\.00$/, "")} điểm)
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5 INTERACTIVE SAMPLE QUESTIONS WITH STATIC X-RAY & IRT BAND */}
        <section style={cardStyle}>
          <span style={pillStyle}>TRÍCH ĐOẠN THỰC CHIẾN · IRT &amp; X-RAY</span>
          <h2 style={{ ...h2Style, marginTop: "0.45rem" }}>
            {shard.sampleQuestions.length} Câu Tiêu Biểu Trích Từ {shard.displayTitle}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            {(shard.sampleQuestions || []).map((q, qIdx) => {
              const userChoice = picked[q.number];
              const isAnswered = Boolean(userChoice);
              return (
                <div key={q.number || qIdx} style={questionBoxStyle}>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                      Câu {q.number} · {q.topicNameVi || q.sectionLabelVi}
                    </span>
                    <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--ds-text-secondary)" }}>
                      IRT {q.calibratedBand}/10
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
                        : `Giải thích Câu ${q.number}`}
                    </summary>
                    <div style={{ marginTop: "0.55rem", display: "flex", flexDirection: "column", gap: "0.4rem", lineHeight: 1.6 }}>
                      <div>
                        <strong>({q.correctAnswer})</strong>
                        {q.keyClue ? ` — "${q.keyClue}"` : ""}
                      </div>
                      {q.sentenceXray && (q.sentenceXray.leftAnchor || q.sentenceXray.rightAnchor) && (
                        <div style={xrayStripStyle}>
                          {q.sentenceXray.leftAnchor ? <span><strong>{q.sentenceXray.leftAnchor}</strong> → </span> : null}
                          <strong style={{ color: "var(--ds-accent)" }}>[{q.sentenceXray.blankSlot || q.correctAnswer}]</strong>
                          {q.sentenceXray.rightAnchor ? <span> → <strong>{q.sentenceXray.rightAnchor}</strong></span> : null}
                          {q.sentenceXray.requiredRole ? <span> ({q.sentenceXray.requiredRole})</span> : null}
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

          {Array.isArray(shard.extraHighlights) && shard.extraHighlights.length > 0 && (
            <div style={{ marginTop: "1rem", paddingTop: "0.9rem", borderTop: "1px solid var(--ds-border)" }}>
              <div style={{ fontSize: "0.86rem", fontWeight: 800, color: "var(--ds-text-heading)", marginBottom: "0.5rem" }}>
                Điểm nhấn phân loại 8.5+ khác trong {shard.displayTitle}:
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                {shard.extraHighlights.map((hl) => (
                  <div key={hl.number} style={{ fontSize: "0.85rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                    <strong style={{ color: "var(--ds-accent)" }}>Câu {hl.number} (IRT {hl.calibratedBand}/10 · {hl.correctAnswer}):</strong>{" "}
                    {hl.excerpt}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* INTERNAL LINK GRAPH: GRAMMAR, VOCAB & DRILLS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Chuyên Đề Ngữ Pháp &amp; Từ Vựng Xuất Hiện Trong Đề</h2>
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
            {(shard.relatedVocabWords || []).map((vw) =>
              vw.isIndexable ? (
                <Link key={vw.slug} href={`/tu-vung-toeic/${vw.slug}`} style={linkPillStyle}>
                  🔤 {vw.word}: {vw.meaningVi}
                </Link>
              ) : (
                <span key={vw.slug} style={linkPillStyle}>
                  🔤 {vw.word}: {vw.meaningVi}
                </span>
              )
            )}
            <Link href="/thong-ke-de-thi-tieng-anh-thpt" style={linkPillStyle}>
              📊 Thống kê Ma trận 81 Đề THPT 2027
            </Link>
          </div>
        </section>

        {/* FAQs */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Giải Đáp Về {shard.displayTitle}</h2>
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
