import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import { getVocabHubData } from "../../lib/seo/vocab-loader";
import { buildBreadcrumbJsonLd, buildLearningResourceJsonLd } from "../../lib/seo/constants";

export async function getStaticProps() {
  const hub = getVocabHubData();
  return {
    props: { hub },
  };
}

export default function TuVungToeicHubPage({ hub }) {
  const [query, setQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState("ALL");
  const norm = query.trim().toLowerCase();

  const filteredModules = (hub.modules || [])
    .filter((m) => selectedModule === "ALL" || m.moduleId === selectedModule)
    .map((m) => {
      if (!norm) return m;
      const topics = m.topics
        .map((t) => ({
          ...t,
          words: t.words.filter(
            (w) =>
              w.word.toLowerCase().includes(norm) ||
              w.meaningVi.toLowerCase().includes(norm) ||
              t.topicNameVi.toLowerCase().includes(norm)
          ),
        }))
        .filter((t) => t.words.length > 0);
      return { ...m, topics };
    })
    .filter((m) => m.topics.length > 0);

  const breadcrumbs = [{ name: "1.000 Từ vựng TOEIC", path: "/tu-vung-toeic" }];
  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "1.000 Từ vựng Tiếng Anh Công sở & Luyện thi TOEIC (FSRS-4.5)",
      description:
        "Trọn bộ 1.000 từ vựng tiếng Anh công sở và luyện thi TOEIC chia theo 10 nhóm chủ đề lớn và 50 chủ điểm nhỏ, kèm phiên âm IPA, collocation, ví dụ song ngữ và bài điền từ.",
      path: "/tu-vung-toeic",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="1.000 Từ vựng TOEIC & Tiếng Anh Công sở (50 Chủ đề) | GrammarPro"
        description="Tra cứu và học 1.000 từ vựng TOEIC cốt lõi chia theo 10 nhóm và 50 chủ đề: phiên âm IPA, nghĩa tiếng Việt, cụm từ đi kèm (collocation), ví dụ song ngữ và ôn giãn cách FSRS-4.5."
        path="/tu-vung-toeic"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>
            {hub.totalWords} TỪ VỰNG · {hub.totalModules} NHÓM · {hub.totalTopics} CHỦ ĐỀ
          </span>
          <h1 style={h1Style}>1.000 Từ vựng Tiếng Anh Công sở & Luyện thi TOEIC</h1>
          <p style={leadStyle}>
            Mỗi từ vựng có phiên âm IPA, nghĩa sát ngữ cảnh công sở, collocation, câu ví dụ song ngữ và bài điền từ tự kiểm tra ngay trên trang — hỗ trợ lưu vào bộ Flashcard FSRS-4.5 để ôn đúng lúc sắp quên.
          </p>

          <div style={{ marginTop: "1.25rem", display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm từ vựng tiếng Anh, nghĩa tiếng Việt hoặc chủ đề..."
              aria-label="Tìm kiếm từ vựng TOEIC"
              className="ds-focusable"
              style={{
                flex: "1 1 260px",
                minHeight: "44px",
                padding: "0.55rem 0.9rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                border: "1px solid var(--ds-border)",
                backgroundColor: "var(--ds-bg-elevated)",
                color: "var(--ds-text)",
                fontSize: "0.95rem",
              }}
            />
            <Link href="/toeic/flashcards" className="ds-focusable" style={primaryCtaStyle}>
              Mở bộ Flashcard FSRS-4.5
            </Link>
          </div>

          <div style={{ marginTop: "1rem", display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            <button
              type="button"
              onClick={() => setSelectedModule("ALL")}
              className="ds-focusable"
              style={selectedModule === "ALL" ? chipActiveStyle : chipStyle}
            >
              Tất cả ({hub.totalModules})
            </button>
            {hub.modules.map((m) => (
              <button
                key={m.moduleId}
                type="button"
                onClick={() => setSelectedModule(m.moduleId)}
                className="ds-focusable"
                style={selectedModule === m.moduleId ? chipActiveStyle : chipStyle}
              >
                {m.moduleId}: {m.moduleNameVi}
              </button>
            ))}
          </div>
        </header>

        {filteredModules.map((mod) => (
          <section key={mod.moduleId} style={cardStyle}>
            <span style={badgeStyle}>
              {mod.moduleId} · {mod.wordCount} TỪ
            </span>
            <h2 style={h2Style}>
              {mod.moduleNameVi}
              {mod.moduleNameEn ? (
                <span style={{ fontWeight: 500, fontSize: "0.95rem", color: "var(--ds-text-secondary)", marginLeft: "0.5rem" }}>
                  ({mod.moduleNameEn})
                </span>
              ) : null}
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginTop: "1rem" }}>
              {mod.topics.map((topic) => (
                <div key={topic.topicId}>
                  <h3 style={{ margin: "0 0 0.6rem", fontSize: "1rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                    {topic.topicNameVi}
                    {topic.topicNameEn ? (
                      <span style={{ fontWeight: 500, fontSize: "0.85rem", color: "var(--ds-text-secondary)", marginLeft: "0.4rem" }}>
                        · {topic.topicNameEn}
                      </span>
                    ) : null}
                  </h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {topic.words.map((w) => (
                      <Link
                        key={w.slug}
                        href={`/tu-vung-toeic/${w.slug}`}
                        className="ds-focusable"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          minHeight: "40px",
                          padding: "0.35rem 0.75rem",
                          borderRadius: "var(--ds-radius-md, 8px)",
                          backgroundColor: "var(--ds-bg-elevated)",
                          border: "1px solid var(--ds-border)",
                          textDecoration: "none",
                          fontSize: "0.88rem",
                          color: "var(--ds-text)",
                        }}
                      >
                        <strong style={{ color: "var(--ds-text-heading)" }}>{w.word}</strong>
                        {w.partOfSpeech && (
                          <span style={{ fontSize: "0.78rem", color: "var(--ds-accent)" }}>{w.partOfSpeech}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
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
  margin: 0,
  fontSize: "1.2rem",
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
  padding: "0.6rem 1.2rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.875rem",
  textDecoration: "none",
};

const chipStyle = {
  minHeight: "36px",
  padding: "0.3rem 0.7rem",
  borderRadius: "9999px",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text)",
  fontSize: "0.8rem",
  fontWeight: 600,
  cursor: "pointer",
};

const chipActiveStyle = {
  ...chipStyle,
  border: "1px solid var(--ds-accent)",
  backgroundColor: "var(--ds-accent-bg)",
  color: "var(--ds-accent)",
};
