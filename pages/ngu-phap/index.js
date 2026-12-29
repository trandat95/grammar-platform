import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import ClusterSpokesStrip from "../../components/seo/ClusterSpokesStrip";
import SafeVisualBox from "../../components/visuals/SafeVisualBox";
import { getGrammarHubData } from "../../lib/seo/grammar-loader";
import { getClusterBlogArticles } from "../../lib/seo/blog-loader";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

const InteractiveTenseLab = dynamic(
  () =>
    import("../../components/enhancements/InteractiveMiniLabs").then(
      (m) => m.InteractiveTenseLab
    ),
  { ssr: false }
);

export async function getStaticProps() {
  const hub = getGrammarHubData();
  const articles = await getClusterBlogArticles("grammar_hub", 6);
  const clusterLinks = articles.map((a) => ({
    href: `/bai-viet/${a.slug}`,
    label: a.title,
    tag: a.category || "Ngữ pháp chuyên sâu",
  }));
  return {
    props: { hub, clusterLinks },
    revalidate: 86400,
  };
}

export default function NguPhapHubPage({ hub, clusterLinks = [] }) {
  const [query, setQuery] = useState("");
  const normQuery = query.trim().toLowerCase();

  const filteredChapters = (hub.chapters || [])
    .map((ch) => {
      if (!normQuery) return ch;
      const chMatch =
        ch.titleVi.toLowerCase().includes(normQuery) ||
        ch.titleEn.toLowerCase().includes(normQuery);
      const matchingLessons = chMatch
        ? ch.lessons
        : ch.lessons.filter(
            (l) =>
              l.titleVi.toLowerCase().includes(normQuery) ||
              l.titleEn.toLowerCase().includes(normQuery)
          );
      return { ...ch, lessons: matchingLessons };
    })
    .filter((ch) => ch.lessons.length > 0);

  const breadcrumbs = [{ name: "Ngữ pháp Tiếng Anh", path: "/ngu-phap" }];
  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Hệ thống Ngữ pháp Tiếng Anh Chuẩn hóa — 12 Chuyên đề, 50 Bài Trọng Tâm",
      description:
        "Trọn bộ 12 chuyên đề và 50 bài học Ngữ pháp Tiếng Anh trọng tâm: công thức chuẩn, dấu hiệu 5 giây, ví dụ song ngữ và bài tập thực hành có lời giải.",
      path: "/ngu-phap",
    }),
    buildSpeakableWebPageJsonLd({
      name: "Hệ thống Ngữ pháp Tiếng Anh Chuẩn hóa — 12 Chuyên đề",
      description:
        "Trọn bộ 12 chuyên đề và 50 bài học Ngữ pháp Tiếng Anh trọng tâm kèm công thức, dấu hiệu nhận biết và bài tập tương tác miễn phí.",
      path: "/ngu-phap",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="12 Chuyên đề Ngữ pháp Tiếng Anh (53 Bài học chuẩn hóa) | GrammarPro"
        description="Học trọn bộ 12 chuyên đề và 53 bài Ngữ pháp Tiếng Anh từ cơ bản đến nâng cao: công thức chuẩn, dấu hiệu nhận biết, ví dụ song ngữ và bài tập thực hành ngay."
        path="/ngu-phap"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>
            {hub.totalChapters} CHUYÊN ĐỀ · {hub.totalLessons} BÀI HỌC CHUẨN HÓA
          </span>
          <h1 style={h1Style}>Hệ thống Ngữ pháp Tiếng Anh Chuẩn hóa</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>
            <strong>Tổng quan chương trình:</strong> Hệ thống hóa trọn bộ <strong>{hub.totalChapters} chuyên đề ({hub.totalLessons} bài học Ngữ pháp Tiếng Anh trọng tâm)</strong> từ 12 thì, mệnh đề, từ loại đến câu điều kiện, bị động và viết lại câu — mỗi bài đều có công thức khung, dấu hiệu nhận biết 5 giây, ví dụ song ngữ và câu hỏi tự kiểm tra miễn phí không cần đăng nhập.
          </p>

          <div style={{ marginTop: "1.25rem", display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm nhanh chuyên đề hoặc bài học (vd: Hiện tại đơn, Câu điều kiện, Bị động)..."
              aria-label="Tìm kiếm bài học ngữ pháp"
              className="ds-focusable"
              style={{
                flex: "1 1 280px",
                minHeight: "44px",
                padding: "0.55rem 0.9rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                border: "1px solid var(--ds-border)",
                backgroundColor: "var(--ds-bg-elevated)",
                color: "var(--ds-text)",
                fontSize: "0.95rem",
              }}
            />
            <Link href="/toeic/diagnostic" className="ds-focusable" style={primaryCtaStyle}>
              Chẩn đoán trình độ miễn phí
            </Link>
          </div>
        </header>

        <SafeVisualBox>
          <InteractiveTenseLab />
        </SafeVisualBox>

        {filteredChapters.length === 0 ? (
          <div style={cardStyle}>
            <p style={{ margin: 0, color: "var(--ds-text-secondary)" }}>
              Không tìm thấy bài học phù hợp với từ khóa <strong>{query}</strong>. Thử từ khóa ngắn hơn như <em>Thì</em>, <em>Mệnh đề</em>, <em>Bị động</em>.
            </p>
          </div>
        ) : (
          filteredChapters.map((ch) => (
            <section key={ch.id || ch.number} style={cardStyle}>
              <div style={{ marginBottom: "1rem" }}>
                <span style={badgeStyle}>CHƯƠNG {ch.number}</span>
                <h2 style={h2Style}>
                  {ch.titleVi}
                  {ch.titleEn ? (
                    <span style={{ fontWeight: 500, fontSize: "0.95rem", color: "var(--ds-text-secondary)", marginLeft: "0.5rem" }}>
                      ({ch.titleEn})
                    </span>
                  ) : null}
                </h2>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: "0.85rem",
                }}
              >
                {ch.lessons.map((lesson) => {
                  const cardBoxStyle = {
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "0.4rem",
                    minHeight: "88px",
                    padding: "1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    textDecoration: "none",
                    color: "var(--ds-text)",
                  };
                  const inner = (
                    <>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.98rem", color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                          {lesson.titleVi}
                        </div>
                        {lesson.titleEn && (
                          <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                            {lesson.titleEn}
                          </div>
                        )}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "var(--ds-accent)", fontWeight: 600 }}>
                        {lesson.rulesCount > 0 ? `${lesson.rulesCount} quy tắc` : "Lý thuyết & ví dụ"}
                        {lesson.examplesCount > 0 ? ` · ${lesson.examplesCount} ví dụ` : ""}
                        {lesson.isIndexable !== false ? " →" : " (Phụ lục tra cứu)"}
                      </div>
                    </>
                  );
                  return lesson.isIndexable !== false ? (
                    <Link
                      key={lesson.slug}
                      href={`/ngu-phap/${lesson.slug}`}
                      className="ds-focusable"
                      style={cardBoxStyle}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div key={lesson.slug} style={cardBoxStyle}>
                      {inner}
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}

        <ClusterSpokesStrip
          cluster="grammar_hub"
          heading="Cẩm nang & Bài hướng dẫn Ngữ pháp chuyên sâu"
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
