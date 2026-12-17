import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import AiContentBadge from "../../components/ui-2026/AiContentBadge";
import { getAllBlogSlugs, getBlogPostBySlugWithDynamic } from "../../lib/seo/blog-loader";
import { resolveTopicCluster } from "../../lib/seo/topic-clusters";
import {
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildFaqJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticPaths() {
  const slugs = getAllBlogSlugs();
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }) {
  const data = await getBlogPostBySlugWithDynamic(params.slug);
  if (!data) return { notFound: true };
  return {
    props: data,
    revalidate: 86400,
  };
}

export default function BlogArticlePage({ post, related = [] }) {
  const pagePath = `/bai-viet/${post.slug}`;
  const clusterHub = resolveTopicCluster(post);
  const actionLinks =
    (post.ctaLinks && post.ctaLinks.length > 0 ? post.ctaLinks : post.relatedLinks) || [];
  const breadcrumbs = [
    { name: "Bài viết", path: "/bai-viet" },
    { name: post.title, path: pagePath },
  ];

  const effectiveModifiedDate = post.updatedAt || post.publishedAt;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: `${post.publishedAt}T00:00:00+07:00`,
    dateModified: `${effectiveModifiedDate}T00:00:00+07:00`,
    inLanguage: "vi",
    mainEntityOfPage: buildCanonicalUrl(pagePath),
    author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/apple-touch-icon.png` },
    },
  };

  const jsonLd = [
    articleJsonLd,
    buildSpeakableWebPageJsonLd({
      name: post.title,
      description: post.description,
      path: pagePath,
      dateModified: `${effectiveModifiedDate}T00:00:00+07:00`,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(post.faqs || []),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={post.title}
        description={post.description}
        path={pagePath}
        ogType="article"
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center", marginBottom: "0.65rem" }}>
            <span style={badgeStyle}>{post.category}</span>
            <span style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
              Cập nhật {effectiveModifiedDate} · {post.readMinutes} phút đọc
            </span>
            <AiContentBadge label="Biên soạn & Kiểm duyệt Học thuật GrammarPro" compact />
          </div>
          <h1 style={h1Style}>{post.title}</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>{post.summary}</p>
        </header>

        {(post.sections || []).map((sec, idx) => (
          <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <section style={cardStyle}>
              <h2 style={h2Style}>{sec.heading}</h2>
              {(sec.paragraphs || []).map((p, pIdx) => (
                <p key={pIdx} style={{ margin: "0 0 0.8rem", fontSize: "0.96rem", lineHeight: 1.75, color: "var(--ds-text)" }}>
                  {p}
                </p>
              ))}
              {sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows) && sec.table.rows.length > 0 && (
                <div style={{ overflowX: "auto", margin: "0.9rem 0", borderRadius: "12px", border: "1px solid var(--ds-border)" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem", lineHeight: 1.55 }}>
                    <thead>
                      <tr style={{ backgroundColor: "var(--ds-bg-elevated)", textAlign: "left" }}>
                        {sec.table.headers.map((th, thIdx) => (
                          <th
                            key={thIdx}
                            style={{
                              padding: "0.7rem 0.9rem",
                              fontWeight: 800,
                              color: "var(--ds-text-heading)",
                              borderBottom: "1.5px solid var(--ds-border)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {th}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          style={{
                            borderBottom: rIdx < sec.table.rows.length - 1 ? "1px solid var(--ds-border)" : "none",
                          }}
                        >
                          {(Array.isArray(row) ? row : []).map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              style={{
                                padding: "0.65rem 0.9rem",
                                color: cIdx === 0 ? "var(--ds-text-heading)" : "var(--ds-text-secondary)",
                                fontWeight: cIdx === 0 ? 700 : 400,
                                verticalAlign: "top",
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul style={{ margin: "0.5rem 0 0", paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.94rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>

            {/* Topic Cluster Reverse Silo Box (Mid-Article Contextual Push -> Short-Tail Money Hub) */}
            {idx === 1 && clusterHub && (
              <aside
                aria-label="Liên kết chuyên đề chính"
                style={{
                  ...cardStyle,
                  borderColor: "var(--ds-accent)",
                  backgroundColor: "var(--ds-accent-bg)",
                  padding: "1.35rem 1.5rem",
                }}
              >
                <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)", letterSpacing: "0.04em", marginBottom: "0.35rem" }}>
                  {clusterHub.badge} · CHUYÊN ĐỀ TRỌNG TÂM
                </div>
                <p style={{ margin: "0 0 0.85rem", fontSize: "0.94rem", lineHeight: 1.6, color: "var(--ds-text-heading)" }}>
                  {clusterHub.hubPitchVi}
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                  <Link href={clusterHub.hubPath} className="ds-focusable" style={primaryCtaStyle}>
                    {clusterHub.hubAnchor} →
                  </Link>
                  {(clusterHub.supportingLinks || []).slice(0, 2).map((sl) => (
                    <Link key={sl.href} href={sl.href} className="ds-focusable" style={secondaryCtaStyle}>
                      {sl.label}
                    </Link>
                  ))}
                </div>
              </aside>
            )}
          </div>
        ))}

        {/* Bottom Money Hub & Conversion CTA Section */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Áp dụng ngay &amp; Luyện tập thực tế trên GrammarPro</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            {clusterHub?.conversionCta && (
              <Link href={clusterHub.trackedConversionHref || clusterHub.conversionCta.href} className="ds-focusable" style={primaryCtaStyle}>
                {clusterHub.conversionCta.label}
              </Link>
            )}
            {clusterHub && clusterHub.hubPath !== clusterHub.conversionCta?.href && (
              <Link href={clusterHub.hubPath} className="ds-focusable" style={secondaryCtaStyle}>
                {clusterHub.hubAnchor}
              </Link>
            )}
            {actionLinks
              .filter((a) => a?.href && a.href !== clusterHub?.hubPath && a.href !== clusterHub?.conversionCta?.href)
              .slice(0, 3)
              .map((cta) => (
                <Link key={cta.href} href={cta.href} className="ds-focusable" style={secondaryCtaStyle}>
                  {cta.label}
                </Link>
              ))}
          </div>
        </section>

        {post.faqs && post.faqs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Câu hỏi thường gặp</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {post.faqs.map((f) => (
                <div key={f.question}>
                  <h3 style={{ margin: "0 0 0.3rem", fontSize: "1rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                    {f.question}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                    {f.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Bài viết liên quan</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/bai-viet/${r.slug}`}
                  className="ds-focusable"
                  style={{
                    padding: "1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    textDecoration: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.35rem",
                  }}
                >
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--ds-accent)" }}>{r.category}</span>
                  <span style={{ fontWeight: 700, fontSize: "0.94rem", color: "var(--ds-text-heading)", lineHeight: 1.4 }}>{r.title}</span>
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
};

const h1Style = {
  margin: "0 0 0.7rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 0.9rem",
  fontSize: "1.2rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "1rem",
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
