import fs from "fs";
import path from "path";
import { verifyAdminWithGuard } from "../../../lib/admin/admin-guard";
import { getAdminClient } from "../../../lib/supabase/server";
import { sendSafeServerError } from "../../../lib/api/security-guard";
import { SITE_URL } from "../../../lib/seo/constants";

const GOOGLEBOT_UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const INDEXNOW_KEY = "indexnow-grammarpro-2026";
const AUDIT_ROUTES = [
  "/",
  "/ngu-phap",
  "/ngu-phap/thi-hien-tai-don",
  "/tu-vung-toeic",
  "/tu-vung-toeic/nhom/m01",
  "/tu-vung-toeic/abide-by",
  "/de-thi-toeic/de-mo-phong-01",
  "/cong-cu/phan-tich-cau",
  "/bai-viet",
  "/bang-gia",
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

async function triggerIndexNow() {
  const smRes = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!smRes.ok) throw new Error(`Không đọc được sitemap.xml (HTTP ${smRes.status})`);
  const xml = await smRes.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, 10000);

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

/**
 * GrammarPro SEO Chief Agent Dashboard API (Zero-Trust Admin RBAC Protected)
 * - GET : Returns persistent memory, structured proposals/experiments, real SEO->VIP attribution & GSC status
 * - POST: Executes on-demand actions ('run_live_audit' | 'ping_indexnow')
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
      return res.status(400).json({ error: "Hành động không hợp lệ." });
    }

    const memory = readJsonSafe("seo-agent/SEO_MEMORY.json", {});
    const backlog = readJsonSafe("seo-agent/CONTENT_BACKLOG.json", { items: [] });
    const proposalsMd = readTextSafe("seo-agent/ACTION_PROPOSALS.md", "");
    const experimentsMd = readTextSafe("seo-agent/EXPERIMENT_LOG.md", "");

    const serverClient = getAdminClient(req);
    const [{ data: growthRows }, { data: activeSubs }] = await Promise.all([
      serverClient
        .from("user_growth_preferences")
        .select("user_id, first_touch_landing_path, first_touch_source, active_trial_minutes_used, weekly_digest_enabled")
        .limit(1000),
      serverClient
        .from("user_subscriptions")
        .select("user_id, status")
        .in("status", ["active", "trialing", "grace_period"])
        .limit(1000),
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

    return res.status(200).json({
      ok: true,
      memory,
      backlog,
      proposals: parseProposalsMarkdown(proposalsMd),
      experiments: parseExperimentsMarkdown(experimentsMd),
      gscStatus: {
        configured: Boolean(process.env.GSC_SERVICE_ACCOUNT_JSON),
        siteUrl: `${SITE_URL}/`,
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
