import { CORE_SITEMAP_ROUTES, buildCanonicalUrl } from "../lib/seo/constants";

/**
 * Milestone 5.1: Dynamic XML Sitemap (SSR with 24h Vercel Edge Cache)
 * - Zero Supabase query: reads static route registry
 * - Ready to append M5.2 (/ngu-phap/[slug]) & M5.3 (/tu-vung-toeic/[slug], /de-thi-toeic/[slug])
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
  const xml = generateSitemapXml(CORE_SITEMAP_ROUTES, lastmod);

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
  res.write(xml);
  res.end();

  return { props: {} };
}

export default function SitemapXmlPage() {
  return null;
}
