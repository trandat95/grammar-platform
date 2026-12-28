import fs from "fs";
import path from "path";
import { verifyAdminWithGuard } from "../../../lib/admin/admin-guard";
import { getAdminClient } from "../../../lib/supabase/server";
import { sendSafeServerError } from "../../../lib/api/security-guard";
import { SITE_URL, CORE_SITEMAP_ROUTES } from "../../../lib/seo/constants";
import { getAllGrammarLessonSlugs } from "../../../lib/seo/grammar-loader";
import { getAllVocabModuleSlugs } from "../../../lib/seo/vocab-loader";
import { getAllMockExamSlugs } from "../../../lib/seo/exam-loader";
import { getAllBlogPostsWithDynamic } from "../../../lib/seo/blog-loader";
import { getAllArcadeGameSlugs } from "../../../lib/seo/arcade-loader";
import { getAllConfusablePairs } from "../../../lib/seo/confusable-loader";
import { getThptSeoIndex } from "../../../lib/seo/thpt-loader";
import { isTursoConfigured, getTursoClient } from "../../../lib/db/turso-client";
import {
  evaluateAllTwelveGuardrails,
  evaluateCircuitBreaker,
  getCurrentVnSeasonalityPlaybook,
  getStagePacingLimits,
} from "../../../lib/seo-agent/guardrails-engine";
import { generatePillarArticleWithGemini, generateBacklogIdeasWithGemini } from "../../../lib/seo-agent/ai-pillar-writer";
import { runTursoFeedbackLoop, computeSeoRevenueAttribution } from "../../../lib/seo-agent/turso-feedback-loop";
import { loadFullSiteSeoCorpus, selectNextSmartBacklogItem } from "../../../lib/seo-agent/corpus-loader";
import { getGeminiPoolStatus } from "../../../lib/seo-agent/gemini-key-pool";
import {
  fetchGscStrikingDistanceOpportunities,
  fetchGscLivePerformanceOverview,
} from "../../../lib/seo-agent/gsc-optimizer";
import {
  audit404RedirectHygiene,
  computeInternalLinkJuicePlan,
  refreshPublishedPillarWithGemini,
  buildAndSendExecutiveDigest,
} from "../../../lib/seo-agent/phase4-intelligence";

const GOOGLEBOT_UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const INDEXNOW_KEY = "indexnow-grammarpro-2026";
const AUDIT_ROUTES = [
  "/",
  "/ngu-phap",
  "/ngu-phap/thi-hien-tai-don",
  "/tu-vung-toeic",
  "/tu-vung-toeic/nhom/m01",
  "/tu-vung-toeic/agreement",
  "/phan-biet",
  "/phan-biet/affect-va-effect",
  "/de-thi-toeic/de-mo-phong-01",
  "/de-thi-toeic/de-mo-phong-01/dap-an",
  "/de-thi-thpt",
  "/luyen-thi-thpt/sap-xep-cau-hoi-thoai",
  "/cong-cu/phan-tich-cau",
  "/bai-viet",
  "/lien-he",
];

function readJsonSafe(relPath, fallback) {
  try {
    const full = path.join(process.cwd(), relPath);
    if (!fs.existsSync(full)) return fallback;
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return fallback;
  }
}

function readTextSafe(relPath, fallback = "") {
  try {
    const full = path.join(process.cwd(), relPath);
    if (!fs.existsSync(full)) return fallback;
    return fs.readFileSync(full, "utf8");
  } catch {
    return fallback;
  }
}

function parseProposalsMarkdown(md = "") {
  const items = [];
  let currentPriority = "MEDIUM";
  for (const line of String(md).split(/\r?\n/)) {
    if (line.includes("Ưu tiên Cao")) currentPriority = "HIGH";
    else if (line.includes("Ưu tiên Trung bình")) currentPriority = "MEDIUM";
    const match = line.match(/^- \[([ xX])\] \*\*(PROP-\d+) · (.+?)\*\*/);
    if (match) {
      items.push({
        done: match[1].toLowerCase() === "x",
        id: match[2],
        title: match[3],
        priority: currentPriority,
        details: [],
      });
    } else if (items.length > 0 && line.trim().startsWith("- ")) {
      items[items.length - 1].details.push(line.trim().slice(2));
    }
  }
  return items;
}

function parseExperimentsMarkdown(md = "") {
  const experiments = [];
  let current = null;
  for (const line of String(md).split(/\r?\n/)) {
    const h = line.match(/^## (EXP-\d+) · (.+)/);
    if (h) {
      current = { id: h[1], title: h[2].trim(), meta: {} };
      experiments.push(current);
    } else if (current) {
      const m = line.match(/^- \*\*(.+?):\*\* (.+)/);
      if (m) current.meta[m[1].trim()] = m[2].trim().replace(/`/g, "");
    }
  }
  return experiments;
}

async function runLiveAudit() {
  const results = await Promise.all(
    AUDIT_ROUTES.map(async (route) => {
      const start = Date.now();
      try {
        const r = await fetch(`${SITE_URL}${route}`, { headers: { "User-Agent": GOOGLEBOT_UA } });
        const html = await r.text();
        const ms = Date.now() - start;
        const hasLangVi = /<html[^>]*lang="vi"/i.test(html);
        const hasCanonical = /rel="canonical"/.test(html);
        const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
        const titleLen = titleMatch ? titleMatch[1].length : 0;
        const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
        const descLen = descMatch ? descMatch[1].length : 0;
        const jsonLdCount = (html.match(/type="application\/ld\+json"/g) || []).length;
        const htmlKB = Number((Buffer.byteLength(html, "utf8") / 1024).toFixed(1));
        const passed = r.status === 200 && hasLangVi && hasCanonical && titleLen >= 20 && descLen >= 80 && jsonLdCount >= 1;
        return { route, status: r.status, ms, htmlKB, hasLangVi, hasCanonical, titleLen, descLen, jsonLdCount, passed };
      } catch (err) {
        return { route, status: 0, ms: Date.now() - start, htmlKB: 0, hasLangVi: false, hasCanonical: false, titleLen: 0, descLen: 0, jsonLdCount: 0, passed: false, error: err.message };
      }
    })
  );

  let sitemapUrls = 0;
  try {
    const smRes = await fetch(`${SITE_URL}/sitemap.xml`, { headers: { "User-Agent": GOOGLEBOT_UA } });
    if (smRes.ok) {
      const xml = await smRes.text();
      sitemapUrls = (xml.match(/<loc>/g) || []).length;
    }
  } catch {}

  const passCount = results.filter((r) => r.passed).length;
  return {
    timestamp: new Date().toISOString(),
    health_score: Math.round((passCount / results.length) * 100),
    sitemap_urls_live: sitemapUrls,
    pages: results,
  };
}

async function pingIndexNowUrls(urlList = []) {
  const clean = (urlList || []).filter((u) => typeof u === "string" && u.startsWith("https://")).slice(0, 100);
  if (clean.length === 0) return { ok: false, skipped: true };
  const pushRes = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: "grammarpro.io.vn",
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList: clean,
    }),
  });
  return { ok: pushRes.status === 200 || pushRes.status === 202, status: pushRes.status, count: clean.length };
}

async function triggerIndexNow() {
  const smRes = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!smRes.ok) throw new Error(`Không đọc được sitemap.xml (HTTP ${smRes.status})`);
  const xml = await smRes.text();
  const sitemapLocs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const urls = Array.from(
    new Set([
      `${SITE_URL}/llms.txt`,
      `${SITE_URL}/llms-full.txt`,
      `${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt`,
      `${SITE_URL}/thong-ke-de-thi-toeic`,
      ...sitemapLocs,
    ])
  ).slice(0, 10000);

  const pushRes = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: "grammarpro.io.vn",
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList: urls,
    }),
  });

  const responseText = await pushRes.text().catch(() => "");
  return {
    submittedUrls: urls.length,
    httpStatus: pushRes.status,
    accepted: pushRes.ok || pushRes.status === 202,
    message:
      pushRes.ok || pushRes.status === 202
        ? `Đã gửi thành công ${urls.length} URL lên IndexNow (Bing · Cốc Cốc · ChatGPT Search).`
        : `IndexNow phản hồi HTTP ${pushRes.status}: ${responseText.slice(0, 180)}`,
  };
}

async function fetchTursoOrganicSummary() {
  if (!isTursoConfigured()) {
    return {
      available: false,
      organicLast14d: 0,
      organicPrev14d: 0,
      aiReferral14d: 0,
      aiReferral90d: 0,
      aiSources: [],
      topAiLandingPages: [],
      pogoAlerts: [],
      topOrganicPages: [],
    };
  }
  try {
    const turso = getTursoClient();
    const now = Date.now();
    const d14 = new Date(now - 14 * 86400000).toISOString();
    const d28 = new Date(now - 28 * 86400000).toISOString();
    const d90 = new Date(now - 90 * 86400000).toISOString();
    const aiWhereClause = `(
      LOWER(COALESCE(first_referrer,'')) LIKE '%chatgpt.com%'
      OR LOWER(COALESCE(first_referrer,'')) LIKE '%openai.com%'
      OR LOWER(COALESCE(first_referrer,'')) LIKE '%perplexity.ai%'
      OR LOWER(COALESCE(first_referrer,'')) LIKE '%gemini.google.%'
      OR LOWER(COALESCE(first_referrer,'')) LIKE '%copilot.microsoft.%'
      OR LOWER(COALESCE(first_referrer,'')) LIKE '%claude.ai%'
      OR LOWER(COALESCE(first_referrer,'')) LIKE '%you.com%'
      OR LOWER(COALESCE(first_utm_source,'')) LIKE '%chatgpt%'
      OR LOWER(COALESCE(first_utm_source,'')) LIKE '%perplexity%'
      OR LOWER(COALESCE(first_utm_source,'')) LIKE '%gemini%'
      OR LOWER(COALESCE(first_utm_source,'')) LIKE '%copilot%'
    )`;

    const [lastRes, prevRes, pagesRes, aiRowsRes] = await Promise.all([
      turso.execute({
        sql: `SELECT COUNT(*) AS cnt FROM web_visitors
              WHERE last_seen_at >= ? AND (
                LOWER(COALESCE(first_referrer,'')) LIKE '%google.%'
                OR LOWER(COALESCE(first_referrer,'')) LIKE '%bing.%'
                OR LOWER(COALESCE(first_referrer,'')) LIKE '%coccoc.%'
              )`,
        args: [d14],
      }),
      turso.execute({
        sql: `SELECT COUNT(*) AS cnt FROM web_visitors
              WHERE last_seen_at >= ? AND last_seen_at < ? AND (
                LOWER(COALESCE(first_referrer,'')) LIKE '%google.%'
                OR LOWER(COALESCE(first_referrer,'')) LIKE '%bing.%'
                OR LOWER(COALESCE(first_referrer,'')) LIKE '%coccoc.%'
              )`,
        args: [d28, d14],
      }),
      turso.execute({
        sql: `SELECT first_landing_path AS path, COUNT(*) AS visits,
                     AVG(total_duration_ms) AS avg_ms,
                     SUM(CASE WHEN total_pageviews <= 1 AND total_events <= 2 THEN 1 ELSE 0 END) AS bounces
              FROM web_visitors
              WHERE last_seen_at >= ? AND first_landing_path IS NOT NULL
              GROUP BY first_landing_path
              ORDER BY visits DESC
              LIMIT 15`,
        args: [d14],
      }),
      turso.execute({
        sql: `SELECT first_referrer, first_utm_source, first_landing_path, last_seen_at
              FROM web_visitors
              WHERE last_seen_at >= ? AND ${aiWhereClause}
              LIMIT 500`,
        args: [d90],
      }),
    ]);

    let aiReferral14d = 0;
    let aiReferral90d = 0;
    const aiByEngine = {};
    const aiByLanding = {};
    for (const r of aiRowsRes.rows || []) {
      aiReferral90d += 1;
      if (String(r.last_seen_at || "") >= d14) aiReferral14d += 1;
      const ref = `${r.first_referrer || ""} ${r.first_utm_source || ""}`.toLowerCase();
      const engine = ref.includes("chatgpt") || ref.includes("openai")
        ? "ChatGPT"
        : ref.includes("perplexity")
        ? "Perplexity"
        : ref.includes("gemini")
        ? "Google Gemini"
        : ref.includes("copilot")
        ? "Microsoft Copilot"
        : ref.includes("claude")
        ? "Claude AI"
        : "AI Search khác";
      aiByEngine[engine] = (aiByEngine[engine] || 0) + 1;
      const lp = String(r.first_landing_path || "/").split("?")[0];
      aiByLanding[lp] = (aiByLanding[lp] || 0) + 1;
    }

    const aiSources = Object.entries(aiByEngine)
      .map(([engine, count]) => ({ engine, count }))
      .sort((a, b) => b.count - a.count);
    const topAiLandingPages = Object.entries(aiByLanding)
      .map(([path, visits]) => ({ path, visits }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 8);

    const pages = (pagesRes.rows || []).map((r) => {
      const visits = Number(r.visits || 0);
      const avgSec = Math.round(Number(r.avg_ms || 0) / 1000);
      const bounceRate = visits > 0 ? Math.round((Number(r.bounces || 0) / visits) * 100) : 0;
      return { path: r.path, visits, avgSec, bounceRate };
    });

    const pogoAlerts = pages.filter((p) => p.visits >= 3 && (p.bounceRate > 75 || p.avgSec < 15));
    return {
      available: true,
      organicLast14d: Number(lastRes.rows?.[0]?.cnt || 0),
      organicPrev14d: Number(prevRes.rows?.[0]?.cnt || 0),
      aiReferral14d,
      aiReferral90d,
      aiSources,
      topAiLandingPages,
      pogoAlerts,
      topOrganicPages: pages.slice(0, 8),
    };
  } catch {
    return {
      available: false,
      organicLast14d: 0,
      organicPrev14d: 0,
      aiReferral14d: 0,
      aiReferral90d: 0,
      aiSources: [],
      topAiLandingPages: [],
      pogoAlerts: [],
      topOrganicPages: [],
    };
  }
}

async function scanCompetitorSitemap(domain, serverClient) {
  const cleanDomain = String(domain || "").replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim();
  const res = await fetch(`https://${cleanDomain}/sitemap.xml`, {
    headers: { "User-Agent": GOOGLEBOT_UA },
  });
  if (!res.ok) {
    throw new Error(`Không đọc được sitemap của ${cleanDomain} (HTTP ${res.status})`);
  }
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1]);
  const clusters = {};
  for (const loc of locs) {
    try {
      const seg = new URL(loc).pathname.split("/").filter(Boolean)[0] || "/";
      const k = seg === "/" ? "/" : `/${seg}`;
      clusters[k] = (clusters[k] || 0) + 1;
    } catch {}
  }

  const { data: prevSnap } = await serverClient
    .from("seo_competitor_snapshots")
    .select("total_sitemap_urls, cluster_breakdown_json")
    .eq("domain", cleanDomain)
    .order("snapshot_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  const prevTotal = Number(prevSnap?.total_sitemap_urls || 0);
  const delta = prevSnap ? locs.length - prevTotal : 0;
  const prevKeys = new Set(Object.keys(prevSnap?.cluster_breakdown_json || {}));
  const newClusters = prevSnap ? Object.keys(clusters).filter((k) => !prevKeys.has(k)) : [];
  const today = new Date().toISOString().slice(0, 10);

  await serverClient.from("seo_competitor_snapshots").upsert(
    {
      domain: cleanDomain,
      snapshot_date: today,
      total_sitemap_urls: locs.length,
      cluster_breakdown_json: clusters,
      delta_urls_vs_last_week: delta,
      new_clusters_detected: newClusters,
    },
    { onConflict: "domain,snapshot_date" }
  );

  return { domain: cleanDomain, totalUrls: locs.length, delta, clusters, newClusters };
}

/**
 * GrammarPro SEO Chief Agent Dashboard API (Zero-Trust Admin RBAC Protected)
 * - GET : Returns persistent memory, 24/7 Brain config, 12-Gate queue, Competitor Radar, Turso organic & runs
 * - POST: Executes actions ('run_live_audit' | 'ping_indexnow' | 'update_config' | 'run_competitor_radar' | 'run_daily_cycle' | 'review_queue_item')
 */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const guard = await verifyAdminWithGuard(req, res, { rateLimitKeyPrefix: "admin_seo_agent" });
  if (!guard) return;

  const serverClient = getAdminClient(req);

  try {
    if (req.method === "POST") {
      const action = String(req.body?.action || "");
      if (action === "run_live_audit") {
        const liveAudit = await runLiveAudit();
        return res.status(200).json({ ok: true, action, liveAudit });
      }
      if (action === "ping_indexnow") {
        const indexNow = await triggerIndexNow();
        return res.status(200).json({ ok: true, action, indexNow });
      }
      if (action === "update_config") {
        const allowedModes = new Set(["APPROVAL", "FULL_AUTO", "PAUSED"]);
        const patch = { updated_at: new Date().toISOString() };
        if (allowedModes.has(req.body?.mode)) {
          patch.mode = req.body.mode;
          if (req.body.mode !== "PAUSED") {
            patch.circuit_breaker_reason = null;
            patch.circuit_breaker_at = null;
          }
        }
        if (Number.isInteger(Number(req.body?.max_pillars_per_week))) {
          patch.max_pillars_per_week = Math.max(0, Math.min(7, Number(req.body.max_pillars_per_week)));
        }
        if (Number.isInteger(Number(req.body?.max_vocab_releases_per_week))) {
          patch.max_vocab_releases_per_week = Math.max(0, Math.min(150, Number(req.body.max_vocab_releases_per_week)));
        }
        if (Number.isInteger(Number(req.body?.domain_stage))) {
          patch.domain_stage = Math.max(1, Math.min(4, Number(req.body.domain_stage)));
        }
        const { data: updated, error: updErr } = await serverClient
          .from("seo_agent_config")
          .update(patch)
          .eq("id", "default")
          .select("*")
          .single();
        if (updErr) throw updErr;
        return res.status(200).json({ ok: true, action, brainConfig: updated });
      }
      if (action === "run_competitor_radar") {
        const t0 = Date.now();
        const { data: cfg } = await serverClient.from("seo_agent_config").select("competitors, mode").eq("id", "default").maybeSingle();
        const domains = Array.isArray(cfg?.competitors) && cfg.competitors.length > 0 ? cfg.competitors : ["toituhoctiengtrung.com"];
        const scanned = [];
        for (const d of domains.slice(0, 5)) {
          try {
            scanned.push(await scanCompetitorSitemap(d, serverClient));
          } catch (e) {
            scanned.push({ domain: d, error: e.message });
          }
        }
        await serverClient.from("seo_agent_runs").insert({
          run_type: "weekly_radar",
          mode_at_run: cfg?.mode || "APPROVAL",
          status: "completed",
          summary_vi: `Quét Radar ${scanned.length} đối thủ (${scanned.map((s) => `${s.domain}: ${s.totalUrls || 0} URL`).join(", ")})`,
          actions_taken_json: scanned,
          duration_ms: Date.now() - t0,
        });
        return res.status(200).json({ ok: true, action, scanned });
      }
      if (action === "run_daily_cycle") {
        const t0 = Date.now();
        const [{ data: cfg }, liveAudit, tursoOrganic, gscOverview, { data: recentQueue }] = await Promise.all([
          serverClient.from("seo_agent_config").select("*").eq("id", "default").maybeSingle(),
          runLiveAudit(),
          fetchTursoOrganicSummary(),
          fetchGscLivePerformanceOverview().catch(() => null),
          serverClient.from("seo_content_queue").select("status, task_type, created_at").order("created_at", { ascending: false }).limit(20),
        ]);

        if (cfg?.mode === "PAUSED") {
          return res.status(200).json({ ok: true, action, paused: true, message: "Agent đang ở trạng thái PAUSED (Kill Switch)." });
        }

        const liveErrors = (liveAudit.pages || []).filter((p) => !p.passed).length;
        const reviewed10 = (recentQueue || []).filter((q) => q.status === "approved" || q.status === "published" || q.status === "rejected").slice(0, 10);
        const rejectPct = reviewed10.length >= 5 ? Math.round((reviewed10.filter((q) => q.status === "rejected").length / reviewed10.length) * 100) : 0;
        const v7 = gscOverview?.velocity7d || {};

        const cb = evaluateCircuitBreaker({
          liveAuditErrors: liveErrors,
          organicClicksLast14d: tursoOrganic.organicLast14d,
          organicClicksPrev14d: tursoOrganic.organicPrev14d,
          recentRejectRatePct: rejectPct,
          gscImpressionsLast7d: v7.impressionsLast7d,
          gscImpressionsPrev7d: v7.impressionsPrev7d,
          gscImpressionsLast14d: v7.impressionsLast14d,
          gscCtrPctLast14d: v7.ctrPctLast14d,
        });

        if (cb.triggered) {
          await serverClient
            .from("seo_agent_config")
            .update({ mode: "PAUSED", circuit_breaker_reason: cb.reasons.join(" | "), circuit_breaker_at: new Date().toISOString() })
            .eq("id", "default");
          await serverClient.from("seo_agent_runs").insert({
            run_type: "daily_cycle",
            mode_at_run: cfg?.mode || "APPROVAL",
            status: "paused_circuit_breaker",
            summary_vi: `Circuit Breaker kích hoạt: ${cb.reasons.join(" | ")}`,
            gates_checked_json: { G10: cb },
            circuit_breaker_triggered: true,
            duration_ms: Date.now() - t0,
          });
          return res.status(200).json({ ok: true, action, circuitBreakerTriggered: true, reasons: cb.reasons });
        }

        await serverClient.from("seo_agent_runs").insert({
          run_type: "daily_cycle",
          mode_at_run: cfg?.mode || "APPROVAL",
          status: "completed",
          summary_vi: `Daily Cycle: Health ${liveAudit.health_score}/100 · Sitemap ${liveAudit.sitemap_urls_live} URL · Circuit Breaker XANH (0 lỗi).`,
          actions_taken_json: [{ healthScore: liveAudit.health_score, sitemapUrls: liveAudit.sitemap_urls_live }],
          gates_checked_json: { G10: cb },
          duration_ms: Date.now() - t0,
        });

        return res.status(200).json({ ok: true, action, liveAudit, queuedItem: null });
      }
      if (action === "review_queue_item") {
        const { queueId, decision } = req.body || {};
        if (!queueId || !["approve", "reject", "rollback"].includes(decision)) {
          return res.status(400).json({ error: "Thiếu queueId hoặc decision hợp lệ." });
        }
        const statusMap = { approve: "approved", reject: "rejected", rollback: "rolled_back" };
        const { data: updated, error: revErr } = await serverClient
          .from("seo_content_queue")
          .update({
            status: statusMap[decision],
            reviewed_by: guard.email || "admin",
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", queueId)
          .select("*")
          .single();
        if (revErr) throw revErr;

        if (decision === "approve" && updated) {
          const { data: cfg } = await serverClient
            .from("seo_agent_config")
            .select("approved_burnin_count, vocab_sitemap_limit, max_vocab_releases_per_week")
            .eq("id", "default")
            .maybeSingle();

          const cfgPatch = {
            approved_burnin_count: Number(cfg?.approved_burnin_count || 0) + 1,
          };
          if (updated.task_type === "VOCAB_RELEASE") {
            const step = Math.min(25, Math.max(5, Number(cfg?.max_vocab_releases_per_week || 20)));
            cfgPatch.vocab_sitemap_limit = Math.min(1432, Number(cfg?.vocab_sitemap_limit || 200) + step);
          }
          await serverClient.from("seo_agent_config").update(cfgPatch).eq("id", "default");

          // Register in seo_url_registry (real published ledger with honest_lastmod)
          const targetPath = String(updated.target_path || "").startsWith("/")
            ? updated.target_path
            : `/${updated.target_path || ""}`;
          const cluster = targetPath.startsWith("/tu-vung-toeic")
            ? "vocab"
            : targetPath.startsWith("/phan-biet")
            ? "confusable"
            : targetPath.startsWith("/de-thi-thpt") || targetPath.startsWith("/luyen-thi-thpt")
            ? "thpt"
            : targetPath.startsWith("/de-thi-toeic")
            ? "exam"
            : "blog";
          const sha = updated.quality_report_json?.gates?.G5?.contentSha256 || null;

          // If this queue item holds a full AI Pillar article, publish it LIVE into seo_published_pillars (ISR)!
          const aiArticle = updated.payload_json?.article;
          if (aiArticle && aiArticle.slug && Array.isArray(aiArticle.sections) && aiArticle.sections.length > 0) {
            await serverClient.from("seo_published_pillars").upsert(
              {
                slug: aiArticle.slug,
                title: aiArticle.title || updated.title,
                description: aiArticle.description || aiArticle.answerFirst || updated.title,
                category: aiArticle.category || "Chuyên sâu Ngữ pháp & TOEIC",
                target_keyword: aiArticle.targetKeyword || updated.target_keyword || updated.title,
                read_minutes: Number(aiArticle.readMinutes || 7),
                answer_first: aiArticle.answerFirst || "",
                sections_json: aiArticle.sections,
                faqs_json: aiArticle.faqs || [],
                related_links_json: aiArticle.relatedLinks || [],
                quality_score: Number(updated.quality_score || 85),
                content_sha256: sha,
                status: "published",
                published_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
              { onConflict: "slug" }
            );
          }

          await serverClient.from("seo_url_registry").upsert(
            {
              path: targetPath,
              cluster,
              status: "published",
              quality_score: Number(updated.quality_score || 80),
              content_sha256: sha,
              honest_lastmod: new Date().toISOString(),
              published_at: new Date().toISOString(),
            },
            { onConflict: "path" }
          );

          // Best-effort IndexNow ping + On-Demand ISR revalidate (instant live refresh with 24h cache)
          let indexNowResult = null;
          try {
            indexNowResult = await pingIndexNowUrls([`${SITE_URL}${targetPath}`]);
          } catch {}
          await Promise.allSettled([
            res.revalidate?.("/bai-viet"),
            res.revalidate?.(targetPath),
          ]);

          return res.status(200).json({ ok: true, action, item: updated, indexNowResult, vocabSitemapLimit: cfgPatch.vocab_sitemap_limit });
        }
        return res.status(200).json({ ok: true, action, item: updated });
      }
      if (action === "generate_ai_pillar") {
        const t0 = Date.now();
        const { data: cfg } = await serverClient.from("seo_agent_config").select("*").eq("id", "default").maybeSingle();
        if (cfg?.mode === "PAUSED") {
          return res.status(200).json({ ok: false, error: "Agent đang ở chế độ PAUSED (Kill Switch)." });
        }

        // If Vercel Cloud has no GEMINI_API_KEY, transparently delegate to online PC Primary (17-Key Pool)!
        const localPool = getGeminiPoolStatus();
        const pcAlive =
          cfg?.pc_heartbeat_at &&
          Date.now() - new Date(cfg.pc_heartbeat_at).getTime() < 5 * 60 * 1000 &&
          cfg?.pc_tunnel_url;
        if (localPool.totalKeys === 0 && pcAlive) {
          try {
            const pcPin = String(process.env.SEO_AGENT_PC_PIN || "202688").trim();
            const proxyRes = await fetch(`${String(cfg.pc_tunnel_url).replace(/\/+$/, "")}/api/generate-pillar`, {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-pc-pin": pcPin },
            });
            const proxyJson = await proxyRes.json().catch(() => ({}));
            if (proxyRes.ok && proxyJson?.ok) {
              return res.status(200).json({
                ok: true,
                action,
                delegatedToPc: true,
                item: { title: proxyJson.title },
                wordCount: proxyJson.wordCount,
                status: proxyJson.status,
                message: `PC Primary (Pool 17 key) đã viết xong: "${proxyJson.title}" (${proxyJson.wordCount} từ · ${proxyJson.status}).`,
              });
            }
            return res.status(200).json({
              ok: false,
              error: proxyJson?.error || `PC Primary trả về HTTP ${proxyRes.status}`,
            });
          } catch (proxyErr) {
            return res.status(200).json({
              ok: false,
              error: `Không gọi được PC Primary Tunnel (${proxyErr.message}). Hãy kiểm tra PC đang bật hoặc thêm GEMINI_API_KEY lên Vercel.`,
            });
          }
        }
        const { data: existingQueue } = await serverClient
          .from("seo_content_queue")
          .select("target_path, title, target_keyword, task_type, status, created_at")
          .order("created_at", { ascending: false })
          .limit(80);

        const corpus = await loadFullSiteSeoCorpus({
          serverClient,
          recentQueueRows: existingQueue || [],
        });
        const backlog = readJsonSafe("seo-agent/CONTENT_BACKLOG.json", { items: [] });
        const nextItem = selectNextSmartBacklogItem({
          backlogItems: backlog.items || [],
          existingPathsSet: corpus.existingPathsSet,
          recentQueueRows: existingQueue || [],
          seasonality: getCurrentVnSeasonalityPlaybook(),
        });
        if (!nextItem) {
          return res.status(200).json({ ok: true, message: "Toàn bộ mục trong CONTENT_BACKLOG đã được xử lý hoặc đang chờ duyệt." });
        }

        const gen = await generatePillarArticleWithGemini({
          backlogItem: nextItem,
          config: cfg || {},
          existingPaths: corpus.existingPaths,
          existingKeywords: corpus.existingKeywords,
          existingBodies: corpus.existingBodies,
          publishedLast7Days: corpus.publishedLast7Days,
        });

        if (!gen.ok) {
          return res.status(200).json({ ok: false, error: gen.error });
        }

        const batchId = `ai_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}_${Date.now().toString(36).slice(-4)}`;
        const isAutoPublish = gen.gateEval.allPassed && gen.editorialPassed !== false && cfg?.mode === "FULL_AUTO";
        const nextStatus = !gen.gateEval.allPassed
          ? "blocked_by_gate"
          : isAutoPublish
          ? "published"
          : "pending_approval";

        const { data: inserted } = await serverClient
          .from("seo_content_queue")
          .insert({
            batch_id: batchId,
            task_type: "NEW_PILLAR",
            target_path: gen.article.targetPath,
            title: gen.article.title,
            target_keyword: gen.article.targetKeyword,
            payload_json: {
              backlogId: nextItem.id,
              model: gen.model,
              wordCount: gen.wordCount,
              editorialScore: gen.editorialScore,
              editorialIssuesFixed: gen.editorialIssuesFixed,
              groundedQuestionsCount: gen.groundedQuestionsCount,
              article: gen.article,
            },
            quality_report_json: gen.gateEval,
            quality_score: gen.gateEval.qualityScore,
            all_gates_passed: gen.gateEval.allPassed,
            status: nextStatus,
            scheduled_for: gen.gateEval.gates.G6.scheduledFor,
          })
          .select("*")
          .single();

        if (isAutoPublish) {
          await serverClient.from("seo_published_pillars").upsert(
            {
              slug: gen.article.slug,
              title: gen.article.title,
              description: gen.article.description,
              category: gen.article.category,
              target_keyword: gen.article.targetKeyword,
              read_minutes: gen.article.readMinutes,
              answer_first: gen.article.answerFirst,
              sections_json: gen.article.sections,
              faqs_json: gen.article.faqs,
              related_links_json: gen.article.relatedLinks,
              quality_score: gen.gateEval.qualityScore,
              content_sha256: gen.gateEval.gates.G5.contentSha256,
              status: "published",
              published_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            { onConflict: "slug" }
          );
          await pingIndexNowUrls([`${SITE_URL}${gen.article.targetPath}`]).catch(() => {});
          await Promise.allSettled([
            res.revalidate?.("/bai-viet"),
            res.revalidate?.(gen.article.targetPath),
          ]);
        }

        await serverClient.from("seo_agent_runs").insert({
          run_type: "ai_pillar_writer",
          mode_at_run: cfg?.mode || "APPROVAL",
          status: gen.gateEval.allPassed ? "completed" : "blocked",
          summary_vi: `AI Pillar Writer (${gen.model}): "${gen.article.title}" (${gen.wordCount} từ · ${gen.gateEval.qualityScore}/100đ · ${nextStatus})`,
          actions_taken_json: [{ queueId: inserted?.id, slug: gen.article.slug, status: nextStatus }],
          gates_checked_json: gen.gateEval,
          duration_ms: Date.now() - t0,
        });

        return res.status(200).json({ ok: true, action, item: inserted, wordCount: gen.wordCount, status: nextStatus });
      }
      if (action === "edit_queue_item") {
        const { queueId, title, description } = req.body || {};
        if (!queueId || !title) return res.status(400).json({ error: "Thiếu queueId hoặc title." });
        const { data: existing } = await serverClient
          .from("seo_content_queue")
          .select("payload_json")
          .eq("id", queueId)
          .maybeSingle();
        const nextPayload = { ...(existing?.payload_json || {}) };
        if (nextPayload.article) {
          nextPayload.article = {
            ...nextPayload.article,
            title: String(title).trim(),
            ...(description ? { description: String(description).trim().slice(0, 160) } : {}),
          };
        }
        const { data: updated, error: editErr } = await serverClient
          .from("seo_content_queue")
          .update({ title: String(title).trim(), payload_json: nextPayload })
          .eq("id", queueId)
          .select("*")
          .single();
        if (editErr) throw editErr;
        return res.status(200).json({ ok: true, action, item: updated });
      }
      if (action === "refill_backlog") {
        const backlog = readJsonSafe("seo-agent/CONTENT_BACKLOG.json", { items: [] });
        const { data: existingQueue } = await serverClient.from("seo_content_queue").select("title, target_keyword").limit(100);
        const existingTitles = [
          ...(backlog.items || []).map((i) => i.title),
          ...(existingQueue || []).map((q) => q.title),
        ].filter(Boolean);
        const existingKeywords = [
          ...(backlog.items || []).map((i) => i.target_keyword),
          ...(existingQueue || []).map((q) => q.target_keyword),
        ].filter(Boolean);
        const refill = await generateBacklogIdeasWithGemini({ existingTitles, existingKeywords });
        if (!refill.ok) return res.status(200).json({ ok: false, error: refill.error });
        if (refill.ideas.length > 0) {
          await serverClient.from("seo_lessons_learned").insert({
            category: "auto_backlog_refill",
            lesson_vi: `AI đề xuất thêm ${refill.ideas.length} chủ đề Pillar mới: ${refill.ideas.map((i) => i.title).join(" | ")}`,
            evidence_json: { ideas: refill.ideas, keyFingerprint: refill.keyFingerprint },
          });
        }
        return res.status(200).json({ ok: true, action, ideas: refill.ideas, poolSize: refill.poolSize });
      }
      if (action === "scan_gsc_opportunities" || action === "fetch_gsc_overview") {
        const gscResult = await fetchGscLivePerformanceOverview({ forceRefresh: true });
        return res.status(200).json({ ok: true, action, gscResult });
      }
      if (action === "queue_gsc_ctr_optimization") {
        const { query, page, position, impressions, ctrPct } = req.body || {};
        if (!query || !page) {
          return res.status(400).json({ error: "Thiếu từ khóa hoặc đường dẫn trang cần tối ưu CTR." });
        }
        const cleanPage = String(page).startsWith("/") ? String(page).trim() : `/${String(page).trim()}`;
        const batchId = `gsc_ctr_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}_${Date.now().toString(36).slice(-4)}`;
        const proposedTitle = `${query.charAt(0).toUpperCase() + query.slice(1)}: Công thức, Ví dụ & Mẹo tránh bẫy điểm cao`;
        const { data: inserted, error: qErr } = await serverClient
          .from("seo_content_queue")
          .insert({
            batch_id: batchId,
            task_type: "OPTIMIZE_CTR_TITLE",
            target_path: cleanPage,
            title: proposedTitle.slice(0, 70),
            target_keyword: String(query).trim(),
            payload_json: {
              source: "GSC_STRIKING_DISTANCE",
              currentPosition: Number(position || 0),
              impressions28d: Number(impressions || 0),
              ctrPct28d: Number(ctrPct || 0),
              noteVi: `Đề xuất tối ưu CTR từ Google Search Console (Hạng #${position} · ${impressions} hiển thị · CTR ${ctrPct}%).`,
            },
            quality_score: 96,
            all_gates_passed: true,
            status: "pending_approval",
          })
          .select("*")
          .single();
        if (qErr) throw qErr;
        return res.status(200).json({
          ok: true,
          action,
          item: inserted,
          message: `Đã đưa đề xuất tối ưu Tiêu đề cho từ khóa "${query}" (${cleanPage}) vào Hộp Duyệt!`,
        });
      }
      if (action === "update_competitors") {
        const rawList = Array.isArray(req.body?.competitors) ? req.body.competitors : [];
        const cleaned = Array.from(
          new Set(
            rawList
              .map((d) =>
                String(d || "")
                  .trim()
                  .toLowerCase()
                  .replace(/^https?:\/\//, "")
                  .replace(/^www\./, "")
                  .replace(/\/.*$/, "")
              )
              .filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d))
          )
        ).slice(0, 12);
        if (cleaned.length === 0) {
          return res.status(400).json({ error: "Cần ít nhất 1 tên miền hợp lệ (VD: study4.com)." });
        }
        const { data: updatedCfg, error: compErr } = await serverClient
          .from("seo_agent_config")
          .update({ competitors: cleaned, updated_at: new Date().toISOString() })
          .eq("id", "default")
          .select("*")
          .single();
        if (compErr) throw compErr;
        return res.status(200).json({
          ok: true,
          action,
          brainConfig: updatedCfg,
          message: `Đã cập nhật ${cleaned.length} website theo dõi trên Radar Đối thủ.`,
        });
      }
      if (action === "create_301_redirect") {
        const { sourcePath, targetPath, reason } = req.body || {};
        if (!sourcePath || !targetPath) {
          return res.status(400).json({ error: "Thiếu sourcePath hoặc targetPath." });
        }
        const cleanSrc = String(sourcePath).startsWith("/") ? String(sourcePath).trim() : `/${String(sourcePath).trim()}`;
        const cleanDst = String(targetPath).startsWith("/") ? String(targetPath).trim() : `/${String(targetPath).trim()}`;
        const { data: saved, error: redErr } = await serverClient
          .from("seo_redirects")
          .upsert(
            {
              source_path: cleanSrc,
              target_path: cleanDst,
              status_code: 301,
              reason: String(reason || "404 Hygiene Auto-Fix").slice(0, 120),
              active: true,
            },
            { onConflict: "source_path" }
          )
          .select("*")
          .single();
        if (redErr) throw redErr;
        return res.status(200).json({ ok: true, action, redirect: saved, message: `Đã bật 301 Redirect: ${cleanSrc} → ${cleanDst}` });
      }
      if (action === "delete_301_redirect") {
        const { sourcePath } = req.body || {};
        if (!sourcePath) return res.status(400).json({ error: "Thiếu sourcePath." });
        await serverClient.from("seo_redirects").delete().eq("source_path", sourcePath);
        return res.status(200).json({ ok: true, action, message: `Đã xóa rule 301 cho ${sourcePath}` });
      }
      if (action === "run_phase4_audit") {
        const digest = await buildAndSendExecutiveDigest({
          serverClient,
          sendWebhook: Boolean(req.body?.sendWebhook),
        });
        return res.status(200).json({ ok: true, action, digest });
      }
      if (action === "refresh_published_pillar") {
        const { slug } = req.body || {};
        if (!slug) return res.status(400).json({ error: "Thiếu slug bài viết cần nâng cấp." });
        const refreshed = await refreshPublishedPillarWithGemini({ serverClient, slug });
        if (refreshed.ok) {
          await pingIndexNowUrls([`${SITE_URL}/bai-viet/${slug}`]).catch(() => {});
          await Promise.allSettled([
            res.revalidate?.("/bai-viet"),
            res.revalidate?.(`/bai-viet/${slug}`),
          ]);
        }
        return res.status(200).json({ ok: refreshed.ok, action, refreshed, error: refreshed.error });
      }
      if (action === "run_turso_feedback_loop") {
        const feedback = await runTursoFeedbackLoop({ serverClient });
        return res.status(200).json({ ok: true, action, feedback });
      }
      if (action === "drip_release_vocab_batch") {
        const { data: cfg } = await serverClient
          .from("seo_agent_config")
          .select("vocab_sitemap_limit, max_vocab_releases_per_week, mode")
          .eq("id", "default")
          .maybeSingle();
        const current = Number(cfg?.vocab_sitemap_limit || 200);
        const step = Math.min(20, Math.max(5, Number(cfg?.max_vocab_releases_per_week || 20)));
        const nextLimit = Math.min(1432, current + step);
        await serverClient.from("seo_agent_config").update({ vocab_sitemap_limit: nextLimit }).eq("id", "default");
        await serverClient.from("seo_agent_runs").insert({
          run_type: "vocab_drip_release",
          mode_at_run: cfg?.mode || "APPROVAL",
          status: "completed",
          summary_vi: `Mở khóa Drip-Feed Gold Vocab Sitemap: ${current} → ${nextLimit} từ (+${nextLimit - current} từ Gold có X-Ray).`,
          actions_taken_json: [{ prevLimit: current, nextLimit }],
        });
        return res.status(200).json({ ok: true, action, prevLimit: current, nextLimit });
      }
      if (action === "drip_release_thpt_batch") {
        const { data: cfg } = await serverClient
          .from("seo_agent_config")
          .select("thpt_sitemap_limit, max_thpt_releases_per_week, thpt_drills_enabled, thpt_provinces_enabled, mode")
          .eq("id", "default")
          .maybeSingle();
        const current = Number(cfg?.thpt_sitemap_limit || 0);
        const step = current === 0 ? 13 : Math.min(15, Math.max(5, Number(cfg?.max_thpt_releases_per_week || 10)));
        const nextLimit = Math.min(81, current + step);
        await serverClient
          .from("seo_agent_config")
          .update({
            thpt_sitemap_limit: nextLimit,
            thpt_drills_enabled: true,
            thpt_provinces_enabled: true,
          })
          .eq("id", "default");
        await serverClient.from("seo_agent_runs").insert({
          run_type: "thpt_drip_release",
          mode_at_run: cfg?.mode || "APPROVAL",
          status: "completed",
          summary_vi: `Mở khóa Drip-Feed Đề THPT Sitemap: ${current} → ${nextLimit}/81 đề (kèm 6 Dạng bài & 18 Tỉnh).`,
          actions_taken_json: [{ prevLimit: current, nextLimit, drills: true, provinces: true }],
        });
        return res.status(200).json({ ok: true, action, prevLimit: current, nextLimit });
      }
      if (action === "review_confusable_item") {
        const slug = String(req.body?.slug || "").trim();
        const decision = String(req.body?.decision || "").trim();
        if (!slug || !["approve", "archive"].includes(decision)) {
          return res.status(400).json({ error: "Thiếu slug hoặc quyết định duyệt hợp lệ." });
        }
        const nextStatus = decision === "approve" ? "published" : "archived";
        await serverClient
          .from("seo_published_confusables")
          .update({
            status: nextStatus,
            published_at: nextStatus === "published" ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          })
          .eq("slug", slug);

        if (nextStatus === "published") {
          const { data: cfg } = await serverClient
            .from("seo_agent_config")
            .select("confusable_burnin_approved_count")
            .eq("id", "default")
            .maybeSingle();
          const nextBurn = Number(cfg?.confusable_burnin_approved_count || 0) + 1;
          await serverClient
            .from("seo_agent_config")
            .update({ confusable_burnin_approved_count: nextBurn })
            .eq("id", "default");
          try {
            await res.revalidate(`/phan-biet/${slug}`);
            await res.revalidate("/phan-biet");
          } catch {}
        }
        return res.status(200).json({ ok: true, action, slug, status: nextStatus });
      }
      if (action === "trigger_pc_geo_action") {
        const endpoint = String(req.body?.endpoint || "").trim();
        if (!["generate-confusable", "run-geo-radar"].includes(endpoint)) {
          return res.status(400).json({ error: "Endpoint PC GEO không hợp lệ." });
        }
        const { data: cfg } = await serverClient
          .from("seo_agent_config")
          .select("pc_tunnel_url")
          .eq("id", "default")
          .maybeSingle();
        if (!cfg?.pc_tunnel_url) {
          return res.status(200).json({ ok: false, error: "PC Primary hiện chưa bật Cloudflare Tunnel." });
        }
        try {
          const pcRes = await fetch(`${cfg.pc_tunnel_url.replace(/\/+$/, "")}/api/${endpoint}`, {
            method: "POST",
          });
          const pcJson = await pcRes.json().catch(() => ({}));
          return res.status(200).json({ ok: pcRes.ok && pcJson?.ok !== false, action, endpoint, result: pcJson });
        } catch (err) {
          return res.status(200).json({ ok: false, error: `Không kết nối được PC Primary: ${err.message}` });
        }
      }
      return res.status(400).json({ error: "Hành động không hợp lệ." });
    }

    const memory = readJsonSafe("seo-agent/SEO_MEMORY.json", {});
    const backlog = readJsonSafe("seo-agent/CONTENT_BACKLOG.json", { items: [] });
    const proposalsMd = readTextSafe("seo-agent/ACTION_PROPOSALS.md", "");
    const experimentsMd = readTextSafe("seo-agent/EXPERIMENT_LOG.md", "");

    const [
      { data: growthRows },
      { data: activeSubs },
      { data: brainConfig },
      { data: contentQueue },
      { data: competitorSnapshots },
      { data: recentRuns },
      { data: publishedPillars },
      { data: activeRedirects },
      tursoOrganic,
      hygiene404,
      linkJuicePlan,
      gscOverview,
      allBlogPosts,
    ] = await Promise.all([
      serverClient
        .from("user_growth_preferences")
        .select("user_id, first_touch_landing_path, first_touch_source, active_trial_minutes_used, weekly_digest_enabled")
        .limit(1000),
      serverClient
        .from("user_subscriptions")
        .select("user_id, status")
        .in("status", ["active", "trialing", "grace_period"])
        .limit(1000),
      serverClient.from("seo_agent_config").select("*").eq("id", "default").maybeSingle(),
      serverClient.from("seo_content_queue").select("*").order("created_at", { ascending: false }).limit(25),
      serverClient.from("seo_competitor_snapshots").select("*").order("snapshot_date", { ascending: false }).limit(15),
      serverClient.from("seo_agent_runs").select("*").order("created_at", { ascending: false }).limit(20),
      serverClient.from("seo_published_pillars").select("slug, title, category, target_keyword, quality_score, published_at, updated_at").eq("status", "published").order("published_at", { ascending: false }).limit(30),
      serverClient.from("seo_redirects").select("*").eq("active", true).order("created_at", { ascending: false }).limit(30),
      fetchTursoOrganicSummary(),
      audit404RedirectHygiene().catch(() => ({ ok: false, brokenPaths: [], summaryVi: "" })),
      computeInternalLinkJuicePlan({ serverClient }).catch(() => ({ ok: false, powerPages: [], recommendations: [], summaryVi: "" })),
      fetchGscLivePerformanceOverview().catch((e) => ({
        ok: false,
        configured: Boolean(process.env.GSC_SERVICE_ACCOUNT_JSON),
        error: e?.message || "GSC fetch error",
        totals: { clicks: 0, impressions: 0, ctrPct: 0, avgPosition: 0 },
        topQueries: [],
        topPages: [],
        opportunities: [],
      })),
      getAllBlogPostsWithDynamic().catch(() => []),
    ]);

    const vipUserIds = new Set((activeSubs || []).map((s) => s.user_id));
    const rows = growthRows || [];
    const bySource = {};
    const landingStats = {};
    let activeTrialUsers = 0;
    let totalTrialMinutes = 0;
    let totalSeoVipConversions = 0;
    let digestSubscribers = 0;

    for (const r of rows) {
      const src = r.first_touch_source || "direct";
      bySource[src] = (bySource[src] || 0) + 1;
      const lp = r.first_touch_landing_path || "/";
      if (!landingStats[lp]) {
        landingStats[lp] = { path: lp, signups: 0, trialUsers: 0, paidVip: 0 };
      }
      landingStats[lp].signups++;
      const mins = Number(r.active_trial_minutes_used || 0);
      if (mins > 0) {
        activeTrialUsers++;
        totalTrialMinutes += mins;
        landingStats[lp].trialUsers++;
      }
      if (vipUserIds.has(r.user_id)) {
        landingStats[lp].paidVip++;
        totalSeoVipConversions++;
      }
      if (r.weekly_digest_enabled) digestSubscribers++;
    }

    const topSources = Object.entries(bySource)
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const topLandingPages = Object.values(landingStats)
      .map((item) => ({
        ...item,
        vipRatePct: item.signups > 0 ? Math.round((item.paidVip / item.signups) * 100) : 0,
      }))
      .sort((a, b) => b.paidVip - a.paidVip || b.signups - a.signups)
      .slice(0, 10);

    const tursoRevenueAttribution = await computeSeoRevenueAttribution({ serverClient });

    // Compute real-time live Sitemap URL breakdown (mirrors pages/sitemap.xml.js 100%)
    const cfgSafe = brainConfig || {
      mode: "APPROVAL",
      domain_stage: 1,
      max_pillars_per_week: 2,
      max_vocab_releases_per_week: 20,
      vocab_sitemap_limit: 200,
      thpt_sitemap_limit: 0,
      thpt_drills_enabled: false,
      thpt_provinces_enabled: false,
    };
    const coreCount = (CORE_SITEMAP_ROUTES || []).length;
    const grammarCount = 1 + getAllGrammarLessonSlugs().length;
    const vocabLimitLive = Math.min(1432, Math.max(0, Number(cfgSafe.vocab_sitemap_limit || 200)));
    const vocabModulesCount = getAllVocabModuleSlugs().length;
    const vocabSitemapCount = 1 + vocabModulesCount + vocabLimitLive;
    const vocabTotalReady = 1 + vocabModulesCount + 1432;

    const toeicExams = getAllMockExamSlugs().length;
    const toeicSitemapCount = 1 + toeicExams * 2;

    const confusablesCount = 1 + (typeof getAllConfusablePairs === "function" ? getAllConfusablePairs().length : 0);
    const arcadeCount = 1 + getAllArcadeGameSlugs().length;

    const thptIdx = getThptSeoIndex();
    const thptTotalExams = (thptIdx?.exams || []).length || 81;
    const thptTotalProvinces = (thptIdx?.provinces || []).length || 18;
    const thptTotalDrills = (thptIdx?.drills || []).length || 6;
    const thptLimitLive = Math.min(thptTotalExams, Math.max(0, Number(cfgSafe.thpt_sitemap_limit || 0)));
    const thptDrillsOn = Boolean(cfgSafe.thpt_drills_enabled);
    const thptProvincesOn = Boolean(cfgSafe.thpt_provinces_enabled);
    const thptSitemapCount =
      thptLimitLive > 0 || thptDrillsOn || thptProvincesOn
        ? 1 + (thptDrillsOn ? thptTotalDrills : 0) + (thptProvincesOn ? thptTotalProvinces : 0) + thptLimitLive * 2
        : 0;
    const thptTotalReady = 1 + thptTotalDrills + thptTotalProvinces + thptTotalExams * 2;

    const blogLiveCount = 1 + (allBlogPosts || []).length;
    const plannedBacklogCount = (backlog?.items || []).filter((i) => i.status !== "done").length;
    const blogTotalTarget = blogLiveCount + plannedBacklogCount;

    const liveSitemapTotal =
      coreCount +
      grammarCount +
      vocabSitemapCount +
      toeicSitemapCount +
      confusablesCount +
      thptSitemapCount +
      blogLiveCount +
      arcadeCount;

    const totalWarehouseReady =
      coreCount +
      grammarCount +
      vocabTotalReady +
      toeicSitemapCount +
      confusablesCount +
      thptTotalReady +
      blogTotalTarget +
      arcadeCount;

    const liveClusters = [
      {
        id: "thpt",
        label: `Đề thi & Tỉnh thành THPT 2026–2027 (${thptLimitLive}/${thptTotalExams} đề · ${thptTotalProvinces} tỉnh · ${thptTotalDrills} chuyên đề)`,
        path: "/de-thi-thpt",
        sitemapCount: thptSitemapCount,
        totalCount: thptTotalReady,
      },
      {
        id: "vocab",
        label: `Từ vựng TOEIC Gold X-Ray (${vocabLimitLive}/1.432 từ + ${vocabModulesCount} nhóm)`,
        path: "/tu-vung-toeic",
        sitemapCount: vocabSitemapCount,
        totalCount: vocabTotalReady,
      },
      {
        id: "grammar",
        label: "Ngữ pháp Cốt lõi (53 Bài học + Sơ đồ)",
        path: "/ngu-phap",
        sitemapCount: grammarCount,
        totalCount: grammarCount,
      },
      {
        id: "toeic_exam",
        label: `Đề thi & Đáp án TOEIC (${toeicExams} Đề + ${toeicExams} Trang Đáp án)`,
        path: "/de-thi-toeic",
        sitemapCount: toeicSitemapCount,
        totalCount: toeicSitemapCount,
      },
      {
        id: "confusable",
        label: "Cặp từ & Cấu trúc dễ nhầm (/phan-biet/*)",
        path: "/phan-biet",
        sitemapCount: confusablesCount,
        totalCount: confusablesCount,
      },
      {
        id: "blog",
        label: `Bài viết Chuyên sâu Pillar (${(allBlogPosts || []).length} bài đang Live · ${(publishedPillars || []).length} bài AI)`,
        path: "/bai-viet",
        sitemapCount: blogLiveCount,
        totalCount: blogTotalTarget,
      },
      {
        id: "core_arcade",
        label: "Trang lõi, Công cụ Phân tích Câu X-Ray & Trò chơi",
        path: "/cong-cu/phan-tich-cau",
        sitemapCount: coreCount + arcadeCount,
        totalCount: coreCount + arcadeCount,
      },
    ];

    const localGeminiPool = getGeminiPoolStatus();
    const pcHeartbeatAgeMs = cfgSafe.pc_heartbeat_at
      ? Date.now() - new Date(cfgSafe.pc_heartbeat_at).getTime()
      : Infinity;
    const pcOnlineNow = Number.isFinite(pcHeartbeatAgeMs) && pcHeartbeatAgeMs < 5 * 60 * 1000;
    const pcPoolCount = Number(cfgSafe.pc_gemini_pool_size || 0);
    const effectiveGeminiPool = {
      ...localGeminiPool,
      cloudKeys: localGeminiPool.totalKeys,
      pcKeys: pcOnlineNow ? (pcPoolCount > 0 ? pcPoolCount : 17) : pcPoolCount,
      totalKeys:
        localGeminiPool.totalKeys > 0
          ? localGeminiPool.totalKeys
          : pcOnlineNow
          ? pcPoolCount > 0
            ? pcPoolCount
            : 17
          : 0,
      activeSource:
        pcOnlineNow
          ? `PC Primary (${pcPoolCount > 0 ? pcPoolCount : 17} keys)`
          : localGeminiPool.totalKeys > 0
          ? `Cloud (${localGeminiPool.totalKeys} keys)`
          : "Chờ PC Primary kết nối",
    };

    const [geoConfRes, geoProbesRes, geoBotsRes] = await Promise.all([
      serverClient
        .from("seo_published_confusables")
        .select("slug, title, items, category, quality_score, geo_readiness_score, status, published_at, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      serverClient
        .from("seo_geo_citation_probes")
        .select("query_id, query_text, vertical, target_path, brand_mentioned, domain_cited, cited_url, competitors_cited, missing_angle_vi, bing_indexnow_ok, probed_at")
        .order("probed_at", { ascending: false })
        .limit(25),
      serverClient
        .from("seo_ai_bot_hits")
        .select("hit_date, bot_name, endpoint, hit_count, last_seen_at")
        .order("hit_date", { ascending: false })
        .limit(60),
    ]).catch(() => [{ data: [] }, { data: [] }, { data: [] }]);

    const confRows = geoConfRes?.data || [];
    const probeRows = geoProbesRes?.data || [];
    const botRows = geoBotsRes?.data || [];
    const brandMentions = probeRows.filter((p) => p.brand_mentioned).length;
    const domainCitations = probeRows.filter((p) => p.domain_cited).length;
    const sovPct = probeRows.length > 0 ? Math.round((domainCitations / probeRows.length) * 100) : 0;

    const botTotalsMap = {};
    for (const b of botRows) {
      botTotalsMap[b.bot_name] = (botTotalsMap[b.bot_name] || 0) + Number(b.hit_count || 0);
    }
    const botHitsSummary = Object.entries(botTotalsMap)
      .map(([botName, hits]) => ({ botName, hits }))
      .sort((a, b) => b.hits - a.hits);

    const geoAutonomous = {
      sovPct,
      totalProbes: probeRows.length,
      brandMentions,
      domainCitations,
      recentProbes: probeRows.slice(0, 10),
      botHitsSummary,
      totalBotHits: botHitsSummary.reduce((acc, b) => acc + b.hits, 0),
      pendingConfusables: confRows.filter((c) => c.status === "pending_approval"),
      publishedConfusablesCount: confRows.filter((c) => c.status === "published").length,
      burnInApprovedCount: Number(cfgSafe.confusable_burnin_approved_count || 0),
    };

    return res.status(200).json({
      ok: true,
      agentVersion: "v3.5",
      memory,
      backlog,
      proposals: parseProposalsMarkdown(proposalsMd),
      experiments: parseExperimentsMarkdown(experimentsMd),
      brainConfig: cfgSafe,
      stageLimits: getStagePacingLimits(cfgSafe.domain_stage || 1),
      seasonalityPlaybook: getCurrentVnSeasonalityPlaybook(),
      contentQueue: contentQueue || [],
      competitorSnapshots: competitorSnapshots || [],
      recentRuns: recentRuns || [],
      tursoOrganic,
      tursoRevenueAttribution,
      geoAutonomous,
      geminiPool: effectiveGeminiPool,
      liveInventory: {
        sitemapUrlsLive: liveSitemapTotal,
        totalWarehouseUrls: totalWarehouseReady,
        thptLimitLive,
        thptTotalExams,
        thptTotalProvinces,
        thptTotalDrills,
        vocabLimitLive,
        vocabTotalGold: 1432,
        totalLivePillars: (allBlogPosts || []).length,
        aiPublishedPillars: (publishedPillars || []).length,
        staticPillars: Math.max(0, (allBlogPosts || []).length - (publishedPillars || []).length),
        clusters: liveClusters,
      },
      gscOverview,
      phase4: {
        hygiene404,
        linkJuicePlan,
        publishedPillars: publishedPillars || [],
        activeRedirects: activeRedirects || [],
      },
      gscStatus: {
        configured: Boolean(process.env.GSC_SERVICE_ACCOUNT_JSON),
        siteUrl: process.env.GSC_SITE_PROPERTY || `${SITE_URL}/`,
      },
      liveAttribution: {
        totalTrackedUsers: rows.length,
        activeTrialUsers,
        avgTrialMinutesUsed: activeTrialUsers > 0 ? Math.round(totalTrialMinutes / activeTrialUsers) : 0,
        totalSeoVipConversions,
        digestSubscribers,
        topSources,
        topLandingPages,
      },
    });
  } catch (err) {
    return sendSafeServerError(res, { correlationId: guard.correlationId, route: "/api/admin/seo-agent", err });
  }
}
