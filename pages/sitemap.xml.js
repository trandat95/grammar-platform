import { CORE_SITEMAP_ROUTES, buildCanonicalUrl } from "../lib/seo/constants";
import { getAllGrammarLessonSlugs } from "../lib/seo/grammar-loader";
import { getSitemapVocabSlugs } from "../lib/seo/vocab-loader";
import { getAllMockExamSlugs } from "../lib/seo/exam-loader";

/**
 * Milestone 5.1 + 5.2 + 5.3: Dynamic XML Sitemap (SSR with 24h Vercel Edge Cache)
 * - Zero Supabase query: reads static route registries
 * - Wave 1 rollout: 6 core + 54 grammar + 201 balanced vocab (up to 1,001 via SEO_VOCAB_SITEMAP_LIMIT) + 21 mock exams = 282 URLs
 */

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function generateSitemapXml(routes, lastmod) {
  const urls = routes
    .map((route) => {
      const loc = escapeXml(buildCanonicalUrl(route.path));
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq || "weekly"}</changefreq>
    <priority>${route.priority || "0.7"}</priority>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

export async function getServerSideProps({ res }) {
  const lastmod = new Date().toISOString().split("T")[0];
  const grammarRoutes = [
    { path: "/ngu-phap", changefreq: "weekly", priority: "0.9" },
    ...getAllGrammarLessonSlugs().map((slug) => ({
      path: `/ngu-phap/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
    })),
  ];

  const vocabRoutes = [
    { path: "/tu-vung-toeic", changefreq: "weekly", priority: "0.9" },
    ...getSitemapVocabSlugs().map((slug) => ({
      path: `/tu-vung-toeic/${slug}`,
      changefreq: "monthly",
      priority: "0.7",
    })),
  ];

  const examRoutes = [
    { path: "/de-thi-toeic", changefreq: "weekly", priority: "0.9" },
    ...getAllMockExamSlugs().map((slug) => ({
      path: `/de-thi-toeic/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
    })),
  ];

  const xml = generateSitemapXml(
    [...CORE_SITEMAP_ROUTES, ...grammarRoutes, ...vocabRoutes, ...examRoutes],
    lastmod
  );

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
  res.write(xml);
  res.end();

  return { props: {} };
}

export default function SitemapXmlPage() {
  return null;
}
