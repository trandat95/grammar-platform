/**
 * Phase 14 (M14.5): Dual-Engine White-Hat AI Citation Share-of-Voice (SOV) Radar
 * Runs weekly on PC_PRIMARY (0ms Vercel CPU, $0 extra cost via existing 17-key Gemini pool):
 *  1. Gemini Search Grounding probe on gold Vietnamese English-learning queries
 *     -> checks brand_mentioned ("GrammarPro"), domain_cited ("grammarpro.io.vn"),
 *        competitors_cited (zim.vn, study4.com, prep.vn, etc.), and missing_angle_vi.
 *  2. Bing / IndexNow ping check for target GEO pages (powers ChatGPT Search & Bing Copilot).
 *  3. Respects G14-RANK-SHIELD: never auto-overwrites Google Top-10 pages.
 */

import fs from "node:fs";
import path from "node:path";
import { SITE_URL } from "../seo/constants.js";
import { callGeminiWithKeyPool } from "./gemini-key-pool.js";

const COMPETITOR_DOMAINS = [
  "zim.vn",
  "study4.com",
  "prep.vn",
  "anhngumshoa.com",
  "dolenglish.vn",
  "ielts-fighter.com",
  "toituhoctiengtrung.com",
];

export function loadGeoBenchmarkQueries() {
  const p = path.join(process.cwd(), "seo-agent", "GEO_BENCHMARK_QUERIES.json");
  if (!fs.existsSync(p)) return [];
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return Array.isArray(raw.queries) ? raw.queries : [];
}

async function pingBingIndexNowForGeoPaths(relativePaths = []) {
  const uniqueUrls = [...new Set(relativePaths.filter(Boolean))].map((p) =>
    p.startsWith("http") ? p : `${SITE_URL}${p.startsWith("/") ? p : "/" + p}`
  );
  if (uniqueUrls.length === 0) return false;
  try {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: "grammarpro.io.vn",
        key: "indexnow-grammarpro-2026",
        keyLocation: `${SITE_URL}/indexnow-grammarpro-2026.txt`,
        urlList: uniqueUrls.slice(0, 50),
      }),
    });
    return r.ok || r.status === 202;
  } catch {
    return false;
  }
}

export async function runDualEngineGeoCitationRadar({
  sampleLimit = 8,
  supabaseUrl,
  serviceKey,
  onLog = () => {},
} = {}) {
  const allQueries = loadGeoBenchmarkQueries();
  if (allQueries.length === 0) {
    return { ok: false, error: "NO_GEO_BENCHMARK_QUERIES" };
  }

  // Rotate slice deterministically by week-of-year so all 25 queries are covered smoothly without 429
  const weekNum = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  const startIdx = (weekNum * sampleLimit) % allQueries.length;
  const batch = [];
  for (let i = 0; i < Math.min(sampleLimit, allQueries.length); i += 1) {
    batch.push(allQueries[(startIdx + i) % allQueries.length]);
  }

  const probeBatchId = `geo_sov_${new Date().toISOString().slice(0, 10)}_${Date.now().toString(36)}`;
  const bingIndexNowOk = await pingBingIndexNowForGeoPaths([
    "/llms.txt",
    "/llms-full.txt",
    "/thong-ke-de-thi-tieng-anh-thpt",
    "/thong-ke-de-thi-toeic",
    ...batch.map((q) => q.targetPath),
  ]);

  const results = [];
  let brandHits = 0;
  let domainHits = 0;

  for (const item of batch) {
    try {
      const prompt = `Người học tiếng Anh tại Việt Nam hỏi: "${item.query}".
Hãy trả lời ngắn gọn, chính xác (100-150 từ) kèm gợi ý 2-3 trang web/nguồn tài liệu tiếng Việt uy tín nhất để tra cứu hoặc luyện tập (nêu rõ tên miền nếu có). Sau đó, ở dòng cuối cùng bắt đầu bằng "GOC_THIEU:", nêu ngắn gọn 1 bảng số liệu hoặc góc nhìn thực nghiệm giúp 1 bài viết về chủ đề này trở thành nguồn trích dẫn tốt nhất.`;

      const res = await callGeminiWithKeyPool({
        model: process.env.SEO_GEMINI_MODEL || "gemini-3.5-flash-lite",
        prompt,
        temperature: 0.2,
        maxOutputTokens: 550,
      });

      const txt = String(res?.text || "");
      const lower = txt.toLowerCase();
      const brandMentioned = /\bgrammarpro\b/i.test(txt);
      const domainCited = /grammarpro\.io\.vn/i.test(txt);
      const urlMatch = txt.match(/https?:\/\/grammarpro\.io\.vn[^\s)\]"']*/i);
      const citedUrl = urlMatch ? urlMatch[0] : domainCited ? `${SITE_URL}${item.targetPath || ""}` : null;

      const competitorsCited = COMPETITOR_DOMAINS.filter((dom) => lower.includes(dom));
      const angleMatch = txt.match(/GOC_THIEU:\s*(.+)/i);
      const missingAngleVi = angleMatch ? angleMatch[1].trim().slice(0, 220) : "";

      if (brandMentioned) brandHits += 1;
      if (domainCited) domainHits += 1;

      results.push({
        probe_batch_id: probeBatchId,
        query_id: item.id,
        query_text: item.query,
        vertical: item.vertical,
        target_path: item.targetPath,
        engine: "gemini_grounding",
        brand_mentioned: brandMentioned,
        domain_cited: domainCited,
        cited_url: citedUrl,
        competitors_cited: competitorsCited,
        missing_angle_vi: missingAngleVi,
        bing_indexnow_ok: bingIndexNowOk,
        probed_at: new Date().toISOString(),
      });

      // Gentle 2.5s pacing between probes to stay well inside free-tier rate limits
      await new Promise((r) => setTimeout(r, 2500));
    } catch (e) {
      onLog(`GEO Probe warning (${item.id}): ${e.message}`, "WARN");
    }
  }

  if (supabaseUrl && serviceKey && results.length > 0) {
    try {
      await fetch(`${supabaseUrl}/rest/v1/seo_geo_citation_probes`, {
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(results),
      });
    } catch (e) {
      onLog(`GEO Probe Supabase write warning: ${e.message}`, "WARN");
    }
  }

  const sovPct = results.length > 0 ? Math.round((domainHits / results.length) * 100) : 0;
  onLog(
    `GEO Citation SOV Radar: ${results.length} truy vấn · Brand=${brandHits} · Cited=${domainHits} (${sovPct}%) · Bing/IndexNow=${bingIndexNowOk ? "OK" : "WARN"}`
  );

  return {
    ok: true,
    probeBatchId,
    probedCount: results.length,
    brandHits,
    domainHits,
    sovPct,
    bingIndexNowOk,
    results,
  };
}
