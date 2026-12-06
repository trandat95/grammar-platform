import { CORE_SITEMAP_ROUTES, buildCanonicalUrl } from "../lib/seo/constants";
import { getAllGrammarLessonSlugs } from "../lib/seo/grammar-loader";
import { getAllVocabModuleSlugs, getSitemapVocabSlugs } from "../lib/seo/vocab-loader";
import { getAllMockExamSlugs } from "../lib/seo/exam-loader";
import { getAllBlogSlugs } from "../lib/seo/blog-loader";
import { getAllArcadeGameSlugs } from "../lib/seo/arcade-loader";

/**
 * Milestone 6.1 + 6.2: Dynamic XML Sitemap (SSR with 24h Vercel Edge Cache)
 * - Uses real static CONTENT_LASTMOD (never fakes daily new Date())
 * - Includes 10 Vocab Module Silo pages -> 295 high-value URLs in Wave 1
 */

const CONTENT_LASTMOD = "2026-12-06";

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
    ...getAllVocabModuleSlugs().map((mod) => ({
      path: `/tu-vung-toeic/nhom/${mod}`,
      changefreq: "monthly",
      priority: "0.8",
    })),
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

  const blogRoutes = [
    { path: "/bai-viet", changefreq: "weekly", priority: "0.8" },
    ...getAllBlogSlugs().map((slug) => ({
      path: `/bai-viet/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
    })),
  ];

  const arcadeRoutes = [
    { path: "/tro-choi-tieng-anh", changefreq: "weekly", priority: "0.9" },
    ...getAllArcadeGameSlugs().map((slug) => ({
      path: `/tro-choi-tieng-anh/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
    })),
  ];

  const xml = generateSitemapXml(
    [...CORE_SITEMAP_ROUTES, ...grammarRoutes, ...vocabRoutes, ...examRoutes, ...blogRoutes, ...arcadeRoutes],
    CONTENT_LASTMOD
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
