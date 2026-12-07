#!/usr/bin/env node
/**
 * Automated Production Speed, Security & Integrity Benchmark (Before vs After)
 * Usage:
 *   node scripts/benchmark-prod-speed.mjs --mode=before
 *   node scripts/benchmark-prod-speed.mjs --mode=after --compare
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

const BASE_URL = "https://grammarpro.io.vn";
const MODE = process.argv.includes("--mode=after") ? "after" : "before";
const COMPARE = process.argv.includes("--compare");
const REPORT_DIR = path.join(process.cwd(), "data", "reports");
const BEFORE_FILE = path.join(REPORT_DIR, "perf_benchmark_before.json");
const AFTER_FILE = path.join(REPORT_DIR, "perf_benchmark_after.json");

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

async function measure(url, opts = {}) {
  const t0 = performance.now();
  const res = await fetch(url, opts);
  const buf = await res.arrayBuffer();
  const ms = Math.round(performance.now() - t0);
  let json = null;
  try {
    json = JSON.parse(Buffer.from(buf).toString("utf8"));
  } catch {
    // non-JSON HTML
  }
  return {
    status: res.status,
    ms,
    kb: Math.round((buf.byteLength / 1024) * 10) / 10,
    vercelCache: res.headers.get("x-vercel-cache") || "-",
    redisCache: res.headers.get("x-redis-cache") || "-",
    cacheControl: res.headers.get("cache-control") || "-",
    json,
  };
}

function measurePublicAssetBytes() {
  const assetsDir = path.join(process.cwd(), "public", "assets");
  let total = 0;
  let count = 0;
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(png|jpg|jpeg)$/i.test(ent.name)) {
        total += fs.statSync(full).size;
        count += 1;
      }
    }
  }
  walk(assetsDir);
  return { count, totalMB: Math.round((total / (1024 * 1024)) * 100) / 100 };
}

async function cleanupTursoBenchRow() {
  loadEnvLocal();
  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) return;
  const c = createClient({
    url: process.env.TURSO_DATABASE_URL.trim(),
    authToken: process.env.TURSO_AUTH_TOKEN.trim(),
  });
  await Promise.all([
    c.execute({ sql: "DELETE FROM web_traffic_events WHERE visitor_id = ?", args: ["v_perf_bench_auto"] }),
    c.execute({ sql: "DELETE FROM web_visitors WHERE visitor_id = ?", args: ["v_perf_bench_auto"] }),
  ]);
}

async function main() {
  const endpoints = [
    { key: "home", name: "Home /", url: `${BASE_URL}/` },
    { key: "toeic_hub", name: "TOEIC Hub /toeic", url: `${BASE_URL}/toeic` },
    { key: "health_zero_db", name: "GET /api/health", url: `${BASE_URL}/api/health` },
    { key: "sync_status", name: "GET /api/sync/status", url: `${BASE_URL}/api/sync/status` },
    {
      key: "leaderboard_public",
      name: "GET /api/gamification/leaderboard (Public)",
      url: `${BASE_URL}/api/gamification/leaderboard?board=weekly_xp&limit=10`,
    },
    { key: "monetization_overview", name: "GET /api/monetization/overview", url: `${BASE_URL}/api/monetization/overview` },
    { key: "knowledge_graph", name: "GET /api/learning/knowledge-graph", url: `${BASE_URL}/api/learning/knowledge-graph` },
    { key: "toeic_free_test", name: "GET /api/toeic/tests/ETS2024/1 (Free)", url: `${BASE_URL}/api/toeic/tests/ETS2024/1` },
  ];

  const results = {};
  console.log(`\n=== PRODUCTION BENCHMARK (${MODE.toUpperCase()}) · ${BASE_URL} ===`);

  for (const ep of endpoints) {
    const r1 = await measure(ep.url);
    const r2 = await measure(ep.url);
    const r3 = await measure(ep.url);
    const warmMs = Math.round((r2.ms + r3.ms) / 2);

    results[ep.key] = {
      name: ep.name,
      status: r1.status,
      firstMs: r1.ms,
      warmMs,
      samples: [r1.ms, r2.ms, r3.ms],
      kb: r1.kb,
      edge: r3.vercelCache,
      redis: r3.redisCache,
      cacheControl: r3.cacheControl,
    };

    console.log(
      `${ep.name.padEnd(44)} | st=${r1.status} | 1st=${String(r1.ms).padStart(4)}ms | warm=${String(warmMs).padStart(4)}ms | ${String(r1.kb).padStart(6)}KB | edge=${r3.vercelCache.padEnd(4)} | redis=${r3.redisCache}`
    );

    if (ep.key === "toeic_free_test" && r1.json?.questions?.length) {
      const q0 = r1.json.questions.find((q) => q.part === 5) || r1.json.questions[0];
      results.integrity_toeic_xray = {
        questionCount: r1.json.questions.length,
        hasSentenceXRay: Boolean(q0?.ai_analysis?.sentence_xray),
        hasMatchedFlashcards: Array.isArray(q0?.matched_flashcards),
        ragContextStripped: q0?.ai_analysis?.ai_tutor_rag_context === undefined,
      };
    }
  }

  // POST /api/analytics/track (Turso)
  const trackOpts = {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/120.0" },
    body: JSON.stringify({
      visitor_id: "v_perf_bench_auto",
      events: [{ event_type: "action", event_name: "bench_auto", path: "/", session_id: "s_bench_auto" }],
    }),
  };
  const tr1 = await measure(`${BASE_URL}/api/analytics/track`, trackOpts);
  const tr2 = await measure(`${BASE_URL}/api/analytics/track`, trackOpts);
  const tr3 = await measure(`${BASE_URL}/api/analytics/track`, trackOpts);
  const trackWarm = Math.round((tr2.ms + tr3.ms) / 2);
  results.analytics_track = {
    name: "POST /api/analytics/track (Turso)",
    status: tr1.status,
    firstMs: tr1.ms,
    warmMs: trackWarm,
    samples: [tr1.ms, tr2.ms, tr3.ms],
    backend: tr2.json?.backend || "unknown",
  };
  console.log(
    `${"POST /api/analytics/track (Turso)".padEnd(44)} | st=${tr1.status} | 1st=${String(tr1.ms).padStart(4)}ms | warm=${String(trackWarm).padStart(4)}ms | backend=${results.analytics_track.backend}`
  );
  await cleanupTursoBenchRow();

  // Security Gate 1: VIP Test must return 403 and NEVER public cache
  const vipRes = await measure(`${BASE_URL}/api/toeic/tests/ETS2026/1`);
  results.security_vip_gate = {
    status: vipRes.status,
    cacheControl: vipRes.cacheControl,
    pass: vipRes.status === 403 && !/s-maxage/i.test(vipRes.cacheControl),
  };

  // Security Gate 2: Leaderboard with userId must return private/no-store
  const lbAuthRes = await measure(`${BASE_URL}/api/gamification/leaderboard?board=weekly_xp&limit=10&userId=00000000-0000-0000-0000-000000000000`);
  results.security_leaderboard_private = {
    status: lbAuthRes.status,
    cacheControl: lbAuthRes.cacheControl,
    pass: /private|no-store/i.test(lbAuthRes.cacheControl) && !/s-maxage/i.test(lbAuthRes.cacheControl),
  };

  // Local Public Assets Weight
  results.public_assets_png_jpg = measurePublicAssetBytes();

  console.log("\n=== SECURITY & INTEGRITY GATES ===");
  console.log("VIP Gate (ETS2026/1 no-token -> 403):", results.security_vip_gate);
  console.log("Leaderboard Private Gate:", results.security_leaderboard_private);
  console.log("TOEIC X-Ray Integrity:", results.integrity_toeic_xray);
  console.log("Public PNG/JPG Assets:", results.public_assets_png_jpg);

  const report = {
    mode: MODE,
    timestamp: new Date().toISOString(),
    results,
  };
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const outPath = MODE === "after" ? AFTER_FILE : BEFORE_FILE;
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), "utf8");
  console.log(`\nSaved benchmark report -> ${outPath}`);

  if (COMPARE && fs.existsSync(BEFORE_FILE)) {
    const before = JSON.parse(fs.readFileSync(BEFORE_FILE, "utf8")).results;
    console.log("\n=== BEFORE vs AFTER COMPARISON ===");
    for (const k of ["sync_status", "toeic_free_test", "analytics_track", "leaderboard_public", "monetization_overview"]) {
      const b = before[k];
      const a = results[k];
      if (!b || !a) continue;
      const pct = b.warmMs > 0 ? Math.round(((b.warmMs - a.warmMs) / b.warmMs) * 100) : 0;
      console.log(
        `${a.name.padEnd(44)} | ${String(b.warmMs).padStart(4)}ms -> ${String(a.warmMs).padStart(4)}ms (${pct >= 0 ? "-" : "+"}${Math.abs(pct)}%) | KB: ${b.kb ?? 0} -> ${a.kb ?? 0}`
      );
    }
    const bMB = before.public_assets_png_jpg?.totalMB || 0;
    const aMB = results.public_assets_png_jpg?.totalMB || 0;
    const mbPct = bMB > 0 ? Math.round(((bMB - aMB) / bMB) * 100) : 0;
    console.log(`${"Public PNG/JPG Assets".padEnd(44)} | ${bMB}MB -> ${aMB}MB (-${mbPct}%)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
