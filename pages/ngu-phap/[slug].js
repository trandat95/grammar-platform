import dynamic from "next/dynamic";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import InlineMiniQuiz from "../../components/seo/InlineMiniQuiz";
import SeoLessonRichBlocks from "../../components/seo/SeoLessonRichBlocks";
import SafeVisualBox from "../../components/visuals/SafeVisualBox";
import {
  GrammarLessonVisual,
  resolveGrammarLessonVisual,
} from "../../components/visuals/GrammarLessonsVisuals53";
import {
  getAllGrammarLessonSlugs,
  getGrammarLessonBySlug,
} from "../../lib/seo/grammar-loader";

const PrintCheatSheetButton = dynamic(
  () =>
    import("../../components/enhancements/ViralShareAndExport").then(
      (m) => m.PrintCheatSheetButton
    ),
  { ssr: false }
);
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticPaths() {
  const slugs = getAllGrammarLessonSlugs();
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const data = getGrammarLessonBySlug(params.slug);
  if (!data) {
    return { notFound: true };
  }
  return {
    props: data,
  };
}

export default function GrammarLessonSeoPage({
  lesson,
  enrichment,
  miniQuiz,
  faqs,
  relatedConfusablePairs = [],
  prevLesson,
  nextLesson,
  siblingLessons,
}) {
  const pagePath = `/ngu-phap/${lesson.slug}`;
  const breadcrumbs = [
    { name: "Ngữ pháp Tiếng Anh", path: "/ngu-phap" },
    { name: lesson.titleVi, path: pagePath },
  ];

  const metaDescription = `${lesson.titleVi}${lesson.titleEn ? ` (${lesson.titleEn})` : ""}: tổng hợp ${lesson.rules.length || "đầy đủ"} công thức, dấu hiệu nhận biết 5 giây, ${lesson.examples.length || ""} ví dụ song ngữ và bài tập thực hành có lời giải.`.slice(0, 158);

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `${lesson.titleVi}${lesson.titleEn ? ` (${lesson.titleEn})` : ""}`,
      description: metaDescription,
      path: pagePath,
      educationalLevel: `Chương ${lesson.chapterNumber}: ${lesson.chapterTitleVi}`,
    }),
    lesson.isIndexable !== false
      ? buildSpeakableWebPageJsonLd({
          name: lesson.seoTitle || lesson.titleVi,
          description: metaDescription,
          path: pagePath,
        })
      : null,
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`${lesson.seoTitle || `${lesson.titleVi} — Công thức, Cách dùng & Bài tập`} | GrammarPro`}
        description={metaDescription}
        path={pagePath}
        noIndex={lesson.isIndexable === false}
        ogImage={`https://grammarpro.io.vn/api/og?type=grammar&title=${encodeURIComponent(lesson.titleVi)}&sub=${encodeURIComponent(lesson.titleEn || `Chương ${lesson.chapterNumber}: ${lesson.chapterTitleVi}`)}`}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        <header style={cardStyle}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
            <span style={{ ...badgeStyle, marginBottom: 0 }}>
              CHƯƠNG {lesson.chapterNumber} · {lesson.chapterTitleVi.toUpperCase()}
            </span>
          </div>
          <h1 style={h1Style}>
            {lesson.titleVi}
            {lesson.titleEn ? (
              <span style={{ display: "block", fontSize: "1.05rem", fontWeight: 500, color: "var(--ds-text-secondary)", marginTop: "0.3rem" }}>
                {lesson.titleEn}
              </span>
            ) : null}
          </h1>

          {lesson.geoCapsuleVi ? (
            <div
              className="geo-quotable-fact answer-first"
              style={{
                margin: "0.75rem 0 0",
                padding: "0.95rem 1.1rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                backgroundColor: "var(--ds-bg-elevated)",
                borderLeft: "4px solid var(--ds-accent)",
                fontSize: "0.95rem",
                lineHeight: 1.68,
                color: "var(--ds-text)",
              }}
            >
              {lesson.geoCapsuleVi}
            </div>
          ) : (
            <p style={leadStyle}>{lesson.overview}</p>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link
              href={`/?view=study&lessonId=${encodeURIComponent(lesson.id)}`}
              rel="nofollow"
              className="ds-focusable"
              style={primaryCtaStyle}
            >
              Luyện trọn bộ bài tập chuyên đề này
            </Link>
            <Link href="/ngu-phap" className="ds-focusable" style={secondaryCtaStyle}>
              Xem hệ thống Ngữ pháp
            </Link>
            <Link href="/top-loi-ngu-phap-nguoi-viet" className="ds-focusable" style={secondaryCtaStyle}>
              Top 15 Bẫy Ngữ pháp Người Việt Hay Sai
            </Link>
            <SafeVisualBox style={{ display: "inline-flex" }}>
              <PrintCheatSheetButton />
            </SafeVisualBox>
          </div>
        </header>

        <SafeVisualBox style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <GrammarLessonVisual
              lessonId={resolveGrammarLessonVisual(lesson.slug || lesson.titleVi)}
            />
          </div>
        </SafeVisualBox>

        {lesson.cheatSheet && (lesson.cheatSheet.concept || lesson.cheatSheet.signals?.length > 0 || lesson.cheatSheet.examTip) && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Tóm tắt nhanh (Cheat Sheet)</h2>
            {lesson.cheatSheet.concept && (
              <p style={{ margin: "0 0 0.9rem", lineHeight: 1.7, color: "var(--ds-text)" }}>
                <strong>Bản chất:</strong> {lesson.cheatSheet.concept}
              </p>
            )}
            {lesson.cheatSheet.signals && lesson.cheatSheet.signals.length > 0 && (
              <div style={{ marginBottom: "0.9rem" }}>
                <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ds-text-heading)", marginBottom: "0.45rem" }}>
                  Dấu hiệu nhận biết thường gặp:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {lesson.cheatSheet.signals.map((sig, idx) => (
                    <span
                      key={idx}
                      style={{
                        padding: "0.25rem 0.65rem",
                        borderRadius: "9999px",
                        backgroundColor: "var(--ds-bg-elevated)",
                        border: "1px solid var(--ds-border)",
                        fontSize: "0.84rem",
                        color: "var(--ds-text)",
                      }}
                    >
                      {typeof sig === "string" ? sig : sig.text || sig.label || ""}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {lesson.cheatSheet.examTip && (
              <div
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-accent-bg)",
                  border: "1px solid var(--ds-accent-border)",
                  fontSize: "0.9rem",
                  lineHeight: 1.6,
                }}
              >
                <strong>Mẹo tránh bẫy khi thi:</strong> {lesson.cheatSheet.examTip}
              </div>
            )}
          </section>
        )}

        {lesson.rules.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Công thức & Quy tắc trọng tâm ({lesson.rules.length})</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {lesson.rules.map((rule, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "1rem 1.1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                  }}
                >
                  {rule.title && (
                    <h3 style={{ margin: "0 0 0.4rem", fontSize: "1rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                      {idx + 1}. {rule.title}
                    </h3>
                  )}
                  {rule.formula && (
                    <div
                      className="ge-formula-box"
                      style={{
                        margin: "0.45rem 0",
                        padding: "0.65rem 0.9rem",
                        borderRadius: "var(--ds-radius-md, 8px)",
                        backgroundColor: "var(--ds-card)",
                        borderLeft: "4px solid var(--ds-accent)",
                        fontFamily: "monospace",
                        fontSize: "0.92rem",
                        fontWeight: 600,
                        color: "var(--ds-text-heading)",
                        overflowX: "auto",
                      }}
                    >
                      {rule.formula}
                    </div>
                  )}
                  {rule.explanationVi && (
                    <p style={{ margin: "0.35rem 0 0", fontSize: "0.9rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                      {rule.explanationVi}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {lesson.examples.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Ví dụ song ngữ minh họa</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {lesson.examples.map((ex, idx) => (
                <li
                  key={idx}
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: "0.96rem", color: "var(--ds-text-heading)" }}>{ex.en}</div>
                  {ex.vi && (
                    <div style={{ fontSize: "0.88rem", color: "var(--ds-text-secondary)", marginTop: "0.25rem" }}>
                      → {ex.vi}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {Array.isArray(lesson.workedTransformations) && lesson.workedTransformations.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>
              Bài Tập Viết Lại Câu Có Đáp Án Mẫu ({lesson.workedTransformations.length} câu chọn lọc từ ngân hàng 283 câu)
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {lesson.workedTransformations.map((wq, wIdx) => (
                <div
                  key={wq.id || wIdx}
                  style={{
                    padding: "0.9rem 1rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                    Câu {wIdx + 1}: {wq.stem}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "var(--ds-accent)", fontWeight: 700, marginTop: "0.3rem" }}>
                    → Đáp án chuẩn: {Array.isArray(wq.answers) ? wq.answers[0] : ""}
                  </div>
                  {wq.pedagogy?.rule && (
                    <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                      Quy tắc: {wq.pedagogy.rule}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <InlineMiniQuiz questions={miniQuiz} lessonTitle={lesson.titleVi} />

        <SeoLessonRichBlocks enrichment={enrichment} />

        {faqs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Câu hỏi thường gặp về {lesson.titleVi}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {faqs.map((faq, idx) => (
                <div key={idx}>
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

        <nav aria-label="Điều hướng bài học" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
          {prevLesson ? (
            <Link href={`/ngu-phap/${prevLesson.slug}`} className="ds-focusable" style={navCardStyle}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>← Bài trước</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{prevLesson.titleVi}</span>
            </Link>
          ) : <div />}
          {nextLesson && (
            <Link href={`/ngu-phap/${nextLesson.slug}`} className="ds-focusable" style={{ ...navCardStyle, textAlign: "right", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>Bài tiếp theo →</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{nextLesson.titleVi}</span>
            </Link>
          )}
        </nav>

        {relatedConfusablePairs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Cặp từ dễ nhầm thuộc chuyên đề {lesson.titleVi}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.7rem" }}>
              {relatedConfusablePairs.map((cp) => (
                <Link
                  key={cp.slug}
                  href={`/phan-biet/${cp.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.25rem",
                    padding: "0.85rem 1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-accent-bg)",
                    border: "1px solid var(--ds-accent-border)",
                    textDecoration: "none",
                  }}
                >
                  <strong style={{ color: "var(--ds-text-heading)", fontSize: "0.95rem" }}>{cp.label}</strong>
                  <span style={{ fontSize: "0.82rem", color: "var(--ds-accent)", fontWeight: 700 }}>
                    Xem bảng phân biệt 3 giây →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {siblingLessons.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Các bài học khác trong Chương {lesson.chapterNumber}</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
              {siblingLessons.map((sib) => (
                <Link
                  key={sib.slug}
                  href={`/ngu-phap/${sib.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: "44px",
                    padding: "0.45rem 0.9rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    color: "var(--ds-text)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  {sib.titleVi}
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
  marginBottom: "0.6rem",
};

const h1Style = {
  margin: "0 0 0.75rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 1rem",
  fontSize: "1.22rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "0.98rem",
  lineHeight: 1.7,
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
