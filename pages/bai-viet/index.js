import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import { getAllBlogPostsWithDynamic } from "../../lib/seo/blog-loader";
import {
  buildBreadcrumbJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticProps() {
  const posts = (await getAllBlogPostsWithDynamic()).map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
    publishedAt: p.publishedAt,
    readMinutes: p.readMinutes,
  }));
  return { props: { posts }, revalidate: 3600 };
}

export default function BaiVietHubPage({ posts }) {
  const breadcrumbs = [{ name: "Bài viết & Kinh nghiệm học", path: "/bai-viet" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Cẩm Nang Tự Học Tiếng Anh, THPT 2027 & TOEIC"
        description="Tổng hợp cẩm nang lộ trình tự học tiếng Anh, chiến thuật giải đề THPT 2027 & TOEIC, mẹo tránh bẫy ngữ pháp người Việt hay sai và phương pháp FSRS-4.5."
        path="/bai-viet"
        jsonLd={[
          buildSpeakableWebPageJsonLd({
            name: "Cẩm Nang Tự Học Tiếng Anh, THPT 2027 & TOEIC",
            description: "Hệ thống bài viết chuyên sâu về lộ trình tự học tiếng Anh, chiến thuật phòng thi THPT 2027 & TOEIC và phương pháp ôn tập FSRS-4.5.",
            path: "/bai-viet",
          }),
          buildBreadcrumbJsonLd(breadcrumbs),
        ]}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>CẨM NANG TỰ HỌC · GRAMMARPRO</span>
          <h1 style={h1Style}>Bài viết & Kinh nghiệm tự học Tiếng Anh</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>
            <strong>Thư viện {posts.length} chuyên đề chiến thuật:</strong> Tổng hợp lộ trình tự học từ mất gốc lên 650+ TOEIC &amp; 8.0+ Tiếng Anh THPT 2027, phân tích bẫy ngữ pháp thực nghiệm, phương pháp ghi nhớ từ vựng giãn cách FSRS-4.5 và kỹ thuật phân bổ thời gian phòng thi.
          </p>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/bai-viet/${post.slug}`}
              className="ds-focusable"
              style={{
                ...cardStyle,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "0.75rem",
                textDecoration: "none",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span style={badgeStyle}>{post.category}</span>
                  <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>
                    {post.readMinutes} phút đọc
                  </span>
                </div>
                <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.12rem", fontWeight: 800, color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                  {post.title}
                </h2>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 }}>
                  {post.description}
                </p>
              </div>
              <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--ds-accent)" }}>
                Đọc bài viết →
              </span>
            </Link>
          ))}
        </section>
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
};

const h1Style = {
  margin: "0.55rem 0 0.65rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const leadStyle = {
  margin: 0,
  fontSize: "0.98rem",
  lineHeight: 1.65,
  color: "var(--ds-text-secondary)",
};
