import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import ClusterSpokesStrip from "../../components/seo/ClusterSpokesStrip";
import { getVocabHubSummary } from "../../lib/seo/vocab-loader";
import { getClusterBlogArticles } from "../../lib/seo/blog-loader";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticProps() {
  const hub = getVocabHubSummary();
  const articles = await getClusterBlogArticles("vocab_hub", 6);
  const clusterLinks = articles.map((a) => ({
    href: `/bai-viet/${a.slug}`,
    label: a.title,
    tag: a.category || "Phương pháp từ vựng",
  }));
  return {
    props: { hub, clusterLinks },
    revalidate: 86400,
  };
}

export default function TuVungToeicHubPage({ hub, clusterLinks = [] }) {
  const totalWordsLabel = (hub.totalWords || 1919).toLocaleString("vi-VN");
  const totalModules = hub.totalModules || 12;
  const totalTopics = hub.totalTopics || 59;
  const breadcrumbs = [{ name: `${totalWordsLabel} Từ vựng TOEIC`, path: "/tu-vung-toeic" }];
  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `${totalWordsLabel} Từ vựng Tiếng Anh Công sở & Luyện thi TOEIC 2027 (${totalModules} Nhóm)`,
      description: `Học ${totalWordsLabel} từ vựng TOEIC 2027 cốt lõi chia theo ${totalModules} nhóm và ${totalTopics} chủ đề: IPA Mỹ, bẫy giới từ, họ từ và ôn giãn cách FSRS-4.5.`,
      path: "/tu-vung-toeic",
    }),
    buildSpeakableWebPageJsonLd({
      name: `${totalWordsLabel} Từ vựng Tiếng Anh Công sở & TOEIC 2027`,
      description: `Kho ${totalWordsLabel} từ vựng TOEIC chuẩn hóa IPA Mỹ chia ${totalModules} nhóm và ${totalTopics} chủ đề công sở kèm bẫy giới từ, Word Family và câu hỏi Part 5.`,
      path: "/tu-vung-toeic",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`${totalWordsLabel} Từ vựng TOEIC (${totalModules} Nhóm · ${totalTopics} Chủ đề) | GrammarPro`}
        description={`Học ${totalWordsLabel} từ vựng TOEIC 2026 & New TOEIC 2027 chia theo ${totalModules} nhóm và ${totalTopics} chủ đề: phiên âm IPA, nghĩa sát ngữ cảnh, collocation, ví dụ song ngữ và ôn giãn cách FSRS-4.5.`}
        path="/tu-vung-toeic"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>
            {totalWordsLabel} TỪ VỰNG · {totalModules} NHÓM · {totalTopics} CHỦ ĐỀ
          </span>
          <h1 style={h1Style}>{totalWordsLabel} Từ vựng Tiếng Anh Công sở &amp; Luyện thi TOEIC</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>
            <strong>Kho {totalWordsLabel} từ vựng TOEIC:</strong> Phân bổ thành <strong>{totalModules} nhóm ({totalTopics} chủ đề giao tiếp &amp; công sở thực tế)</strong> với 100% phiên âm IPA Mỹ, cụm từ đi kèm giới từ (collocations), bảng họ từ loại (Word Family) và bài tập điền từ Part 5 tự kiểm tra miễn phí.
          </p>

          <div style={{ marginTop: "1.25rem", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <Link href="/toeic/flashcards" rel="nofollow" className="ds-focusable" style={primaryCtaStyle}>
              Mở bộ Flashcard FSRS-4.5
            </Link>
            <Link href="/ngu-phap" className="ds-focusable" style={secondaryCtaStyle}>
              Xem 53 Bài Ngữ pháp
            </Link>
            <Link href="/nghe-chep-chinh-ta" className="ds-focusable" style={secondaryCtaStyle}>
              Nghe Chép Chính Tả
            </Link>
          </div>
        </header>

        <section
          aria-label={`${totalModules} nhóm chủ đề từ vựng TOEIC`}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "1rem",
          }}
        >
          {hub.modules.map((mod) => (
            <div key={mod.moduleId} style={cardStyle}>
              <span style={badgeStyle}>
                {mod.moduleId} · {mod.wordCount} TỪ
              </span>
              <h2 style={h2Style}>
                <Link
                  href={`/tu-vung-toeic/nhom/${mod.slug}`}
                  className="ds-focusable"
                  style={{ display: "inline-flex", alignItems: "center", minHeight: "36px", color: "var(--ds-text-heading)", textDecoration: "none" }}
                >
                  {mod.moduleNameVi}
                </Link>
              </h2>
              {mod.moduleNameEn && (
                <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                  {mod.moduleNameEn}
                </div>
              )}

              <p style={{ margin: "0.75rem 0", fontSize: "0.85rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                <strong>5 chủ đề:</strong> {mod.topicNames.join(" · ")}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1rem" }}>
                {mod.sampleWords.map((w) => (
                  <Link
                    key={w.slug}
                    href={`/tu-vung-toeic/${w.slug}`}
                    className="ds-focusable"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      minHeight: "36px",
                      padding: "0.3rem 0.7rem",
                      borderRadius: "var(--ds-radius-md, 8px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "var(--ds-text)",
                      textDecoration: "none",
                    }}
                  >
                    {w.word}
                  </Link>
                ))}
              </div>

              <Link
                href={`/tu-vung-toeic/nhom/${mod.slug}`}
                className="ds-focusable"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: "40px",
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  color: "var(--ds-accent)",
                  textDecoration: "none",
                }}
              >
                Xem đủ {mod.wordCount} từ nhóm {mod.moduleId} →
              </Link>
            </div>
          ))}
        </section>

        <ClusterSpokesStrip
          cluster="vocab_hub"
          heading="Cẩm nang học Từ vựng TOEIC & FSRS-4.5 chuyên sâu"
          initialLinks={clusterLinks}
        />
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
  margin: "0 0 0.65rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: 0,
  fontSize: "1.15rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.35,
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

const secondaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1.2rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.875rem",
  textDecoration: "none",
};
