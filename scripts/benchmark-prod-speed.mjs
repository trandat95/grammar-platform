#!/usr/bin/env node
/**
 * Enterprise Full-Stack Production Benchmark Suite (v2.0)
 * Measures:
 *  - Cold (1st), Min, P50 (Median), P95, Max latency across 16 routes (5 iterations each)
 *  - Vercel Edge Cache (HIT/MISS), Region (X-Vercel-Id), Redis Cache (L1_HIT/L2_HIT/MISS), Compression (br/gzip)
 *  - 10x Concurrent Burst Stress Test (Singleflight + Fluid Compute verification)
 *  - Turso Atomic UPSERT Write Verification (checks visit_count=1 & total_events=5, then cleans up)
 *  - Direct 3-Database Raw Latency (Supabase, Turso Singapore, Upstash Redis)
 *  - 5 Security, Header & Data Integrity Gates
 *
 * Usage:
 *   node scripts/benchmark-prod-speed.mjs --mode=after --compare
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

const BASE_URL = "https://grammarpro.io.vn";
const MODE = process.argv.includes("--mode=before") ? "before" : "after";
const COMPARE = process.argv.includes("--compare");
const ITERATIONS = 5;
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

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

async function measureOnce(url, opts = {}) {
  const t0 = performance.now();
  const res = await fetch(url, opts);
  const buf = await res.arrayBuffer();
  const ms = Math.round(performance.now() - t0);
  let json = null;
  try {
    json = JSON.parse(Buffer.from(buf).toString("utf8"));
  } catch {
    // non-JSON
  }
  const vercelId = res.headers.get("x-vercel-id") || "-";
  const regionMatch = vercelId.match(/^([a-z]{3}\d)(?:::([a-z]{3}\d))?/i);
  const region = regionMatch ? (regionMatch[2] ? `${regionMatch[1]}->${regionMatch[2]}` : regionMatch[1]) : "-";

  return {
    status: res.status,
    ms,
    kb: Math.round((buf.byteLength / 1024) * 10) / 10,
    vercelCache: res.headers.get("x-vercel-cache") || "-",
    redisCache: res.headers.get("x-redis-cache") || "-",
    cacheControl: res.headers.get("cache-control") || "-",
    encoding: res.headers.get("content-encoding") || "none",
    region,
    headers: {
      hsts: res.headers.get("strict-transport-security") || "",
      nosniff: res.headers.get("x-content-type-options") || "",
      xfo: res.headers.get("x-frame-options") || "",
    },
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
      if (ent.isDirectory()) {
        if (ent.name.toLowerCase() === "raw") continue;
        walk(path.join(dir, ent.name));
      } else if (/\.(png|jpg|jpeg)$/i.test(ent.name)) {
        total += fs.statSync(path.join(dir, ent.name)).size;
        count += 1;
      }
    }
  }
  walk(assetsDir);
  return { count, totalMB: Math.round((total / (1024 * 1024)) * 100) / 100 };
}

async function runBurstTest(label, url, concurrency = 10) {
  const t0 = performance.now();
  const resList = await Promise.all(Array.from({ length: concurrency }, () => measureOnce(url)));
  const wallMs = Math.round(performance.now() - t0);
  const times = resList.map((r) => r.ms);
  const okCount = resList.filter((r) => r.status === 200).length;
  const edgeHits = resList.filter((r) => r.vercelCache === "HIT").length;
  const redisHits = resList.filter((r) => /HIT|STALE/.test(r.redisCache)).length;
  return {
    label,
    concurrency,
    okCount,
    wallMs,
    minMs: Math.min(...times),
    p50Ms: percentile(times, 50),
    p95Ms: percentile(times, 95),
    maxMs: Math.max(...times),
    edgeHits,
    redisHits,
  };
}

async function verifyAndCleanupTursoBench(expectedEvents) {
  loadEnvLocal();
  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) return null;
  const c = createClient({
    url: process.env.TURSO_DATABASE_URL.trim(),
    authToken: process.env.TURSO_AUTH_TOKEN.trim(),
  });
  const vRes = await c.execute({
    sql: "SELECT visit_count, total_events, is_returning FROM web_visitors WHERE visitor_id = ?",
    args: ["v_perf_bench_v2"],
  });
  const eRes = await c.execute({
    sql: "SELECT COUNT(*) AS cnt FROM web_traffic_events WHERE visitor_id = ?",
    args: ["v_perf_bench_v2"],
  });
  const row = vRes.rows?.[0] || null;
  const evCnt = Number(eRes.rows?.[0]?.cnt || 0);
  const verified = {
    visitCount: Number(row?.visit_count || 0),
    visitorTotalEvents: Number(row?.total_events || 0),
    actualEventRows: evCnt,
    pass: Number(row?.visit_count || 0) === 1 && Number(row?.total_events || 0) === expectedEvents && evCnt === expectedEvents,
  };
  await Promise.all([
    c.execute({ sql: "DELETE FROM web_traffic_events WHERE visitor_id = ?", args: ["v_perf_bench_v2"] }),
    c.execute({ sql: "DELETE FROM web_visitors WHERE visitor_id = ?", args: ["v_perf_bench_v2"] }),
  ]);
  return verified;
}

async function main() {
  const endpoints = [
    // Frontend Pages
    { key: "home", group: "PAGE", name: "Home /", url: `${BASE_URL}/` },
    { key: "toeic_hub", group: "PAGE", name: "TOEIC Hub /toeic", url: `${BASE_URL}/toeic` },
    { key: "seo_grammar", group: "PAGE", name: "SEO /ngu-phap/thi-hien-tai-don", url: `${BASE_URL}/ngu-phap/thi-hien-tai-don` },
    { key: "seo_exam", group: "PAGE", name: "SEO /de-thi-toeic/de-mo-phong-01", url: `${BASE_URL}/de-thi-toeic/de-mo-phong-01` },
    { key: "pricing", group: "PAGE", name: "ISR /bang-gia", url: `${BASE_URL}/bang-gia` },
    // Core & Cached APIs
    { key: "health_zero_db", group: "API", name: "GET /api/health (Zero-DB)", url: `${BASE_URL}/api/health` },
    { key: "health_deep", group: "API", name: "GET /api/health?deep=1 (Supabase)", url: `${BASE_URL}/api/health?deep=1` },
    { key: "sync_status", group: "API", name: "GET /api/sync/status (L1+L2)", url: `${BASE_URL}/api/sync/status` },
    { key: "leaderboard_public", group: "API", name: "GET /api/gamification/leaderboard", url: `${BASE_URL}/api/gamification/leaderboard?board=weekly_xp&limit=10` },
    { key: "gamification_summary", group: "API", name: "GET /api/gamification/summary (Guest)", url: `${BASE_URL}/api/gamification/summary` },
    { key: "monetization_overview", group: "API", name: "GET /api/monetization/overview", url: `${BASE_URL}/api/monetization/overview` },
    // Learning & TOEIC APIs
    { key: "knowledge_graph", group: "API", name: "GET /api/learning/knowledge-graph", url: `${BASE_URL}/api/learning/knowledge-graph` },
    { key: "toeic_free_test", group: "API", name: "GET /api/toeic/tests/ETS2024/1 (Free)", url: `${BASE_URL}/api/toeic/tests/ETS2024/1` },
    { key: "toeic_free_test_2", group: "API", name: "GET /api/toeic/tests/ETS2024/2 (Free)", url: `${BASE_URL}/api/toeic/tests/ETS2024/2` },
    // Static Assets
    { key: "asset_banner", group: "CDN", name: "IMG /assets/banners/01-hero...jpg", url: `${BASE_URL}/assets/banners/01-hero-dashboard-vn-foreign.jpg` },
    { key: "asset_flashcards", group: "CDN", name: "JSON /data/toeic-flashcards/lite.json", url: `${BASE_URL}/data/toeic-flashcards/lite.json` },
  ];

  const results = {};
  console.log(`\n=== FULL-STACK PRODUCTION BENCHMARK v2.0 (${MODE.toUpperCase()} · ${ITERATIONS}x/route) · ${BASE_URL} ===\n`);
  console.log(
    `${"Endpoint".padEnd(40)} | St  | 1st   | Min   | P50   | P95   | Size     | Edge | Redis  | Region`
  );
  console.log("-".repeat(118));

  let homeHeaders = null;
  for (const ep of endpoints) {
    const runs = [];
    for (let i = 0; i < ITERATIONS; i += 1) {
      runs.push(await measureOnce(ep.url));
    }
    const warmRuns = runs.slice(1);
    const warmTimes = warmRuns.map((r) => r.ms);
    const last = runs[runs.length - 1];
    if (ep.key === "home") homeHeaders = last.headers;

    results[ep.key] = {
      group: ep.group,
      name: ep.name,
      status: last.status,
      firstMs: runs[0].ms,
      minMs: Math.min(...warmTimes),
      warmMs: percentile(warmTimes, 50), // P50 warm median
      p95Ms: percentile(warmTimes, 95),
      maxMs: Math.max(...warmTimes),
      samples: runs.map((r) => r.ms),
      kb: last.kb,
      edge: last.vercelCache,
      redis: last.redisCache,
      region: last.region,
      encoding: last.encoding,
      cacheControl: last.cacheControl,
    };

    console.log(
      `${ep.name.padEnd(40)} | ${last.status} | ${String(runs[0].ms).padStart(4)}ms | ${String(results[ep.key].minMs).padStart(4)}ms | ${String(results[ep.key].warmMs).padStart(4)}ms | ${String(results[ep.key].p95Ms).padStart(4)}ms | ${String(last.kb).padStart(6)}KB | ${last.vercelCache.padEnd(4)} | ${last.redisCache.padEnd(6)} | ${last.region}`
    );

    if (ep.key === "toeic_free_test" && runs[0].json?.questions?.length) {
      const q0 = runs[0].json.questions.find((q) => q.part === 5) || runs[0].json.questions[0];
      results.integrity_toeic_xray = {
        questionCount: runs[0].json.questions.length,
        hasSentenceXRay: Boolean(q0?.ai_analysis?.sentence_xray),
        hasMatchedFlashcards: Array.isArray(q0?.matched_flashcards),
        ragContextStripped: q0?.ai_analysis?.ai_tutor_rag_context === undefined,
      };
    }
  }

  // Turso Atomic Write Benchmark (5 iterations + exact DB counter verification)
  const trackOpts = {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/120.0" },
    body: JSON.stringify({
      visitor_id: "v_perf_bench_v2",
      events: [{ event_type: "action", event_name: "bench_v2", path: "/", session_id: "s_bench_v2" }],
    }),
  };
  const trackRuns = [];
  for (let i = 0; i < ITERATIONS; i += 1) {
    trackRuns.push(await measureOnce(`${BASE_URL}/api/analytics/track`, trackOpts));
  }
  const trackWarmTimes = trackRuns.slice(1).map((r) => r.ms);
  const tursoAtomicCheck = await verifyAndCleanupTursoBench(ITERATIONS);
  results.analytics_track = {
    name: "POST /api/analytics/track (Turso)",
    status: trackRuns[0].status,
    firstMs: trackRuns[0].ms,
    minMs: Math.min(...trackWarmTimes),
    warmMs: percentile(trackWarmTimes, 50),
    p95Ms: percentile(trackWarmTimes, 95),
    backend: trackRuns[1].json?.backend || "unknown",
    atomicCounterCheck: tursoAtomicCheck,
  };
  console.log(
    `${"POST /api/analytics/track (Turso)".padEnd(40)} | ${trackRuns[0].status} | ${String(trackRuns[0].ms).padStart(4)}ms | ${String(results.analytics_track.minMs).padStart(4)}ms | ${String(results.analytics_track.warmMs).padStart(4)}ms | ${String(results.analytics_track.p95Ms).padStart(4)}ms |    0.0KB | -    | turso  | ${trackRuns[1].region}`
  );

  // 10x Concurrent Burst Stress Tests (Singleflight + Fluid Compute + Edge CDN)
  console.log("\n=== 10x CONCURRENT BURST STRESS TEST (SINGLEFLIGHT & FLUID COMPUTE) ===");
  const burstSync = await runBurstTest("10x /api/sync/status", `${BASE_URL}/api/sync/status`, 10);
  const burstLb = await runBurstTest("10x /api/gamification/leaderboard", `${BASE_URL}/api/gamification/leaderboard?board=weekly_xp&limit=10`, 10);
  const burstMon = await runBurstTest("10x /api/monetization/overview", `${BASE_URL}/api/monetization/overview`, 10);
  results.burstTests = [burstSync, burstLb, burstMon];
  for (const b of results.burstTests) {
    console.log(
      `${b.label.padEnd(36)} | ok=${b.okCount}/${b.concurrency} | wall=${String(b.wallMs).padStart(4)}ms | min=${b.minMs}ms | P50=${b.p50Ms}ms | P95=${b.p95Ms}ms | edgeHit=${b.edgeHits}/10 | redisHit=${b.redisHits}/10`
    );
  }

  // Direct 3-Database Raw Ping
  console.log("\n=== DIRECT 3-DATABASE LATENCY (3 CALLS EACH) ===");
  const dbTargets = [
    { key: "supabase", name: "Supabase REST", url: "https://bhlhmhvzqcwqenlhioxr.supabase.co/rest/v1/" },
    { key: "turso", name: "Turso Singapore", url: "https://grammarpro-trandat95.aws-ap-southeast-1.turso.io/" },
    { key: "upstash", name: "Upstash Redis", url: "https://intimate-bat-182619.upstash.io/ping" },
  ];
  results.directDbLatency = {};
  for (const db of dbTargets) {
    const times = [];
    for (let i = 0; i < 3; i += 1) {
      const t0 = performance.now();
      await fetch(db.url).catch(() => {});
      times.push(Math.round(performance.now() - t0));
    }
    results.directDbLatency[db.key] = { samples: times, p50Ms: percentile(times, 50) };
    console.log(`${db.name.padEnd(20)} | samples=${times.join("ms, ")}ms | P50=${percentile(times, 50)}ms`);
  }

  // 5 Security, Header & Data Integrity Gates
  const vipRes = await measureOnce(`${BASE_URL}/api/toeic/tests/ETS2026/1`);
  const lbAuthRes = await measureOnce(`${BASE_URL}/api/gamification/leaderboard?board=weekly_xp&limit=10&userId=00000000-0000-0000-0000-000000000000`);
  results.gates = {
    vipGate: { status: vipRes.status, cacheControl: vipRes.cacheControl, pass: vipRes.status === 403 && !/s-maxage/i.test(vipRes.cacheControl) },
    leaderboardPrivateGate: { status: lbAuthRes.status, cacheControl: lbAuthRes.cacheControl, pass: /private|no-store/i.test(lbAuthRes.cacheControl) && !/s-maxage/i.test(lbAuthRes.cacheControl) },
    toeicXRayIntegrity: results.integrity_toeic_xray,
    tursoAtomicUpsert: tursoAtomicCheck,
    securityHeaders: {
      pass: Boolean(homeHeaders?.hsts && homeHeaders?.nosniff === "nosniff" && homeHeaders?.xfo === "DENY"),
      ...homeHeaders,
    },
    staticCacheHeaders: {
      assetsCC: results.asset_banner?.cacheControl,
      dataCC: results.asset_flashcards?.cacheControl,
      pass: /max-age=604800/.test(results.asset_banner?.cacheControl || "") && /max-age=86400/.test(results.asset_flashcards?.cacheControl || ""),
    },
  };
  results.public_assets_png_jpg = measurePublicAssetBytes();

  console.log("\n=== 6 AUTOMATED SECURITY, CACHE & INTEGRITY GATES ===");
  console.log("1. VIP Gate (ETS2026/1 -> 403 private):", results.gates.vipGate.pass ? "PASS" : "FAIL", results.gates.vipGate);
  console.log("2. Leaderboard Private Gate:          ", results.gates.leaderboardPrivateGate.pass ? "PASS" : "FAIL", results.gates.leaderboardPrivateGate.cacheControl);
  console.log("3. TOEIC X-Ray Integrity:             ", results.gates.toeicXRayIntegrity?.hasSentenceXRay && results.gates.toeicXRayIntegrity?.ragContextStripped ? "PASS" : "FAIL", results.gates.toeicXRayIntegrity);
  console.log("4. Turso Atomic UPSERT Counter:       ", results.gates.tursoAtomicUpsert?.pass ? "PASS" : "FAIL", results.gates.tursoAtomicUpsert);
  console.log("5. Security Headers (HSTS/XFO/NoSniff):", results.gates.securityHeaders.pass ? "PASS" : "FAIL");
  console.log("6. Static CDN Cache (/assets & /data):", results.gates.staticCacheHeaders.pass ? "PASS" : "FAIL", `assets=${results.gates.staticCacheHeaders.assetsCC} | data=${results.gates.staticCacheHeaders.dataCC}`);
  console.log("Local public/assets (excl. raw/):     ", results.public_assets_png_jpg);

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const outPath = MODE === "after" ? AFTER_FILE : BEFORE_FILE;
  fs.writeFileSync(outPath, JSON.stringify({ mode: MODE, version: "2.0", timestamp: new Date().toISOString(), results }, null, 2), "utf8");
  console.log(`\nSaved v2.0 benchmark report -> ${outPath}`);

  if (COMPARE && fs.existsSync(BEFORE_FILE)) {
    const before = JSON.parse(fs.readFileSync(BEFORE_FILE, "utf8")).results;
    console.log("\n=== BEFORE vs AFTER SUMMARY (P50 WARM) ===");
    for (const k of ["home", "sync_status", "leaderboard_public", "monetization_overview", "toeic_free_test", "analytics_track"]) {
      const b = before[k];
      const a = results[k];
      if (!b || !a) continue;
      const pct = b.warmMs > 0 ? Math.round(((b.warmMs - a.warmMs) / b.warmMs) * 100) : 0;
      console.log(
        `${a.name.padEnd(40)} | ${String(b.warmMs).padStart(4)}ms -> ${String(a.warmMs).padStart(4)}ms (${pct >= 0 ? "-" : "+"}${Math.abs(pct)}%) | P95=${a.p95Ms}ms | edge=${a.edge || "-"}`
      );
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
