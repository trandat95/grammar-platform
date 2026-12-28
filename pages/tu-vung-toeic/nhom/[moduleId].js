import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../../components/layout/PublicSeoLayout";
import SeoHead from "../../../components/seo/SeoHead";
import {
  getAllVocabModuleSlugs,
  getVocabModuleBySlug,
} from "../../../lib/seo/vocab-loader";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
} from "../../../lib/seo/constants";

export async function getStaticPaths() {
  const slugs = getAllVocabModuleSlugs();
  return {
    paths: slugs.map((moduleId) => ({ params: { moduleId } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const data = getVocabModuleBySlug(params.moduleId);
  if (!data) return { notFound: true };
  return { props: data };
}

export default function VocabModuleSiloPage({ moduleData, prevMod, nextMod }) {
  const [query, setQuery] = useState("");
  const [hideMeaning, setHideMeaning] = useState(false);
  const norm = query.trim().toLowerCase();

  const filteredTopics = (moduleData.topics || [])
    .map((t) => ({
      ...t,
      words: norm
        ? t.words.filter(
            (w) =>
              w.word.toLowerCase().includes(norm) ||
              w.meaningVi.toLowerCase().includes(norm)
          )
        : t.words,
    }))
    .filter((t) => t.words.length > 0);

  const pagePath = `/tu-vung-toeic/nhom/${moduleData.slug}`;
  const breadcrumbs = [
    { name: "1.919 Từ vựng TOEIC", path: "/tu-vung-toeic" },
    { name: `${moduleData.moduleId}: ${moduleData.moduleNameVi}`, path: pagePath },
  ];

  const metaDescription = `Trọn bộ ${moduleData.wordCount} từ vựng TOEIC nhóm ${moduleData.moduleNameVi} (${moduleData.topics.length} chủ đề): phiên âm IPA, nghĩa tiếng Việt, collocation và ví dụ song ngữ.`;

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `${moduleData.wordCount} Từ vựng TOEIC: ${moduleData.moduleNameVi}`,
      description: metaDescription,
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`Từ vựng TOEIC: ${moduleData.moduleNameVi} | GrammarPro`}
        description={metaDescription}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>
            NHÓM {moduleData.moduleId} · {moduleData.wordCount} TỪ VỰNG · {moduleData.topics.length} CHỦ ĐỀ
          </span>
          <h1 style={h1Style}>
            Từ vựng TOEIC: {moduleData.moduleNameVi}
            {moduleData.moduleNameEn ? (
              <span style={{ display: "block", fontSize: "1rem", fontWeight: 500, color: "var(--ds-text-secondary)", marginTop: "0.25rem" }}>
                {moduleData.moduleNameEn}
              </span>
            ) : null}
          </h1>

          <div style={{ marginTop: "1rem", display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Lọc nhanh trong ${moduleData.wordCount} từ nhóm ${moduleData.moduleId}...`}
              aria-label="Lọc từ vựng trong nhóm"
              className="ds-focusable"
              style={{
                flex: "1 1 240px",
                minHeight: "44px",
                padding: "0.5rem 0.85rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                border: "1px solid var(--ds-border)",
                backgroundColor: "var(--ds-bg-elevated)",
                color: "var(--ds-text)",
                fontSize: "0.95rem",
              }}
            />
            <button
              type="button"
              onClick={() => setHideMeaning((prev) => !prev)}
              className="ds-focusable"
              aria-pressed={hideMeaning}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "44px",
                padding: "0.55rem 0.95rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                backgroundColor: hideMeaning ? "var(--ds-accent-bg)" : "var(--ds-bg-subtle)",
                border: hideMeaning ? "1px solid var(--ds-accent-border)" : "1px solid var(--ds-border)",
                color: hideMeaning ? "var(--ds-accent)" : "var(--ds-text-heading)",
                fontWeight: 700,
                fontSize: "0.86rem",
                cursor: "pointer",
              }}
            >
              {hideMeaning ? "Hiện nghĩa tiếng Việt" : "Tự dò: Ẩn nghĩa"}
            </button>
            <Link href="/toeic/flashcards" rel="nofollow" className="ds-focusable" style={primaryCtaStyle}>
              Ôn nhóm này bằng FSRS-4.5
            </Link>
          </div>
        </header>

        {filteredTopics.map((topic) => (
          <section key={topic.topicId} style={cardStyle}>
            <h2 style={h2Style}>
              {topic.topicNameVi}
              {topic.topicNameEn ? (
                <span style={{ fontWeight: 500, fontSize: "0.9rem", color: "var(--ds-text-secondary)", marginLeft: "0.45rem" }}>
                  ({topic.topicNameEn})
                </span>
              ) : null}
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "0.65rem",
                marginTop: "0.85rem",
              }}
            >
              {topic.words.map((w) => {
                const boxStyle = {
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.2rem",
                  padding: "0.75rem 0.9rem",
                  borderRadius: "var(--ds-radius-md, 8px)",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                  textDecoration: "none",
                };
                const inner = (
                  <>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "0.4rem" }}>
                      <strong style={{ color: "var(--ds-text-heading)", fontSize: "0.95rem" }}>{w.word}</strong>
                      {w.partOfSpeech && (
                        <span style={{ fontSize: "0.76rem", color: "var(--ds-accent)", fontWeight: 600 }}>
                          {w.partOfSpeech}
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--ds-text-secondary)",
                        lineHeight: 1.4,
                        filter: hideMeaning ? "blur(5px)" : "none",
                        userSelect: hideMeaning ? "none" : "auto",
                        transition: "filter 0.15s ease",
                      }}
                    >
                      {w.meaningVi}
                    </span>
                  </>
                );
                return w.isIndexable ? (
                  <Link
                    key={w.slug}
                    href={`/tu-vung-toeic/${w.slug}`}
                    className="ds-focusable"
                    style={boxStyle}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div key={w.slug} style={boxStyle}>
                    {inner}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <nav aria-label="Điều hướng nhóm từ vựng" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
          {prevMod ? (
            <Link href={`/tu-vung-toeic/nhom/${prevMod.slug}`} className="ds-focusable" style={navCardStyle}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>← Nhóm trước</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{prevMod.name}</span>
            </Link>
          ) : <div />}
          {nextMod && (
            <Link href={`/tu-vung-toeic/nhom/${nextMod.slug}`} className="ds-focusable" style={{ ...navCardStyle, textAlign: "right", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>Nhóm tiếp theo →</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{nextMod.name}</span>
            </Link>
          )}
        </nav>
      </div>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.5rem",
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
  marginBottom: "0.5rem",
};

const h1Style = {
  margin: 0,
  fontSize: "clamp(1.55rem, 3vw, 2.05rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: 0,
  fontSize: "1.12rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const primaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1.2rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.875rem",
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
