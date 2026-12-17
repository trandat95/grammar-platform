/**
 * Phase 4.5 & Phase 5 — Full-Site SEO Corpus Loader & Weighted Seasonality Backlog Selector
 * - Supplies accurate { path, keyword, title } objects to Gate G4 (Anti-Cannibalization)
 * - Supplies real body texts to Gate G2 (Trigram Deduplication)
 * - Supplies real 7-day publishing counts to Gate G3 (Index Budget Governor)
 * - Replaces dumb FIFO .find() with Smart Weighted Priority x Seasonality x Vertical Alternation
 */

import fs from "node:fs";
import path from "node:path";

function readJsonSafe(relPath, fallback) {
  try {
    const full = path.join(process.cwd(), relPath);
    if (!fs.existsSync(full)) return fallback;
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return fallback;
  }
}

function flattenSectionsText(title = "", summary = "", sections = [], faqs = []) {
  const out = [title, summary];
  for (const s of sections || []) {
    out.push(s.heading || "");
    for (const p of s.paragraphs || []) out.push(p);
    for (const b of s.bullets || []) out.push(b);
  }
  for (const f of faqs || []) {
    out.push(f.question || "", f.answer || "");
  }
  return out.join(" ").trim();
}

export function isThptVerticalItem(item = {}) {
  const hay = `${item.id || ""} ${item.cluster || ""} ${item.title || ""} ${item.target_keyword || ""} ${item.target_path || ""}`.toLowerCase();
  return /(thpt|tot-nghiep|tốt nghiệp|gdpt|lop-12|lớp 12|2k8|2k9|so-gd|sở gd)/.test(hay);
}

/**
 * Loads static + dynamic SEO corpus for G2, G3, G4 gates.
 * Supports both Supabase JS serverClient AND raw REST rows (from PC daemon).
 */
export async function loadFullSiteSeoCorpus({
  serverClient = null,
  publishedPillarsRows = null,
  recentQueueRows = null,
} = {}) {
  const existingPathsSet = new Set();
  const existingKeywords = [];
  const existingBodies = [];

  const registerEntry = (entryPath, keyword, title, bodyText = "") => {
    if (!entryPath) return;
    existingPathsSet.add(entryPath);
    existingKeywords.push({
      path: entryPath,
      keyword: String(keyword || title || "").trim(),
      title: String(title || keyword || "").trim(),
    });
    if (bodyText && bodyText.length >= 120) {
      existingBodies.push(bodyText);
    }
  };

  // 1. Static Blog Posts (data/seo/blog_posts.json)
  const staticBlogs = readJsonSafe("data/seo/blog_posts.json", []);
  for (const b of staticBlogs) {
    registerEntry(
      `/bai-viet/${b.slug}`,
      b.title,
      b.title,
      flattenSectionsText(b.title, b.summary, b.sections, b.faqs)
    );
  }

  // 2. Confusable Pairs (/phan-biet/[slug])
  const confRaw = readJsonSafe("data/seo/confusable_pairs.json", []);
  const confList = Array.isArray(confRaw) ? confRaw : confRaw.pairs || [];
  for (const c of confList) {
    if (!c?.slug) continue;
    registerEntry(`/phan-biet/${c.slug}`, c.targetKeyword || c.title, c.title);
  }

  // 3. THPT Drills & Province Silos (data/seo/thpt_seo_index.json)
  const thptIdx = readJsonSafe("data/seo/thpt_seo_index.json", { drills: [], provinces: [] });
  for (const dr of thptIdx.drills || []) {
    registerEntry(`/luyen-thi-thpt/${dr.seoSlug}`, dr.targetKeyword || dr.title, dr.title);
  }
  for (const pr of thptIdx.provinces || []) {
    registerEntry(`/de-thi-thpt/tinh/${pr.provinceSlug}`, `đề thi thử tiếng anh thpt ${pr.provinceName}`, pr.seoTitle);
  }

  // 3b. Dictation SEO Silo & Benchmark (data/seo/dictation/index.json)
  registerEntry("/nghe-chep-chinh-ta", "nghe chép chính tả tiếng anh miễn phí", "Nghe Chép Chính Tả Tiếng Anh Online Miễn Phí");
  registerEntry("/thong-ke-nghe-tieng-anh-toeic", "thống kê bài nghe toeic nối âm đuôi ed", "Thống Kê Thực Nghiệm 1.620 Bài Nghe TOEIC");
  const dictIdx = readJsonSafe("data/seo/dictation/index.json", { coreSections: [], topics: [] });
  for (const cs of dictIdx.coreSections || []) {
    registerEntry(`/nghe-chep-chinh-ta/${cs.slug}`, cs.title, cs.title);
  }
  for (const tp of dictIdx.topics || []) {
    registerEntry(`/nghe-chep-chinh-ta/chu-de/${tp.slug}`, `nghe chép chính tả chủ đề ${tp.title}`, tp.title);
  }

  // 4. Dynamic Published Pillars & Queue from Supabase
  let dynPillars = publishedPillarsRows;
  let queueRows = recentQueueRows;

  if (serverClient && (!dynPillars || !queueRows)) {
    const [pRes, qRes] = await Promise.all([
      !dynPillars
        ? serverClient
            .from("seo_published_pillars")
            .select("slug, title, target_keyword, answer_first, sections_json, faqs_json, status")
            .eq("status", "published")
            .limit(150)
        : Promise.resolve({ data: dynPillars }),
      !queueRows
        ? serverClient
            .from("seo_content_queue")
            .select("target_path, title, target_keyword, task_type, status, created_at")
            .order("created_at", { ascending: false })
            .limit(80)
        : Promise.resolve({ data: queueRows }),
    ]);
    dynPillars = pRes?.data || [];
    queueRows = qRes?.data || [];
  }

  for (const row of dynPillars || []) {
    if (!row?.slug) continue;
    registerEntry(
      `/bai-viet/${row.slug}`,
      row.target_keyword || row.title,
      row.title,
      flattenSectionsText(row.title, row.answer_first, row.sections_json, row.faqs_json)
    );
  }

  const weekAgoIso = new Date(Date.now() - 7 * 86400000).toISOString();
  let pillars7d = 0;
  let vocab7d = 0;

  for (const q of queueRows || []) {
    if (q?.target_path && q.status !== "rejected" && q.status !== "rolled_back") {
      existingPathsSet.add(q.target_path);
      if (q.target_keyword || q.title) {
        existingKeywords.push({
          path: q.target_path,
          keyword: String(q.target_keyword || q.title),
          title: String(q.title || q.target_keyword),
        });
      }
    }
    if (
      (q?.status === "published" || q?.status === "approved") &&
      String(q?.created_at || "") >= weekAgoIso
    ) {
      if (q.task_type === "NEW_PILLAR") pillars7d += 1;
      if (q.task_type === "ENRICH_VOCAB_BATCH") vocab7d += 1;
    }
  }

  return {
    existingPaths: Array.from(existingPathsSet),
    existingPathsSet,
    existingKeywords,
    existingBodies,
    publishedLast7Days: {
      pillars: pillars7d,
      vocab: vocab7d,
    },
  };
}

/**
 * Smart Weighted Backlog Selector:
 * Combines item.priority_score + Seasonality Boost + Vertical Alternation (THPT <-> TOEIC/BoFU)
 * + Revenue Boost so high-demand THPT topics never starve at the bottom of CONTENT_BACKLOG.json.
 */
export function selectNextSmartBacklogItem({
  backlogItems = [],
  existingPathsSet = new Set(),
  recentQueueRows = [],
  seasonality = null,
} = {}) {
  const candidates = (backlogItems || []).filter((i) => {
    if (!i || i.status !== "planned") return false;
    if (i.type && i.type !== "pillar_article") return false;
    const p = i.target_path || `/bai-viet/${String(i.id || "").toLowerCase()}`;
    return !existingPathsSet.has(p);
  });

  if (candidates.length === 0) return null;

  // Determine vertical of most recent pillar in queue so we naturally alternate THPT <-> TOEIC
  const lastPillar = (recentQueueRows || []).find(
    (q) => q && q.task_type === "NEW_PILLAR" && q.status !== "rejected"
  );
  const lastWasThpt = lastPillar ? isThptVerticalItem(lastPillar) : false;
  const recClusters = new Set(seasonality?.recommendedClusters || []);

  const scored = candidates.map((item) => {
    const base = Number(item.priority_score || 80);
    const isThpt = isThptVerticalItem(item);
    const isBofu = String(item.funnel || "").toUpperCase() === "BOFU";

    let seasonBoost = 0;
    if (isThpt && (recClusters.has("thpt_exam_hub") || recClusters.has("thpt"))) {
      seasonBoost += 10;
    } else if (item.cluster && recClusters.has(item.cluster)) {
      seasonBoost += 7;
    }
    if (isBofu) seasonBoost += 5;

    // Alternation boost: if last article was NOT THPT, give THPT +14 so THPT launches immediately & alternates!
    const alternationBoost = isThpt !== lastWasThpt ? 14 : 0;

    return {
      item,
      effectiveScore: base + seasonBoost + alternationBoost,
    };
  });

  scored.sort((a, b) => b.effectiveScore - a.effectiveScore);
  return scored[0].item;
}
