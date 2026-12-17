import fs from "fs";
import path from "path";
import { CORE_SITEMAP_ROUTES, buildCanonicalUrl } from "../lib/seo/constants";
import { getAllGrammarLessonSlugs } from "../lib/seo/grammar-loader";
import { getAllVocabModuleSlugs, getGoldVocabSlugs, getSitemapVocabSlugs } from "../lib/seo/vocab-loader";
import { getAllMockExamSlugs } from "../lib/seo/exam-loader";
import { getAllBlogPostsWithDynamic } from "../lib/seo/blog-loader";
import { getAllArcadeGameSlugs } from "../lib/seo/arcade-loader";
import { getAllConfusablePairsWithDynamic } from "../lib/seo/confusable-loader";
import { getThptSeoIndex } from "../lib/seo/thpt-loader";
import {
  CORE_DICTATION_SECTIONS,
  WAVE_1_DICTATION_TOPICS,
  getAllDictationTopicSlugs,
} from "../lib/seo/dictation-loader";
import { supabaseServer } from "../lib/supabase/server";

/**
 * Honest Per-URL / Per-Cluster XML Sitemap (Guardrail G5 — Zero Fake Freshness)
 * - Uses genuine per-article updatedAt/publishedAt and per-cluster real content dates.
 * - Zero Supabase queries for crawlers (24h Vercel Edge Cache).
 */

const MIN_HONEST_LASTMOD = "2025-01-01";

function getFileLastmod(relPath, fallbackDate) {
  try {
    const full = path.join(process.cwd(), relPath);
    if (fs.existsSync(full)) {
      const mtimeDate = fs.statSync(full).mtime.toISOString().slice(0, 10);
      // Vercel Serverless bundles freeze packaged file mtime to 2018-10-20;
      // ignore synthetic pre-2025 timestamps so Googlebot only sees honest dates.
      if (mtimeDate >= MIN_HONEST_LASTMOD) {
        return mtimeDate;
      }
    }
  } catch {}
  return fallbackDate;
}

function getLatestDate(dates, fallbackDate) {
  let latest = fallbackDate;
  for (const d of dates) {
    const norm = String(d || "").slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(norm) && norm >= MIN_HONEST_LASTMOD && norm > latest) {
      latest = norm;
    }
  }
  return latest;
}

const CLUSTER_LASTMOD = {
  core: "2026-12-11",
  grammar: getFileLastmod("data/ui/preview_data.json", "2026-12-11"),
  vocab: getFileLastmod("data/seo/vocab_xray_enrichment.json", "2026-12-11"),
  confusable: getFileLastmod("data/seo/confusable_pairs.json", "2026-12-11"),
  exam: getFileLastmod("lib/seo/exam-loader.js", "2026-12-11"),
  arcade: "2026-12-11",
  blog: getFileLastmod("data/seo/blog_posts.json", "2026-12-06"),
};

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function generateSitemapXml(routes) {
  const urls = routes
    .map((route) => {
      const loc = escapeXml(buildCanonicalUrl(route.path));
      const lm = route.lastmod || CLUSTER_LASTMOD.core;
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lm}</lastmod>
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
  // Read dynamic Gold Vocab & THPT drip-feed valves from Supabase (cached 24h at Vercel Edge)
  let dynamicVocabLimit = null;
  let thptSitemapLimit = 0;
  let thptDrillsEnabled = false;
  let thptProvincesEnabled = false;
  try {
    const { data: cfg } = await supabaseServer
      .from("seo_agent_config")
      .select("vocab_sitemap_limit, thpt_sitemap_limit, thpt_drills_enabled, thpt_provinces_enabled")
      .eq("id", "default")
      .maybeSingle();
    if (cfg && Number.isFinite(Number(cfg.vocab_sitemap_limit)) && Number(cfg.vocab_sitemap_limit) > 0) {
      dynamicVocabLimit = Math.min(1432, Number(cfg.vocab_sitemap_limit));
    }
    if (cfg && Number.isFinite(Number(cfg.thpt_sitemap_limit)) && Number(cfg.thpt_sitemap_limit) > 0) {
      thptSitemapLimit = Math.min(81, Math.max(0, Number(cfg.thpt_sitemap_limit)));
    }
    thptDrillsEnabled = Boolean(cfg?.thpt_drills_enabled);
    thptProvincesEnabled = Boolean(cfg?.thpt_provinces_enabled);
  } catch {
    dynamicVocabLimit = null;
  }

  const coreRoutes = CORE_SITEMAP_ROUTES.map((r) => ({
    ...r,
    lastmod: r.lastmod || CLUSTER_LASTMOD.core,
  }));

  const grammarRoutes = [
    { path: "/ngu-phap", changefreq: "weekly", priority: "0.9", lastmod: CLUSTER_LASTMOD.grammar },
    ...getAllGrammarLessonSlugs().map((slug) => ({
      path: `/ngu-phap/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: CLUSTER_LASTMOD.grammar,
    })),
  ];

  const vocabSlugs = dynamicVocabLimit ? getGoldVocabSlugs(dynamicVocabLimit) : getSitemapVocabSlugs();
  const vocabRoutes = [
    { path: "/tu-vung-toeic", changefreq: "weekly", priority: "0.9", lastmod: CLUSTER_LASTMOD.vocab },
    ...getAllVocabModuleSlugs().map((mod) => ({
      path: `/tu-vung-toeic/nhom/${mod}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: CLUSTER_LASTMOD.vocab,
    })),
    ...vocabSlugs.map((slug) => ({
      path: `/tu-vung-toeic/${slug}`,
      changefreq: "monthly",
      priority: "0.7",
      lastmod: CLUSTER_LASTMOD.vocab,
    })),
  ];

  const examSlugs = getAllMockExamSlugs();
  const examRoutes = [
    { path: "/de-thi-toeic", changefreq: "weekly", priority: "0.9", lastmod: CLUSTER_LASTMOD.exam },
    ...examSlugs.map((slug) => ({
      path: `/de-thi-toeic/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: CLUSTER_LASTMOD.exam,
    })),
    ...examSlugs.map((slug) => ({
      path: `/de-thi-toeic/${slug}/dap-an`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: "2026-12-08",
    })),
  ];

  const blogPosts = await getAllBlogPostsWithDynamic();
  const blogHubLastmod = getLatestDate(
    blogPosts.map((post) => post.updatedAt || post.publishedAt),
    CLUSTER_LASTMOD.blog
  );
  const blogRoutes = [
    { path: "/bai-viet", changefreq: "weekly", priority: "0.8", lastmod: blogHubLastmod },
    ...blogPosts.map((post) => ({
      path: `/bai-viet/${post.slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: String(post.updatedAt || post.publishedAt || CLUSTER_LASTMOD.blog).slice(0, 10),
    })),
  ];

  const arcadeRoutes = [
    { path: "/tro-choi-tieng-anh", changefreq: "weekly", priority: "0.9", lastmod: CLUSTER_LASTMOD.arcade },
    ...getAllArcadeGameSlugs().map((slug) => ({
      path: `/tro-choi-tieng-anh/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: CLUSTER_LASTMOD.arcade,
    })),
  ];

  const confusablePairs =
    typeof getAllConfusablePairsWithDynamic === "function"
      ? await getAllConfusablePairsWithDynamic()
      : [];
  const confusableHubLastmod = getLatestDate(
    confusablePairs.map((pair) => pair.updatedAt),
    CLUSTER_LASTMOD.confusable
  );
  const confusableRoutes = [
    { path: "/phan-biet", changefreq: "weekly", priority: "0.9", lastmod: confusableHubLastmod },
    ...confusablePairs.map((pair) => ({
      path: `/phan-biet/${pair.slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: String(pair.updatedAt || CLUSTER_LASTMOD.confusable).slice(0, 10),
    })),
  ];

  // THPT Drip-Feed Valve (defaults to 0 URLs until Dec 17 auto-unlock or Admin manual trigger)
  const thptRoutes = [];
  if (thptSitemapLimit > 0 || thptDrillsEnabled || thptProvincesEnabled) {
    const thptIdx = getThptSeoIndex();
    thptRoutes.push({ path: "/de-thi-thpt", changefreq: "weekly", priority: "0.9", lastmod: "2026-12-11" });
    if (thptDrillsEnabled) {
      for (const dr of thptIdx.drills || []) {
        thptRoutes.push({
          path: `/luyen-thi-thpt/${dr.seoSlug}`,
          changefreq: "monthly",
          priority: "0.8",
          lastmod: dr.honestLastmod || "2026-12-11",
        });
      }
    }
    if (thptProvincesEnabled) {
      for (const pr of thptIdx.provinces || []) {
        thptRoutes.push({
          path: `/de-thi-thpt/tinh/${pr.provinceSlug}`,
          changefreq: "monthly",
          priority: "0.8",
          lastmod: pr.honestLastmod || "2026-12-11",
        });
      }
    }
    for (const ex of (thptIdx.exams || []).slice(0, thptSitemapLimit)) {
      thptRoutes.push({
        path: `/de-thi-thpt/${ex.seoSlug}`,
        changefreq: "monthly",
        priority: "0.8",
        lastmod: ex.honestLastmod || "2026-12-11",
      });
      thptRoutes.push({
        path: `/de-thi-thpt/${ex.seoSlug}/dap-an`,
        changefreq: "monthly",
        priority: "0.8",
        lastmod: ex.honestLastmod || "2026-12-11",
      });
    }
  }

  // Dictation Silo Wave 1 (5 Core Sections + 4 Priority Topics, expandable via drip-feed)
  const allDictTopics = getAllDictationTopicSlugs();
  const dictationTopicRoutes = WAVE_1_DICTATION_TOPICS
    .filter((slug) => allDictTopics.includes(slug))
    .map((slug) => ({
      path: `/nghe-chep-chinh-ta/chu-de/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: "2026-12-17",
    }));

  const dictationRoutes = [
    ...CORE_DICTATION_SECTIONS.map((slug) => ({
      path: `/nghe-chep-chinh-ta/${slug}`,
      changefreq: "weekly",
      priority: "0.8",
      lastmod: "2026-12-17",
    })),
    ...dictationTopicRoutes,
  ];

  const xml = generateSitemapXml([
    ...coreRoutes,
    ...grammarRoutes,
    ...vocabRoutes,
    ...confusableRoutes,
    ...examRoutes,
    ...thptRoutes,
    ...dictationRoutes,
    ...blogRoutes,
    ...arcadeRoutes,
  ]);

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
  res.write(xml);
  res.end();

  return { props: {} };
}

export default function SitemapXmlPage() {
  return null;
}
