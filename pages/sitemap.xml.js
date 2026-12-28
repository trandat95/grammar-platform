import fs from "fs";
import path from "path";
import { CORE_SITEMAP_ROUTES, buildCanonicalUrl } from "../lib/seo/constants";
import { getAllGrammarLessonSlugs } from "../lib/seo/grammar-loader";
import { getAllVocabModuleSlugs, getGoldVocabSlugs, getSitemapVocabSlugs } from "../lib/seo/vocab-loader";
import { getAllMockExamSlugs } from "../lib/seo/exam-loader";
import { getAllBlogPostsWithDynamic } from "../lib/seo/blog-loader";
import { getAllConfusablePairsWithDynamic } from "../lib/seo/confusable-loader";
import { getThptSeoIndex } from "../lib/seo/thpt-loader";
import {
  CORE_DICTATION_SECTIONS,
  WAVE_1_DICTATION_TOPICS,
  getAllDictationTopicSlugs,
} from "../lib/seo/dictation-loader";
import { supabaseServer } from "../lib/supabase/server";

/**
 * Honest Per-URL / Per-Cluster XML Sitemap (SEO + GEO Rescue v3.0 — 100% Indexable High-Intent Concentration)
 * - Zero noindex, zero thin (<3-exam) province pages, zero duplicate Chẵn/Lẻ THPT slugs, zero Translate-OneBox noise
 * - Concentrates Crawl Budget on ~240 high-intent academic, real-exam, and original empirical dataset URLs
 */

const MIN_HONEST_LASTMOD = "2025-01-01";

function getFileLastmod(relPath, fallbackDate) {
  try {
    const full = path.join(process.cwd(), relPath);
    if (fs.existsSync(full)) {
      const mtimeDate = fs.statSync(full).mtime.toISOString().slice(0, 10);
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
  core: "2026-12-28",
  grammar: getFileLastmod("lib/seo/grammar-seo-overrides.js", "2026-12-28"),
  vocab: getFileLastmod("lib/seo/vocab-loader.js", "2026-12-28"),
  confusable: getFileLastmod("data/seo/confusable_pairs.json", "2026-12-14"),
  exam: getFileLastmod("lib/seo/exam-loader.js", "2026-12-28"),
  blog: getFileLastmod("data/seo/blog_posts.json", "2026-12-14"),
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
  const seen = new Set();
  const deduped = routes.filter((r) => {
    if (!r?.path || seen.has(r.path)) return false;
    seen.add(r.path);
    return true;
  });

  const urls = deduped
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
  let dynamicVocabLimit = 40;
  let thptSitemapLimit = 81;
  try {
    const { data: cfg } = await supabaseServer
      .from("seo_agent_config")
      .select("vocab_sitemap_limit, thpt_sitemap_limit")
      .eq("id", "default")
      .maybeSingle();
    if (cfg && Number.isFinite(Number(cfg.vocab_sitemap_limit)) && Number(cfg.vocab_sitemap_limit) > 0) {
      dynamicVocabLimit = Math.min(200, Number(cfg.vocab_sitemap_limit));
    }
    if (cfg && Number.isFinite(Number(cfg.thpt_sitemap_limit)) && Number(cfg.thpt_sitemap_limit) > 0) {
      thptSitemapLimit = Math.min(81, Math.max(15, Number(cfg.thpt_sitemap_limit)));
    }
  } catch {}

  // 1. Core Static & 3 Empirical GEO Dataset Routes (14 URLs)
  const coreRoutes = CORE_SITEMAP_ROUTES.map((r) => ({
    ...r,
    lastmod: r.lastmod || CLUSTER_LASTMOD.core,
  }));

  // 2. Grammar Silo: 1 Hub + 50 Indexable High-Intent Lessons (excludes 3 narrow noindex appendices)
  const grammarRoutes = [
    { path: "/ngu-phap", changefreq: "weekly", priority: "0.9", lastmod: CLUSTER_LASTMOD.grammar },
    ...getAllGrammarLessonSlugs({ indexableOnly: true }).map((slug) => ({
      path: `/ngu-phap/${slug}`,
      changefreq: "monthly",
      priority: "0.85",
      lastmod: CLUSTER_LASTMOD.grammar,
    })),
  ];

  // 3. Vocab Silo: 1 Hub + 12 Topic Module Silos + Top 40 Anti-OneBox Preposition/Word-Family Gold Words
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
      priority: "0.75",
      lastmod: CLUSTER_LASTMOD.vocab,
    })),
  ];

  // 4. TOEIC Mock Exam Silo: 1 Hub + Wave-1 Top 10 Mock Exams + Top 12 Answer-Key Pages (including live Top-2 rankers 28 & 29)
  const allExamSlugs = getAllMockExamSlugs();
  const wave1ExamSlugs = allExamSlugs.slice(0, 10);
  const wave1AnswerKeySlugs = Array.from(
    new Set([...wave1ExamSlugs, "de-mo-phong-28", "de-mo-phong-29"].filter((s) => allExamSlugs.includes(s)))
  );
  const examRoutes = [
    { path: "/de-thi-toeic", changefreq: "weekly", priority: "0.9", lastmod: CLUSTER_LASTMOD.exam },
    ...wave1ExamSlugs.map((slug) => ({
      path: `/de-thi-toeic/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: CLUSTER_LASTMOD.exam,
    })),
    ...wave1AnswerKeySlugs.map((slug) => ({
      path: `/de-thi-toeic/${slug}/dap-an`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: CLUSTER_LASTMOD.exam,
    })),
  ];

  // 5. THPT 2027 Silo: 1 Hub + 6 Question-Type Drills + 9 Indexable Provinces (>=3 unique exams) + 58 Unique Real/Flagship Exams + Top 15 Real Sở GD Answer Keys
  const thptIdx = getThptSeoIndex();
  const indexableThptExams = (thptIdx.exams || []).filter((e) => e.isIndexable).slice(0, thptSitemapLimit);
  const indexableProvinces = (thptIdx.provinces || []).filter((p) => p.isIndexable);
  const topRealSgdAnswerKeys = indexableThptExams.filter((e) => e.year === 2026 && !e.isExclusiveOriginal);

  const thptRoutes = [
    { path: "/de-thi-thpt", changefreq: "weekly", priority: "0.95", lastmod: "2026-12-28" },
    ...(thptIdx.drills || []).map((dr) => ({
      path: `/luyen-thi-thpt/${dr.seoSlug}`,
      changefreq: "monthly",
      priority: "0.85",
      lastmod: dr.honestLastmod || "2026-12-14",
    })),
    ...indexableProvinces.map((pr) => ({
      path: `/de-thi-thpt/tinh/${pr.provinceSlug}`,
      changefreq: "monthly",
      priority: "0.85",
      lastmod: pr.honestLastmod || "2026-12-14",
    })),
    ...indexableThptExams.map((ex) => ({
      path: `/de-thi-thpt/${ex.seoSlug}`,
      changefreq: "monthly",
      priority: "0.85",
      lastmod: ex.honestLastmod || "2026-12-14",
    })),
    ...topRealSgdAnswerKeys.map((ex) => ({
      path: `/de-thi-thpt/${ex.seoSlug}/dap-an`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: ex.honestLastmod || "2026-12-14",
    })),
  ];

  // 6. Confusable Pairs Silo (1 Hub + all published pairs)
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
      priority: "0.85",
      lastmod: String(pair.updatedAt || CLUSTER_LASTMOD.confusable).slice(0, 10),
    })),
  ];

  // 7. Dictation Silo Wave 1 (5 Core Sections + 4 Priority Topics)
  const allDictTopics = getAllDictationTopicSlugs();
  const dictationRoutes = [
    ...CORE_DICTATION_SECTIONS.map((slug) => ({
      path: `/nghe-chep-chinh-ta/${slug}`,
      changefreq: "weekly",
      priority: "0.8",
      lastmod: "2026-12-17",
    })),
    ...WAVE_1_DICTATION_TOPICS.filter((slug) => allDictTopics.includes(slug)).map((slug) => ({
      path: `/nghe-chep-chinh-ta/chu-de/${slug}`,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: "2026-12-17",
    })),
  ];

  // 8. Pillar Blog Articles (1 Hub + static & dynamic published pillars)
  const blogPosts = await getAllBlogPostsWithDynamic();
  const blogHubLastmod = getLatestDate(
    blogPosts.map((post) => post.updatedAt || post.publishedAt),
    CLUSTER_LASTMOD.blog
  );
  const blogRoutes = [
    { path: "/bai-viet", changefreq: "weekly", priority: "0.85", lastmod: blogHubLastmod },
    ...blogPosts.map((post) => ({
      path: `/bai-viet/${post.slug}`,
      changefreq: "monthly",
      priority: "0.85",
      lastmod: String(post.updatedAt || post.publishedAt || CLUSTER_LASTMOD.blog).slice(0, 10),
    })),
  ];

  const xml = generateSitemapXml([
    ...coreRoutes,
    ...grammarRoutes,
    ...thptRoutes,
    ...confusableRoutes,
    ...examRoutes,
    ...vocabRoutes,
    ...dictationRoutes,
    ...blogRoutes,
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
