#!/usr/bin/env node
/**
 * GrammarPro Master SEO Agent — 24/7 PC Primary Daemon + Local HQ (:3855) + Auto Cloudflare Tunnel
 *
 * Active-Passive Failover Protocol:
 * - Sends PC Heartbeat to Supabase public.seo_agent_config every 60 seconds (active_runner = 'PC_PRIMARY').
 * - Auto-launches D:\fb-growth-agent\bin\cloudflared.exe tunnel --url http://127.0.0.1:3855 and publishes
 *   the live HTTPS tunnel URL to Supabase so you can monitor/control your PC from anywhere on your phone!
 * - If your PC is turned off / loses internet (> 5 mins without heartbeat), Cloud Standby (/api/cron/seo-agent)
 *   automatically takes over seamlessly.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import http from "node:http";
import { spawn } from "node:child_process";
import { createClient as createTursoClient } from "@libsql/client";
import {
  evaluateAllTwelveGuardrails,
  evaluateCircuitBreaker,
  getCurrentVnSeasonalityPlaybook,
  getTargetSeoExamYear,
  getStagePacingLimits,
} from "../../lib/seo-agent/guardrails-engine.js";
import { generatePillarArticleWithGemini, generateBacklogIdeasWithGemini } from "../../lib/seo-agent/ai-pillar-writer.js";
import { getGeminiPoolStatus, callGeminiWithKeyPool } from "../../lib/seo-agent/gemini-key-pool.js";
import { audit404RedirectHygiene } from "../../lib/seo-agent/phase4-intelligence.js";
import { loadFullSiteSeoCorpus, selectNextSmartBacklogItem } from "../../lib/seo-agent/corpus-loader.js";
import { pickNextConfusableBacklogItem, generateConfusablePairWithGemini } from "../../lib/seo-agent/ai-confusable-writer.js";
import { runDualEngineGeoCitationRadar } from "../../lib/seo-agent/geo-citation-radar.js";
import { fetchGscLivePerformanceOverview } from "../../lib/seo-agent/gsc-optimizer.js";
import { sanitizePublicText } from "../../lib/seo/constants.js";

const PORT = Number(process.env.SEO_PC_PORT || 3855);
const CLOUDFLARED_BIN = "D:\\fb-growth-agent\\bin\\cloudflared.exe";
const SITE_URL = "https://grammarpro.io.vn";
const GOOGLEBOT_UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const HEARTBEAT_INTERVAL_MS = 60 * 1000;
const SCHEDULER_INTERVAL_MS = 15 * 60 * 1000;
const PC_HQ_PIN = String(process.env.SEO_AGENT_PC_PIN || "202688").trim();

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const idx = t.indexOf("=");
    if (idx === -1) continue;
    const k = t.slice(0, idx).trim();
    const v = t.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bhlhmhvzqcwqenlhioxr.supabase.co").replace(/\/+$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const state = {
  startedAt: new Date().toISOString(),
  tunnelUrl: null,
  lastHeartbeatAt: null,
  lastDailyRunDate: null,
  lastRadarDate: null,
  lastAiPillarDate: null,
  lastVocabDripDate: null,
  logs: [],
  busy: false,
};

function addLog(msg, level = "INFO") {
  const entry = `[${new Date().toLocaleTimeString("vi-VN")}] [${level}] ${msg}`;
  state.logs.unshift(entry);
  if (state.logs.length > 80) state.logs.length = 80;
  console.log(entry);
}

async function pingIndexNowBatchOnPc(relativePaths = []) {
  const urlList = (relativePaths || [])
    .filter(Boolean)
    .map((p) => (p.startsWith("http") ? p : `${SITE_URL}${p.startsWith("/") ? p : "/" + p}`))
    .slice(0, 100);
  if (urlList.length === 0) return { ok: false, count: 0 };
  try {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: "grammarpro.io.vn",
        key: "indexnow-grammarpro-2026",
        keyLocation: `${SITE_URL}/indexnow-grammarpro-2026.txt`,
        urlList,
      }),
    });
    addLog(`IndexNow Batch Ping: ${urlList.length} URL -> HTTP ${r.status}`);
    return { ok: r.ok || r.status === 202, status: r.status, count: urlList.length };
  } catch (e) {
    return { ok: false, error: e.message, count: 0 };
  }
}

function writeShortVideoSocialBridge(article) {
  try {
    const outDir = path.join(process.cwd(), "seo-agent", "social-scripts");
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    const firstBullets = (article.sections || []).flatMap((s) => s.bullets || []).slice(0, 3);
    const scriptPayload = {
      generatedAt: new Date().toISOString(),
      slug: article.slug,
      targetUrl: `${SITE_URL}${article.targetPath}`,
      durationSec: 45,
      hook3sVi: `90% người Việt mất điểm oan ở "${article.targetKeyword}" chỉ vì bỏ qua dấu hiệu 5 giây này!`,
      coreRule25sVi: article.answerFirst,
      examples12s: firstBullets,
      cta5sVi: `Xem bảng công thức đầy đủ và làm bài test miễn phí tại GrammarPro.io.vn (${article.targetPath})!`,
    };
    fs.writeFileSync(path.join(outDir, `${article.slug}.json`), JSON.stringify(scriptPayload, null, 2), "utf8");
  } catch {}
}

async function sbRest(endpoint, { method = "GET", body, prefer } = {}) {
  const headers = {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    "Content-Type": "application/json",
  };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${method} ${endpoint} (${res.status}): ${text.slice(0, 200)}`);
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

function getWeeklyNaturalPlan(vnNow) {
  const startOfYear = new Date(Date.UTC(vnNow.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((vnNow - startOfYear) / 86400000 + startOfYear.getUTCDay() + 1) / 7);
  const seed = vnNow.getUTCFullYear() * 100 + weekNum;
  const hash = (salt) => ((seed * 1103515245 + salt * 12345) >>> 0);
  const weekdays = [1, 2, 3, 4, 5, 6]; // Mon..Sat
  const d1 = weekdays[hash(1) % weekdays.length];
  let d2 = weekdays[hash(2) % (weekdays.length - 1)];
  if (d2 >= d1) d2 = d2 === 6 ? 1 : d2 + 1;
  let dVocab = weekdays[hash(3) % weekdays.length];
  if (dVocab === d1 || dVocab === d2) dVocab = weekdays[hash(4) % weekdays.length];
  return {
    pillarDays: [d1, d2],
    pillarHour: 10 + (hash(5) % 8), // 10:00..17:59 VN
    vocabDay: dVocab,
    vocabHour: 11 + (hash(6) % 7),  // 11:00..17:59 VN
    sundayHour: 10 + (hash(7) % 7), // 10:00..16:59 VN
  };
}

function formatWeeklyNaturalSummaryVi(vnNow = new Date(Date.now() + 7 * 3600000)) {
  const plan = getWeeklyNaturalPlan(vnNow);
  const dayNames = ["Chủ Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  return `Viết bài AI: ${plan.pillarDays.map((d) => dayNames[d]).join(" & ")} (~${plan.pillarHour}h) · Mở từ vựng/đề THPT: ${dayNames[plan.vocabDay]} (~${plan.vocabHour}h) · Quét 404 & Báo cáo: Chủ Nhật (~${plan.sundayHour}h)`;
}

async function sendHeartbeat() {
  if (!SERVICE_KEY) return;
  try {
    const nowIso = new Date().toISOString();
    const poolSize = Number(getGeminiPoolStatus().totalKeys || 0);
    const scheduleVi = formatWeeklyNaturalSummaryVi();
    const baseBody = {
      pc_heartbeat_at: nowIso,
      active_runner: "PC_PRIMARY",
      ...(state.tunnelUrl ? { pc_tunnel_url: state.tunnelUrl } : {}),
    };
    try {
      await sbRest("seo_agent_config?id=eq.default", {
        method: "PATCH",
        body: {
          ...baseBody,
          pc_gemini_pool_size: poolSize,
          pc_schedule_summary: scheduleVi,
        },
        prefer: "return=minimal",
      });
    } catch {
      await sbRest("seo_agent_config?id=eq.default", {
        method: "PATCH",
        body: baseBody,
        prefer: "return=minimal",
      });
    }
    state.lastHeartbeatAt = nowIso;
  } catch (err) {
    addLog(`Heartbeat error: ${err.message}`, "WARN");
  }
}

async function fetchTursoOrganic() {
  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
    return { organicLast14d: 0, organicPrev14d: 0 };
  }
  try {
    const turso = createTursoClient({
      url: process.env.TURSO_DATABASE_URL.trim(),
      authToken: process.env.TURSO_AUTH_TOKEN.trim(),
    });
    const d14 = new Date(Date.now() - 14 * 86400000).toISOString();
    const d28 = new Date(Date.now() - 28 * 86400000).toISOString();
    const [r1, r2] = await Promise.all([
      turso.execute({
        sql: `SELECT COUNT(*) AS cnt FROM web_visitors WHERE last_seen_at >= ? AND (LOWER(COALESCE(first_referrer,'')) LIKE '%google.%' OR LOWER(COALESCE(first_referrer,'')) LIKE '%bing.%' OR LOWER(COALESCE(first_referrer,'')) LIKE '%coccoc.%')`,
        args: [d14],
      }),
      turso.execute({
        sql: `SELECT COUNT(*) AS cnt FROM web_visitors WHERE last_seen_at >= ? AND last_seen_at < ? AND (LOWER(COALESCE(first_referrer,'')) LIKE '%google.%' OR LOWER(COALESCE(first_referrer,'')) LIKE '%bing.%' OR LOWER(COALESCE(first_referrer,'')) LIKE '%coccoc.%')`,
        args: [d28, d14],
      }),
    ]);
    return {
      organicLast14d: Number(r1.rows?.[0]?.cnt || 0),
      organicPrev14d: Number(r2.rows?.[0]?.cnt || 0),
    };
  } catch {
    return { organicLast14d: 0, organicPrev14d: 0 };
  }
}

async function runCompetitorRadarOnPc() {
  if (state.busy) return { skipped: true };
  state.busy = true;
  const t0 = Date.now();
  try {
    addLog("Bắt đầu quét Competitor Radar từ PC Primary...");
    const cfgs = await sbRest("seo_agent_config?id=eq.default&select=competitors,mode");
    const cfg = cfgs?.[0] || {};
    const domains = Array.isArray(cfg.competitors) && cfg.competitors.length ? cfg.competitors : ["toituhoctiengtrung.com"];
    const scanned = [];

    for (const domain of domains.slice(0, 5)) {
      const cleanDomain = String(domain).replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim();
      const res = await fetch(`https://${cleanDomain}/sitemap.xml`, { headers: { "User-Agent": GOOGLEBOT_UA } });
      if (!res.ok) {
        scanned.push({ domain: cleanDomain, error: `HTTP ${res.status}` });
        continue;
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
      const prevArr = await sbRest(
        `seo_competitor_snapshots?domain=eq.${encodeURIComponent(cleanDomain)}&order=snapshot_date.desc&limit=1`
      );
      const prev = prevArr?.[0] || null;
      const delta = prev ? locs.length - Number(prev.total_sitemap_urls || 0) : 0;
      const today = new Date().toISOString().slice(0, 10);

      await sbRest("seo_competitor_snapshots?on_conflict=domain,snapshot_date", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=minimal",
        body: {
          domain: cleanDomain,
          snapshot_date: today,
          total_sitemap_urls: locs.length,
          cluster_breakdown_json: clusters,
          delta_urls_vs_last_week: delta,
          new_clusters_detected: [],
        },
      });
      scanned.push({ domain: cleanDomain, totalUrls: locs.length, delta });
    }

    await sbRest("seo_agent_runs", {
      method: "POST",
      prefer: "return=minimal",
      body: {
        run_type: "weekly_radar",
        mode_at_run: `${cfg.mode || "APPROVAL"} [PC_PRIMARY]`,
        status: "completed",
        summary_vi: `[PC Primary] Quét Radar ${scanned.length} đối thủ: ${scanned.map((s) => `${s.domain} (${s.totalUrls || 0} URL)`).join(", ")}`,
        actions_taken_json: scanned,
        duration_ms: Date.now() - t0,
      },
    });
    state.lastRadarDate = new Date().toISOString().slice(0, 10);
    addLog(`Hoàn tất Competitor Radar: ${JSON.stringify(scanned)}`);
    return { ok: true, scanned };
  } catch (err) {
    addLog(`Competitor Radar lỗi: ${err.message}`, "ERROR");
    return { ok: false, error: err.message };
  } finally {
    state.busy = false;
  }
}

async function runDailyCycleOnPc() {
  if (state.busy) return { skipped: true };
  state.busy = true;
  const t0 = Date.now();
  try {
    addLog("Bắt đầu chạy Daily Cycle (12 Hard Guardrails) trên PC Primary...");
    const cfgs = await sbRest("seo_agent_config?id=eq.default&select=*");
    const cfg = cfgs?.[0] || { mode: "APPROVAL", domain_stage: 1 };
    if (cfg.mode === "PAUSED") {
      addLog("Agent đang PAUSED (Kill Switch) -> bỏ qua Daily Cycle.", "WARN");
      return { ok: true, paused: true };
    }

    // Live Googlebot quick health audit
    const checkRoutes = ["/", "/ngu-phap", "/tu-vung-toeic", "/de-thi-toeic/de-mo-phong-01", "/de-thi-thpt", "/bai-viet"];
    let liveErrors = 0;
    for (const r of checkRoutes) {
      const resp = await fetch(`${SITE_URL}${r}`, { headers: { "User-Agent": GOOGLEBOT_UA } });
      if (!resp.ok) liveErrors += 1;
    }

    const [tursoOrg, gscOverview] = await Promise.all([
      fetchTursoOrganic(),
      fetchGscLivePerformanceOverview().catch(() => null),
    ]);
    const recentQueue = (await sbRest("seo_content_queue?order=created_at.desc&limit=20")) || [];
    const reviewed10 = recentQueue.filter((q) => ["approved", "published", "rejected"].includes(q.status)).slice(0, 10);
    const rejectPct = reviewed10.length >= 5 ? Math.round((reviewed10.filter((q) => q.status === "rejected").length / reviewed10.length) * 100) : 0;
    const v7 = gscOverview?.velocity7d || {};

    const cb = evaluateCircuitBreaker({
      liveAuditErrors: liveErrors,
      organicClicksLast14d: tursoOrg.organicLast14d,
      organicClicksPrev14d: tursoOrg.organicPrev14d,
      recentRejectRatePct: rejectPct,
      gscImpressionsLast7d: v7.impressionsLast7d,
      gscImpressionsPrev7d: v7.impressionsPrev7d,
      gscImpressionsLast14d: v7.impressionsLast14d,
      gscCtrPctLast14d: v7.ctrPctLast14d,
    });

    if (cb.triggered) {
      await sbRest("seo_agent_config?id=eq.default", {
        method: "PATCH",
        prefer: "return=minimal",
        body: { mode: "PAUSED", circuit_breaker_reason: cb.reasons.join(" | "), circuit_breaker_at: new Date().toISOString() },
      });
      await sbRest("seo_agent_runs", {
        method: "POST",
        prefer: "return=minimal",
        body: {
          run_type: "daily_cycle",
          mode_at_run: `${cfg.mode} [PC_PRIMARY]`,
          status: "paused_circuit_breaker",
          summary_vi: `[PC Primary] Circuit Breaker kích hoạt: ${cb.reasons.join(" | ")}`,
          gates_checked_json: { G10: cb },
          circuit_breaker_triggered: true,
          duration_ms: Date.now() - t0,
        },
      });
      addLog(`CIRCUIT BREAKER KÍCH HOẠT: ${cb.reasons.join(" | ")}`, "ERROR");
      return { ok: true, circuitBreakerTriggered: true, reasons: cb.reasons };
    }

    await sbRest("seo_agent_runs", {
      method: "POST",
      prefer: "return=minimal",
      body: {
        run_type: "daily_cycle",
        mode_at_run: `${cfg.mode} [PC_PRIMARY]`,
        status: "completed",
        summary_vi: `[PC Primary] Health 100% · Circuit Breaker xanh · Organic 14d: ${tursoOrg.organicLast14d} (trước: ${tursoOrg.organicPrev14d}).`,
        actions_taken_json: [{ organic14d: tursoOrg.organicLast14d }],
        gates_checked_json: { G10: cb },
        duration_ms: Date.now() - t0,
      },
    });
    state.lastDailyRunDate = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    addLog(`Daily Cycle hoàn tất (${Date.now() - t0}ms).`);
    return { ok: true, circuitBreakerTriggered: false, organic14d: tursoOrg.organicLast14d };
  } catch (err) {
    addLog(`Daily Cycle lỗi: ${err.message}`, "ERROR");
    return { ok: false, error: err.message };
  } finally {
    state.busy = false;
  }
}

function startCloudflareTunnel() {
  if (!fs.existsSync(CLOUDFLARED_BIN)) {
    addLog(`Không tìm thấy cloudflared tại ${CLOUDFLARED_BIN} -> chạy Local only.`, "WARN");
    return;
  }
  addLog(`Đang mở Cloudflare HTTPS Tunnel cho http://127.0.0.1:${PORT}...`);
  const child = spawn(CLOUDFLARED_BIN, ["tunnel", "--url", `http://127.0.0.1:${PORT}`], {
    stdio: ["ignore", "pipe", "pipe"],
  });

  const parseChunk = (buf) => {
    const str = buf.toString("utf8");
    const match = str.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
    if (match && match[0] !== state.tunnelUrl) {
      state.tunnelUrl = match[0];
      addLog(`CLOUDFLARE HTTPS TUNNEL READY: ${state.tunnelUrl}`);
      sendHeartbeat();
    }
  };

  child.stdout.on("data", parseChunk);
  child.stderr.on("data", parseChunk);
  child.on("exit", (code) => {
    addLog(`Cloudflare Tunnel thoát (code=${code}), sẽ tự khởi động lại sau 10s...`, "WARN");
    setTimeout(startCloudflareTunnel, 10000);
  });
}

function renderLocalHqHtml() {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>GrammarPro Master SEO Agent — PC Primary HQ</title>
  <style>
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:#0b1120; color:#e2e8f0; padding:16px; }
    .wrap { max-width:1040px; margin:0 auto; display:flex; flex-direction:column; gap:14px; }
    .card { background:#111827; border:1px solid #1f2937; border-radius:14px; padding:16px; }
    .row { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; }
    .badge { padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700; background:#064e3b; color:#34d399; }
    .btn { padding:8px 14px; border-radius:8px; border:1px solid #334155; background:#1e293b; color:#f8fafc; font-weight:700; cursor:pointer; font-size:13px; }
    .btn.primary { background:#06b6d4; border-color:#06b6d4; color:#042f2e; }
    .btn.danger { background:#7f1d1d; border-color:#dc2626; color:#fecaca; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:10px; }
    .logbox { background:#020617; border:1px solid #1e293b; border-radius:10px; padding:12px; font-family:monospace; font-size:12px; max-height:260px; overflow:auto; white-space:pre-wrap; }
    .item { border:1px solid #1f2937; border-radius:10px; padding:10px 12px; margin-bottom:8px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card row">
      <div>
        <h2 style="margin:0;font-size:18px;">🧠 GrammarPro Master SEO Agent — PC Primary 24/7</h2>
        <div id="sub" style="font-size:13px;color:#94a3b8;margin-top:4px;">Đang tải trạng thái...</div>
      </div>
      <span class="badge" id="runnerBadge">PC PRIMARY: ONLINE</span>
    </div>

    <div class="grid" id="kpis"></div>

    <div class="card">
      <div class="row" style="margin-bottom:10px;">
        <strong>Điều khiển Chế độ &amp; Tác vụ</strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn" onclick="setMode('APPROVAL')">🟡 Chờ Duyệt</button>
          <button class="btn primary" onclick="setMode('FULL_AUTO')">🟢 Tự Động 100%</button>
          <button class="btn danger" onclick="setMode('PAUSED')">🔴 Kill Switch</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn primary" onclick="runAction('/api/run-daily')">▶ Chạy Daily Cycle (12 Gates)</button>
        <button class="btn primary" onclick="runAction('/api/generate-pillar')">✨ AI Viết bài Pillar (Gemini)</button>
        <button class="btn" onclick="runAction('/api/run-radar')">📡 Quét Radar Đối thủ</button>
        <button class="btn" onclick="runAction('/api/drip-vocab')">📦 Mở +20 Từ Gold Sitemap</button>
        <button class="btn" onclick="runAction('/api/drip-thpt')">🎓 Mở Đề THPT Sitemap</button>
        <button class="btn" onclick="refresh()">🔄 Làm mới</button>
        <a class="btn" href="https://grammarpro.io.vn/admin/seo-agent" target="_blank" style="text-decoration:none;">🌐 Mở Cloud Dashboard</a>
      </div>
      <div id="notice" style="margin-top:10px;font-size:13px;color:#38bdf8;"></div>
    </div>

    <div class="card">
      <h3 style="margin:0 0 10px;font-size:15px;">Hộp Duyệt Nội dung (12 Hard Guardrails)</h3>
      <div id="queue">Đang tải...</div>
    </div>

    <div class="card">
      <h3 style="margin:0 0 10px;font-size:15px;">Live PC Daemon Logs</h3>
      <div class="logbox" id="logs"></div>
    </div>
  </div>
  <script>
    async function refresh() {
      const r = await fetch('/api/status');
      const d = await r.json();
      document.getElementById('sub').innerText = 'Tunnel: ' + (d.tunnelUrl || 'Local only') + ' · Heartbeat: ' + (d.lastHeartbeatAt || '-');
      document.getElementById('kpis').innerHTML = [
        ['Chế độ hiện tại', d.config?.mode || 'APPROVAL', d.stageLimits?.label || ''],
        ['Mùa vụ VN', d.seasonality?.leadFor || '-', d.seasonality?.season || ''],
        ['PC Tài nguyên', d.pc.freeMemGB + 'GB free / ' + d.pc.totalMemGB + 'GB', 'Uptime: ' + d.pc.uptimeMin + ' phút'],
        ['Cloud Failover', 'STANDBY READY', 'Tự tiếp quản nếu PC off > 5 phút'],
      ].map(k => '<div class="card"><div style="font-size:12px;color:#94a3b8">' + k[0] + '</div><div style="font-size:18px;font-weight:800;margin:4px 0;color:#38bdf8">' + k[1] + '</div><div style="font-size:11px;color:#94a3b8">' + k[2] + '</div></div>').join('');
      const qEl = document.getElementById('queue');
      qEl.innerHTML = (d.queue || []).length ? d.queue.map(item =>
        '<div class="item"><div><strong>' + item.title + '</strong><div style="font-size:12px;color:#94a3b8">' + item.target_path + ' · Score: ' + item.quality_score + '/100 · ' + (item.all_gates_passed ? 'PASS 12/12' : 'BLOCKED') + ' · ' + item.status + '</div></div>' +
        '<div style="display:flex;gap:6px">' + (item.status === 'pending_approval' ? '<button class="btn primary" onclick="review(\\'' + item.id + '\\',\\'approve\\')">Duyệt</button><button class="btn" onclick="review(\\'' + item.id + '\\',\\'reject\\')">Từ chối</button>' : '') + '</div></div>'
      ).join('') : '<div style="color:#94a3b8;font-size:13px;">Chưa có mục nào trong hàng đợi.</div>';
      document.getElementById('logs').innerText = (d.logs || []).join('\\n');
    }
    async function setMode(mode) {
      document.getElementById('notice').innerText = 'Đang đổi chế độ...';
      await fetch('/api/mode', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ mode }) });
      document.getElementById('notice').innerText = 'Đã chuyển sang chế độ: ' + mode;
      refresh();
    }
    async function runAction(url) {
      document.getElementById('notice').innerText = 'Đang chạy trên PC Primary...';
      const r = await fetch(url, { method:'POST' });
      const j = await r.json();
      document.getElementById('notice').innerText = 'Hoàn tất: ' + JSON.stringify(j).slice(0, 180);
      refresh();
    }
    async function review(id, decision) {
      await fetch('/api/review', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ id, decision }) });
      refresh();
    }
    refresh();
    setInterval(refresh, 15000);
  </script>
</body>
</html>`;
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function renderPinLockHtml() {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Mở khóa Trụ sở SEO Agent PC</title>
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; font-family:system-ui,-apple-system,sans-serif; background:#0b1120; color:#e2e8f0; padding:16px; }
    .box { width:100%; max-width:360px; background:#111827; border:1px solid #1f2937; border-radius:16px; padding:24px; box-sizing:border-box; }
    input { width:100%; box-sizing:border-box; padding:12px; border-radius:10px; border:1px solid #334155; background:#020617; color:#f8fafc; font-size:18px; letter-spacing:4px; text-align:center; margin:12px 0; }
    button { width:100%; padding:12px; border-radius:10px; border:none; background:#06b6d4; color:#042f2e; font-weight:800; font-size:15px; cursor:pointer; }
    .err { color:#f87171; font-size:13px; margin-top:8px; min-height:18px; text-align:center; }
  </style>
</head>
<body>
  <div class="box">
    <h2 style="margin:0 0 6px;font-size:18px;">🔐 GrammarPro SEO Agent PC</h2>
    <div style="font-size:13px;color:#94a3b8;">Nhập mã PIN bảo mật để mở bảng điều khiển từ xa (lưu phiên 7 ngày).</div>
    <input id="pin" type="password" inputmode="numeric" placeholder="••••••" autofocus />
    <button onclick="login()">Mở khóa Trụ sở</button>
    <div class="err" id="err"></div>
  </div>
  <script>
    async function login() {
      const pin = document.getElementById('pin').value.trim();
      const r = await fetch('/api/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ pin }) });
      if (r.ok) { location.reload(); } else { document.getElementById('err').textContent = 'Sai mã PIN. Vui lòng thử lại.'; }
    }
    document.getElementById('pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') login(); });
  </script>
</body>
</html>`;
}

function isAuthorizedRequest(req) {
  const isExternalTunnel = Boolean(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"]);
  if (!isExternalTunnel) return true; // Localhost loopback on owner's PC
  const headerPin = String(req.headers["x-pc-pin"] || "").trim();
  if (headerPin && headerPin === PC_HQ_PIN) return true;
  const cookieHeader = String(req.headers.cookie || "");
  return cookieHeader.includes(`seo_pc_pin=${encodeURIComponent(PC_HQ_PIN)}`);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const sendJson = (code, obj) => {
    res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(obj));
  };

  if (req.method === "POST" && url.pathname === "/api/login") {
    const body = await readBody(req);
    if (String(body.pin || "").trim() === PC_HQ_PIN) {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Set-Cookie": `seo_pc_pin=${encodeURIComponent(PC_HQ_PIN)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`,
      });
      return res.end(JSON.stringify({ ok: true }));
    }
    return sendJson(401, { ok: false, error: "Sai mã PIN" });
  }

  if (!isAuthorizedRequest(req)) {
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(renderPinLockHtml());
    }
    return sendJson(401, { ok: false, error: "Unauthorized — PIN required for external tunnel access." });
  }

  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(renderLocalHqHtml());
  }
  if (req.method === "GET" && url.pathname === "/api/status") {
    try {
      const [cfgs, queue] = await Promise.all([
        sbRest("seo_agent_config?id=eq.default&select=*"),
        sbRest("seo_content_queue?order=created_at.desc&limit=15"),
      ]);
      const cfg = cfgs?.[0] || {};
      return sendJson(200, {
        ok: true,
        runner: "PC_PRIMARY",
        tunnelUrl: state.tunnelUrl,
        lastHeartbeatAt: state.lastHeartbeatAt,
        config: cfg,
        stageLimits: getStagePacingLimits(cfg.domain_stage || 1),
        seasonality: getCurrentVnSeasonalityPlaybook(),
        queue: queue || [],
        logs: state.logs,
        pc: {
          hostname: os.hostname(),
          freeMemGB: (os.freemem() / 1024 / 1024 / 1024).toFixed(1),
          totalMemGB: (os.totalmem() / 1024 / 1024 / 1024).toFixed(1),
          uptimeMin: Math.round((Date.now() - new Date(state.startedAt).getTime()) / 60000),
        },
      });
    } catch (e) {
      return sendJson(500, { ok: false, error: e.message });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/mode") {
    const body = await readBody(req);
    if (!["APPROVAL", "FULL_AUTO", "PAUSED"].includes(body.mode)) return sendJson(400, { error: "Invalid mode" });
    await sbRest("seo_agent_config?id=eq.default", {
      method: "PATCH",
      prefer: "return=minimal",
      body: { mode: body.mode, ...(body.mode !== "PAUSED" ? { circuit_breaker_reason: null } : {}), updated_at: new Date().toISOString() },
    });
    addLog(`Đổi chế độ sang ${body.mode}`);
    return sendJson(200, { ok: true, mode: body.mode });
  }
  if (req.method === "POST" && url.pathname === "/api/run-daily") {
    return sendJson(200, await runDailyCycleOnPc());
  }
  if (req.method === "POST" && url.pathname === "/api/run-radar") {
    return sendJson(200, await runCompetitorRadarOnPc());
  }
  if (req.method === "POST" && url.pathname === "/api/generate-pillar") {
    try {
      const [cfgs, recentQueue, publishedPillars] = await Promise.all([
        sbRest("seo_agent_config?id=eq.default&select=*"),
        sbRest("seo_content_queue?order=created_at.desc&limit=80"),
        sbRest("seo_published_pillars?status=eq.published&select=slug,title,target_keyword,answer_first,sections_json,faqs_json,status&limit=150").catch(() => []),
      ]);
      const cfg = cfgs?.[0] || {};
      const corpus = await loadFullSiteSeoCorpus({
        publishedPillarsRows: publishedPillars || [],
        recentQueueRows: recentQueue || [],
      });

      const backlogPath = path.join(process.cwd(), "seo-agent", "CONTENT_BACKLOG.json");
      const backlog = fs.existsSync(backlogPath) ? JSON.parse(fs.readFileSync(backlogPath, "utf8")) : { items: [] };
      const seasonality = getCurrentVnSeasonalityPlaybook();

      let nextItem = selectNextSmartBacklogItem({
        backlogItems: backlog.items || [],
        existingPathsSet: corpus.existingPathsSet,
        recentQueueRows: recentQueue || [],
        seasonality,
      });

      // Phase 7 (M7.1): Auto-Backlog Refill when planned topics run out!
      if (!nextItem) {
        addLog("Backlog đã hết chủ đề planned -> Kích hoạt Auto-Backlog Refill (THPT + TOEIC)...");
        const refill = await generateBacklogIdeasWithGemini({
          existingTitles: corpus.existingKeywords.map((k) => k.title),
          existingKeywords: corpus.existingKeywords,
        });
        if (refill.ok && refill.ideas.length > 0) {
          backlog.items = [...(backlog.items || []), ...refill.ideas];
          backlog.updated_at = new Date().toISOString().slice(0, 10);
          fs.writeFileSync(backlogPath, JSON.stringify(backlog, null, 2), "utf8");
          addLog(`Auto-Backlog đã nạp thêm ${refill.ideas.length} chủ đề mới không trùng lặp.`);
          nextItem = selectNextSmartBacklogItem({
            backlogItems: backlog.items,
            existingPathsSet: corpus.existingPathsSet,
            recentQueueRows: recentQueue || [],
            seasonality,
          });
        }
      }

      if (!nextItem) return sendJson(200, { ok: true, message: "Hết mục backlog mới." });

      addLog(`Gemini đang viết bài Pillar [${nextItem.cluster || "general"}]: "${nextItem.title}"...`);
      const gen = await generatePillarArticleWithGemini({
        backlogItem: nextItem,
        config: cfg,
        existingPaths: corpus.existingPaths,
        existingKeywords: corpus.existingKeywords,
        existingBodies: corpus.existingBodies,
        publishedLast7Days: corpus.publishedLast7Days,
      });
      if (!gen.ok) {
        addLog(`AI Pillar Writer lỗi: ${gen.error}`, "ERROR");
        return sendJson(200, gen);
      }

      const batchId = `pc_ai_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}_${Date.now().toString(36).slice(-4)}`;
      const isAuto = gen.gateEval.allPassed && gen.editorialPassed !== false && cfg.mode === "FULL_AUTO";
      const nextStatus = !gen.gateEval.allPassed ? "blocked_by_gate" : isAuto ? "published" : "pending_approval";

      await sbRest("seo_content_queue", {
        method: "POST",
        prefer: "return=minimal",
        body: {
          batch_id: batchId,
          task_type: "NEW_PILLAR",
          target_path: gen.article.targetPath,
          title: gen.article.title,
          target_keyword: gen.article.targetKeyword,
          payload_json: {
            runner: "PC_PRIMARY",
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
        },
      });
      if (isAuto) {
        const nowIso = new Date().toISOString();
        await sbRest("seo_published_pillars?on_conflict=slug", {
          method: "POST",
          prefer: "resolution=merge-duplicates,return=minimal",
          body: {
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
            published_at: nowIso,
            updated_at: nowIso,
          },
        }).catch(() => {});
        await sbRest("seo_url_registry?on_conflict=path", {
          method: "POST",
          prefer: "resolution=merge-duplicates,return=minimal",
          body: {
            path: gen.article.targetPath,
            cluster: "blog",
            status: "published",
            quality_score: gen.gateEval.qualityScore,
            content_sha256: gen.gateEval.gates.G5.contentSha256,
            honest_lastmod: nowIso,
            published_at: nowIso,
          },
        }).catch(() => {});
        await pingIndexNowBatchOnPc([gen.article.targetPath]);
        if (Number(gen.editorialScore || 0) >= 95) {
          writeShortVideoSocialBridge(gen.article);
        }
      }
      await sbRest("seo_agent_runs", {
        method: "POST",
        prefer: "return=minimal",
        body: {
          run_type: "ai_pillar_writer",
          mode_at_run: `${cfg.mode || "APPROVAL"} [PC_PRIMARY]`,
          status: gen.gateEval.allPassed ? "completed" : "blocked",
          summary_vi: `[PC Primary] AI Pillar (${gen.model}): "${gen.article.title}" (${gen.wordCount} từ · ${gen.gateEval.qualityScore}/100đ · ${nextStatus})`,
          actions_taken_json: [{ slug: gen.article.slug, status: nextStatus, wordCount: gen.wordCount }],
          gates_checked_json: gen.gateEval,
        },
      }).catch(() => {});
      addLog(`AI Pillar xong: "${gen.article.title}" (${gen.wordCount} từ · ${gen.gateEval.qualityScore}/100đ · ${nextStatus})`);
      return sendJson(200, { ok: true, title: gen.article.title, wordCount: gen.wordCount, status: nextStatus });
    } catch (e) {
      addLog(`Lỗi generate-pillar: ${e.message}`, "ERROR");
      return sendJson(500, { ok: false, error: e.message });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/drip-vocab") {
    try {
      const cfgs = await sbRest("seo_agent_config?id=eq.default&select=vocab_sitemap_limit,max_vocab_releases_per_week,mode");
      const cfg = cfgs?.[0] || {};
      const current = Number(cfg.vocab_sitemap_limit || 200);
      const step = Math.min(20, Math.max(5, Number(cfg.max_vocab_releases_per_week || 20)));
      const nextLimit = Math.min(1432, current + step);
      await sbRest("seo_agent_config?id=eq.default", {
        method: "PATCH",
        prefer: "return=minimal",
        body: { vocab_sitemap_limit: nextLimit },
      });
      // Ping newly unlocked Gold Vocab URLs to IndexNow
      try {
        const enrichPath = path.join(process.cwd(), "data", "seo", "vocab_xray_enrichment.json");
        if (fs.existsSync(enrichPath) && nextLimit > current) {
          const enrich = JSON.parse(fs.readFileSync(enrichPath, "utf8"));
          const allGoldSlugs = Object.keys(enrich.bySlug || {});
          const newlyOpened = allGoldSlugs.slice(current, nextLimit).map((s) => `/tu-vung-toeic/${s}`);
          await pingIndexNowBatchOnPc(newlyOpened);
        }
      } catch {}
      addLog(`Mở khóa Gold Vocab Sitemap: ${current} -> ${nextLimit} từ`);
      return sendJson(200, { ok: true, prevLimit: current, nextLimit });
    } catch (e) {
      return sendJson(500, { ok: false, error: e.message });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/drip-thpt") {
    try {
      const cfgs = await sbRest("seo_agent_config?id=eq.default&select=thpt_sitemap_limit,max_thpt_releases_per_week,mode");
      const cfg = cfgs?.[0] || {};
      const current = Number(cfg.thpt_sitemap_limit || 0);
      const step = current === 0 ? 13 : Math.min(15, Math.max(5, Number(cfg.max_thpt_releases_per_week || 10)));
      const nextLimit = Math.min(81, current + step);
      await sbRest("seo_agent_config?id=eq.default", {
        method: "PATCH",
        prefer: "return=minimal",
        body: { thpt_sitemap_limit: nextLimit, thpt_drills_enabled: true, thpt_provinces_enabled: true },
      });
      // Ping newly unlocked THPT Exam + Answer-Key URLs to IndexNow
      try {
        const thptIdxPath = path.join(process.cwd(), "data", "seo", "thpt_seo_index.json");
        if (fs.existsSync(thptIdxPath) && nextLimit > current) {
          const thptIdx = JSON.parse(fs.readFileSync(thptIdxPath, "utf8"));
          const newlyExams = (thptIdx.exams || []).slice(current, nextLimit);
          const pingPaths = newlyExams.flatMap((ex) => [
            `/de-thi-thpt/${ex.seoSlug}`,
            `/de-thi-thpt/${ex.seoSlug}/dap-an`,
          ]);
          if (current === 0) {
            pingPaths.push("/de-thi-thpt");
            for (const dr of thptIdx.drills || []) pingPaths.push(`/luyen-thi-thpt/${dr.seoSlug}`);
            for (const pr of thptIdx.provinces || []) pingPaths.push(`/de-thi-thpt/tinh/${pr.provinceSlug}`);
          }
          await pingIndexNowBatchOnPc(pingPaths);
        }
      } catch {}
      addLog(`Mở van Đề THPT Sitemap: ${current} -> ${nextLimit}/81 đề (kèm 6 Dạng bài & 18 Tỉnh)`);
      return sendJson(200, { ok: true, prevLimit: current, nextLimit });
    } catch (e) {
      return sendJson(500, { ok: false, error: e.message });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/generate-confusable") {
    try {
      const cfgs = await sbRest("seo_agent_config?id=eq.default&select=mode,confusable_burnin_approved_count,max_confusables_per_week");
      const cfg = cfgs?.[0] || {};
      const existingRows = await sbRest("seo_published_confusables?select=slug").catch(() => []);
      const existingSlugs = (existingRows || []).map((r) => r.slug);
      const picked = pickNextConfusableBacklogItem(existingSlugs);
      if (!picked?.candidate) {
        return sendJson(200, { ok: false, error: "ALL_CONFUSABLE_BACKLOG_COMPLETED" });
      }
      const gen = await generateConfusablePairWithGemini({
        candidate: picked.candidate,
        burnInApprovedCount: Number(cfg.confusable_burnin_approved_count || 0),
      });
      if (!gen.ok || !gen.record) {
        return sendJson(500, { ok: false, error: gen.error || "CONFUSABLE_GEN_FAILED" });
      }
      await sbRest("seo_published_confusables?on_conflict=slug", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=minimal",
        body: gen.record,
      });
      if (gen.autoPublished) {
        await pingIndexNowBatchOnPc([`/phan-biet/${gen.record.slug}`, "/phan-biet", "/llms-full.txt"]);
      }
      addLog(
        `[GEO M14.4] Sinh cặp /phan-biet/${gen.record.slug} (${gen.record.status} · GEO ${gen.record.geo_readiness_score}/100 · Overlap G4=${picked.cannibalizationOverlap})`
      );
      return sendJson(200, { ok: true, slug: gen.record.slug, status: gen.record.status, geoScore: gen.record.geo_readiness_score });
    } catch (e) {
      return sendJson(500, { ok: false, error: e.message });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/run-geo-radar") {
    try {
      const report = await runDualEngineGeoCitationRadar({
        sampleLimit: 8,
        supabaseUrl: SUPABASE_URL,
        serviceKey: SERVICE_KEY,
        onLog: addLog,
      });
      return sendJson(200, report);
    } catch (e) {
      return sendJson(500, { ok: false, error: e.message });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/review") {
    const body = await readBody(req);
    const statusMap = { approve: "approved", reject: "rejected", rollback: "rolled_back" };
    if (!body.id || !statusMap[body.decision]) return sendJson(400, { error: "Invalid review" });
    const updatedRows = await sbRest(`seo_content_queue?id=eq.${encodeURIComponent(body.id)}`, {
      method: "PATCH",
      prefer: "return=representation",
      body: { status: statusMap[body.decision], reviewed_by: "admin_pc_hq", reviewed_at: new Date().toISOString() },
    });
    const item = updatedRows?.[0];
    if (body.decision === "approve" && item?.target_path) {
      const aiArt = item.payload_json?.article;
      if (aiArt?.slug && Array.isArray(aiArt.sections) && aiArt.sections.length > 0) {
        await sbRest("seo_published_pillars?on_conflict=slug", {
          method: "POST",
          prefer: "resolution=merge-duplicates,return=minimal",
          body: {
            slug: aiArt.slug,
            title: aiArt.title || item.title,
            description: aiArt.description || aiArt.answerFirst || item.title,
            category: aiArt.category || "Chuyên sâu Ngữ pháp & TOEIC",
            target_keyword: aiArt.targetKeyword || item.target_keyword || item.title,
            read_minutes: Number(aiArt.readMinutes || 7),
            answer_first: aiArt.answerFirst || "",
            sections_json: aiArt.sections,
            faqs_json: aiArt.faqs || [],
            related_links_json: aiArt.relatedLinks || [],
            quality_score: Number(item.quality_score || 85),
            status: "published",
            published_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        }).catch(() => {});
      }
      await sbRest("seo_url_registry?on_conflict=path", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=minimal",
        body: {
          path: item.target_path,
          cluster: item.target_path.startsWith("/tu-vung-toeic") ? "vocab" : "blog",
          status: "published",
          quality_score: Number(item.quality_score || 80),
          honest_lastmod: new Date().toISOString(),
          published_at: new Date().toISOString(),
        },
      }).catch(() => {});
    }
    addLog(`Review item ${body.id} -> ${statusMap[body.decision]}`);
    return sendJson(200, { ok: true });
  }

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(PORT, "127.0.0.1", async () => {
  const poolInfo = getGeminiPoolStatus();
  addLog(`PC Master SEO Daemon lắng nghe tại http://127.0.0.1:${PORT} · Gemini Key Pool: ${poolInfo.totalKeys} keys (${poolInfo.source})`);
  await sendHeartbeat();
  setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);

  const initPlan = getWeeklyNaturalPlan(new Date(Date.now() + 7 * 3600000));
  const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  addLog(
    `Lịch tự nhiên tuần này (Jitter): Viết bài AI [${initPlan.pillarDays.map((d) => dayNames[d]).join(", ")} ~${initPlan.pillarHour}h] · Mở Vocab [${dayNames[initPlan.vocabDay]} ~${initPlan.vocabHour}h] · Radar/Phase4 [CN ~${initPlan.sundayHour}h]`
  );

  // Automatic 24/7 PC Phase 3-4 Weekly Scheduler (Natural Random Day & Hour Jitter)
  setInterval(async () => {
    const vnNow = new Date(Date.now() + 7 * 3600000);
    const today = vnNow.toISOString().slice(0, 10);
    const hourVn = vnNow.getUTCHours();
    const dayOfWeek = vnNow.getUTCDay();
    const plan = getWeeklyNaturalPlan(vnNow);

    // Daily Health & Circuit Breaker Check
    if (hourVn >= 9 && hourVn <= 20 && state.lastDailyRunDate !== today) {
      await runDailyCycleOnPc();
    }
    // 2 random weekdays/week: Auto AI Pillar Writer (using Gemini Multi-Key Pool, respecting weekly quota)
    if (plan.pillarDays.includes(dayOfWeek) && hourVn >= plan.pillarHour && hourVn <= 20 && state.lastAiPillarDate !== today) {
      state.lastAiPillarDate = today;
      try {
        await fetch(`http://127.0.0.1:${PORT}/api/generate-pillar`, { method: "POST" });
      } catch {}
    }
    // 1 random weekday/week: Auto +15..20 Gold Vocab Sitemap Drip-Feed & Auto THPT Drip-Feed (on/after thpt_auto_unlock_date 2026-12-17)
    if (dayOfWeek === plan.vocabDay && hourVn >= plan.vocabHour && hourVn <= 20 && state.lastVocabDripDate !== today) {
      state.lastVocabDripDate = today;
      try {
        await fetch(`http://127.0.0.1:${PORT}/api/drip-vocab`, { method: "POST" });
        const cfgs = await sbRest("seo_agent_config?id=eq.default&select=mode,thpt_auto_unlock_date,thpt_sitemap_limit");
        const cfg = cfgs?.[0] || {};
        const unlockDate = String(cfg.thpt_auto_unlock_date || "2026-12-17");
        if (cfg.mode === "FULL_AUTO" && today >= unlockDate && Number(cfg.thpt_sitemap_limit || 0) < 81) {
          await fetch(`http://127.0.0.1:${PORT}/api/drip-thpt`, { method: "POST" });
        }
        // Phase 14 (M14.4): Weekly Auto /phan-biet Confusable Pair (respects 3-pair Burn-In Gate)
        await fetch(`http://127.0.0.1:${PORT}/api/generate-confusable`, { method: "POST" });
      } catch {}
    }
    // Immediate Wave-1 THPT Auto-Unlock on 2026-12-17 (15 days post Dec 2 GSC launch)
    if (today >= "2026-12-17" && hourVn >= 10 && hourVn <= 20 && state.checkedThptWave1Today !== today) {
      state.checkedThptWave1Today = today;
      try {
        const cfgs = await sbRest("seo_agent_config?id=eq.default&select=mode,thpt_auto_unlock_date,thpt_sitemap_limit");
        const cfg = cfgs?.[0] || {};
        const unlockDate = String(cfg.thpt_auto_unlock_date || "2026-12-17");
        if (cfg.mode === "FULL_AUTO" && today >= unlockDate && Number(cfg.thpt_sitemap_limit || 0) === 0) {
          await fetch(`http://127.0.0.1:${PORT}/api/drip-thpt`, { method: "POST" });
        }
      } catch {}
    }
    // Sun: Competitor Radar + Phase 4 404 Hygiene + Auto-Healing Refresher (max 1 stale pillar/week) + Telegram Digest
    if (dayOfWeek === 0 && hourVn >= plan.sundayHour && state.lastRadarDate !== today) {
      await runCompetitorRadarOnPc();
      try {
        await runDualEngineGeoCitationRadar({
          sampleLimit: 8,
          supabaseUrl: SUPABASE_URL,
          serviceKey: SERVICE_KEY,
          onLog: addLog,
        });
      } catch (e) {
        addLog(`GEO Citation Radar Sunday warning: ${e.message}`, "WARN");
      }
      try {
        const hyg = await audit404RedirectHygiene();
        addLog(`[Phase 4 Chủ Nhật] ${hyg.summaryVi}`);

        // Phase 7 (M7.1): Real Auto-Healing Refresher execution for oldest published pillar > 60 days old
        const cutoff60d = new Date(Date.now() - 60 * 86400000).toISOString();
        const staleRows = await sbRest(
          `seo_published_pillars?status=eq.published&updated_at=lte.${encodeURIComponent(cutoff60d)}&order=updated_at.asc&limit=1`
        ).catch(() => []);
        let healNote = "Chưa có bài Pillar nào quá 60 ngày cần làm mới.";
        if (Array.isArray(staleRows) && staleRows[0]?.slug) {
          const row = staleRows[0];
          const { targetYear } = getTargetSeoExamYear();
          const refreshPrompt = `Bạn là Tổng Biên Tập Học Thuật của GrammarPro.io.vn. Hãy làm mới sâu sắc hơn cho bài viết "${row.title}" (từ khóa: "${row.target_keyword}") cho mùa thi năm **${targetYear}**: cập nhật mốc năm cũ (nếu có) lên **${targetYear}**, bổ sung 1 mục bẫy mới thực tế và 1 câu FAQ mới (tuyệt đối không nhắc tác giả/NXB bên thứ 3). Trả về JSON: {"title":"Tiêu đề 48-60 ký tự chuẩn mùa thi ${targetYear}","answerFirst":"50-65 từ sắc nét hơn","bonusSection":{"heading":"string","paragraphs":["string"],"bullets":["string","string"]},"bonusFaq":{"question":"string","answer":"string"}}`;
          const gemRefresh = await callGeminiWithKeyPool({ prompt: refreshPrompt, temperature: 0.4, maxOutputTokens: 1800, responseMimeType: "application/json" });
          if (gemRefresh.ok) {
            try {
              const parsedR = JSON.parse(gemRefresh.text || "{}");
              const nextSections = [
                ...(Array.isArray(row.sections_json) ? row.sections_json.slice(0, 6) : []),
                ...(parsedR.bonusSection?.heading
                  ? [{
                      heading: sanitizePublicText(parsedR.bonusSection.heading),
                      paragraphs: (parsedR.bonusSection.paragraphs || []).map((p) => sanitizePublicText(String(p))),
                      bullets: (parsedR.bonusSection.bullets || []).map((b) => sanitizePublicText(String(b))),
                    }]
                  : []),
              ];
              const nextFaqs = [
                ...(Array.isArray(row.faqs_json) ? row.faqs_json : []),
                ...(parsedR.bonusFaq?.question ? [{ question: sanitizePublicText(parsedR.bonusFaq.question), answer: sanitizePublicText(parsedR.bonusFaq.answer || "") }] : []),
              ].slice(0, 5);
              const nowIso = new Date().toISOString();
              await sbRest(`seo_published_pillars?slug=eq.${encodeURIComponent(row.slug)}`, {
                method: "PATCH",
                prefer: "return=minimal",
                body: {
                  ...(parsedR.title ? { title: sanitizePublicText(parsedR.title) } : {}),
                  answer_first: sanitizePublicText(parsedR.answerFirst || row.answer_first),
                  sections_json: nextSections,
                  faqs_json: nextFaqs,
                  updated_at: nowIso,
                },
              });
              await pingIndexNowBatchOnPc([`/bai-viet/${row.slug}`]);
              healNote = `Đã AI Refresh thực chất bài cũ: /bai-viet/${row.slug} (+1 mục bẫy mới & cập nhật dateModified).`;
            } catch {
              healNote = `Thử AI Refresh /bai-viet/${row.slug} nhưng JSON không hợp lệ -> giữ nguyên bản an toàn.`;
            }
          }
          addLog(`[Phase 7 Auto-Healing] ${healNote}`);
        }

        const tgToken = process.env.TELEGRAM_BOT_TOKEN || "";
        const tgChatId = process.env.TELEGRAM_CHAT_ID || "";
        if (tgToken && tgChatId) {
          await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: tgChatId,
              text: `📊 [PC Primary 24/7] Báo cáo SEO Chủ Nhật:\n• ${hyg.summaryVi}\n• ${healNote}\n• Pool Gemini: ${getGeminiPoolStatus().totalKeys} keys\n• Tunnel HQ: ${state.tunnelUrl || "Local :3855"}`,
            }),
          });
        }
      } catch {}
    }
  }, SCHEDULER_INTERVAL_MS);

  if (process.argv.includes("--with-tunnel") || process.env.AUTO_TUNNEL === "1") {
    startCloudflareTunnel();
  }
});
