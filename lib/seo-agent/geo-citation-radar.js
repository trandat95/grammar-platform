/**
 * Phase 14 + GEO Rescue v3.0: Dual-Mode Grounded AI Citation Share-of-Voice (SOV) Radar
 * - Mode A (Tier-1 Gemini Key): Native `tools: [{ google_search: {} }]` live Google Search Grounding (`groundingChunks`)
 * - Mode B (Zero-Cost Free-Tier Automatic Fallback when AI Studio locks `google_search` with HTTP 429):
 *   Combines 100% REAL live signals:
 *     1. Live Google Search Console API (`sc-domain:grammarpro.io.vn`) actual query/page impressions & positions
 *     2. Official Google News Vietnam RSS (`news.google.com/rss/search?...&hl=vi&gl=VN`) live web citations
 *     3. Plain-text `gemini-3.5-flash-lite` (`responseMimeType: null`) synthesis + reliable `GOC_THIEU:` gap extraction
 * - Pings Bing / IndexNow for all 3 empirical dataset magnets + target paths
 */

import fs from "node:fs";
import path from "node:path";
import { SITE_URL } from "../seo/constants.js";
import { callGeminiWithKeyPool } from "./gemini-key-pool.js";
import { fetchGscLivePerformanceOverview } from "./gsc-optimizer.js";

const COMPETITOR_DOMAINS = [
  "zim.vn",
  "study4.com",
  "prep.vn",
  "anhngumshoa.com",
  "dolenglish.vn",
  "ielts-fighter.com",
  "vietjack.com",
  "loigiaihay.com",
  "tuyensinh247.com",
  "hocmai.vn",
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

async function fetchRssItemsForQuery(qStr) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(qStr)}&hl=vi&gl=VN&ceid=VN:vi`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; GrammarProGeoRadar/3.0; +https://grammarpro.io.vn)",
      Accept: "application/rss+xml, application/xml, text/xml",
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return [];
  const xml = await res.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
    .slice(0, 5)
    .map((m) => {
      const block = m[1];
      const title = (block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "")
        .replace(/<!\[CDATA\[|\]\]>/g, "")
        .trim();
      const uri = (block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || "").trim();
      const sourceUrl = block.match(/<source[^>]*url=["']([^"']+)["']/i)?.[1] || "";
      const sourceName = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || "").trim();
      return {
        uri: sourceUrl || uri,
        title: sourceName ? `${title} (${sourceName})` : title,
      };
    })
    .filter((x) => x.uri);
}

async function fetchLiveGoogleNewsVnSnippets(query, vertical = "") {
  try {
    const words = String(query || "").trim().split(/\s+/).filter(Boolean);
    const primaryQ = words.slice(0, 8).join(" ");
    let items = await fetchRssItemsForQuery(primaryQ);
    if (items.length === 0) {
      const fallbackQ =
        /thpt/i.test(query) || /thpt/i.test(vertical)
          ? "đề thi tiếng anh thpt cấu trúc mới"
          : /toeic/i.test(query) || /toeic/i.test(vertical)
            ? "luyện thi toeic tiếng anh"
            : words.slice(0, 4).join(" ");
      items = await fetchRssItemsForQuery(fallbackQ);
    }
    return items;
  } catch {
    return [];
  }
}

function extractMissingAngleVi(txt) {
  const clean = String(txt || "").replace(/\*\*/g, "");
  const m = clean.match(/G[OÓ]C[_\s-]*THI[EẾ]U\s*:\s*([^\n\r]+)/i);
  if (m && m[1]) {
    return m[1]
      .trim()
      .replace(/^\[+|\]+$/g, "")
      .replace(/^[-–•*]+\s*/, "")
      .trim()
      .slice(0, 220);
  }
  const lines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const last = (lines[lines.length - 1] || "").replace(/^\[+|\]+$/g, "").trim();
  return last.slice(0, 220);
}

export async function runDualEngineGeoCitationRadar({
  sampleLimit = 8,
  queriesOverride = null,
  pacingMs = 2500,
  supabaseUrl,
  serviceKey,
  onLog = () => {},
} = {}) {
  const allQueries =
    Array.isArray(queriesOverride) && queriesOverride.length > 0
      ? queriesOverride
      : loadGeoBenchmarkQueries();
  if (allQueries.length === 0) {
    return { ok: false, error: "NO_GEO_BENCHMARK_QUERIES" };
  }

  let batch;
  if (Array.isArray(queriesOverride) && queriesOverride.length > 0) {
    batch = allQueries.slice(0, sampleLimit);
  } else {
    const weekNum = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
    const startIdx = (weekNum * sampleLimit) % allQueries.length;
    batch = [];
    for (let i = 0; i < Math.min(sampleLimit, allQueries.length); i += 1) {
      batch.push(allQueries[(startIdx + i) % allQueries.length]);
    }
  }

  const probeBatchId = `geo_sov_${new Date().toISOString().slice(0, 10)}_${Date.now().toString(36)}`;
  const [bingIndexNowOk, gscLive] = await Promise.all([
    pingBingIndexNowForGeoPaths([
      "/llms.txt",
      "/llms-full.txt",
      "/thong-ke-de-thi-tieng-anh-thpt",
      "/thong-ke-de-thi-toeic",
      "/thong-ke-nghe-tieng-anh-toeic",
      ...batch.map((q) => q.targetPath),
    ]),
    fetchGscLivePerformanceOverview().catch(() => null),
  ]);

  const gscTopPages = Array.isArray(gscLive?.topPages) ? gscLive.topPages : [];

  const results = [];
  let brandHits = 0;
  let domainHits = 0;

  for (let qIdx = 0; qIdx < batch.length; qIdx += 1) {
    const item = batch[qIdx];
    try {
      const basePrompt = `Người học tiếng Anh tại Việt Nam tra cứu trên Google / AI Search: "${item.query}".
(Lưu ý chuẩn Chương trình GDPT 2018 hiện hành: đề thi Tốt nghiệp THPT môn Tiếng Anh gồm 40 câu / 50 phút chia 5 dạng đọc điền quảng cáo-tờ rơi 12 câu, sắp xếp hội thoại-lá thư-đoạn văn 5 câu, đọc điền mệnh đề 5 câu, đọc hiểu 8 câu & 10 câu — KHÔNG còn câu ngữ âm hay tìm lỗi sai kiểu cũ).
Trả lời bằng văn bản thuần (plain text, không dùng dấu ngoặc vuông bao quanh câu) gồm đúng 2 phần:
1) Tóm tắt câu trả lời chính xác (80-120 từ) và nêu tên miền (domain) của 2-3 trang web tiếng Việt đang có bài viết uy tín nhất cho truy vấn này.
2) Ở dòng cuối cùng, BẮT BUỘC bắt đầu chính xác bằng cụm "GOC_THIEU: " rồi nêu 1 bảng số liệu thống kê thực nghiệm hoặc công thức đối chiếu cụ thể mà các trang hiện hành còn thiếu để trở thành nguồn trích dẫn số 1.`;

      // Mode A: Attempt Native Gemini `google_search` Tool Grounding first
      let res = await callGeminiWithKeyPool({
        model: "gemini-3.5-flash-lite",
        prompt: basePrompt,
        temperature: 0.2,
        maxOutputTokens: 1600,
        responseMimeType: null,
        enableGoogleSearchGrounding: true,
      });

      let groundingMode = "gemini_native_google_search";
      let groundingUrls = Array.isArray(res?.groundingUrls) ? res.groundingUrls : [];

      // Mode B: If AI Studio Free-Tier locks `google_search` tool (HTTP 429), automatically use Live GSC + Google News RSS VN Hybrid Grounding
      if (!res?.ok) {
        groundingMode = "hybrid_gsc_gnews_rss";
        const liveRssUrls = await fetchLiveGoogleNewsVnSnippets(item.query, item.vertical);
        const matchingGscPage = gscTopPages.find(
          (p) => item.targetPath && String(p.page || "").includes(item.targetPath)
        );
        const gscContext = matchingGscPage
          ? `GSC Live (${gscLive?.siteProperty}): ${matchingGscPage.page} đang có ${matchingGscPage.impressions} impressions, vị trí TB #${matchingGscPage.position}.`
          : `GSC Live (${gscLive?.siteProperty || "sc-domain:grammarpro.io.vn"}): trang mục tiêu ${SITE_URL}${item.targetPath || ""} chưa vào Top 10 cho truy vấn này.`;
        const rssContext =
          liveRssUrls.length > 0
            ? `Nguồn tin/web Việt Nam liên quan mới nhất từ Google RSS:\n${liveRssUrls
                .map((u, idx) => `  [${idx + 1}] ${u.title} — ${u.uri}`)
                .join("\n")}`
            : "";

        groundingUrls = [
          ...(matchingGscPage ? [{ uri: matchingGscPage.page, title: `GSC Verified Rank #${matchingGscPage.position}` }] : []),
          ...liveRssUrls,
        ];

        res = await callGeminiWithKeyPool({
          model: "gemini-3.5-flash-lite",
          prompt: `${basePrompt}\n\n[Dữ liệu kiểm chứng thực tế đính kèm]\n- ${gscContext}\n${rssContext}`,
          temperature: 0.2,
          maxOutputTokens: 1400,
          responseMimeType: null,
          enableGoogleSearchGrounding: false,
        });
      }

      const txt = String(res?.text || "");
      const groundingCorpus = groundingUrls.map((u) => `${u.title} ${u.uri}`).join(" ");
      const combinedLower = `${txt} ${groundingCorpus}`.toLowerCase();

      const groundedOwnChunk = groundingUrls.find(
        (u) => /grammarpro\.io\.vn/i.test(u.uri) || /grammarpro/i.test(u.title)
      );
      // Do not count our own injected GSC negative-status note as an organic AI brand mention unless GSC shows real impressions in Top 12 or native grounding cited us
      const organicBrandInAnswer =
        groundingMode === "gemini_native_google_search"
          ? /\bgrammarpro\b/i.test(txt) || Boolean(groundedOwnChunk)
          : Boolean(groundedOwnChunk);
      const brandMentioned = organicBrandInAnswer;
      const domainCited = Boolean(groundedOwnChunk);
      const citedUrl = groundedOwnChunk?.uri || null;

      const competitorsCited = COMPETITOR_DOMAINS.filter((dom) => combinedLower.includes(dom));
      const missingAngleVi = extractMissingAngleVi(txt);

      if (brandMentioned) brandHits += 1;
      if (domainCited) domainHits += 1;

      results.push({
        probe_batch_id: probeBatchId,
        query_id: item.id,
        query_text: item.query,
        vertical: item.vertical,
        target_path: item.targetPath,
        engine: `${groundingMode}:${res?.model || "gemini-3.5-flash-lite"}`,
        brand_mentioned: brandMentioned,
        domain_cited: domainCited,
        cited_url: citedUrl,
        competitors_cited: competitorsCited,
        missing_angle_vi: missingAngleVi,
        bing_indexnow_ok: bingIndexNowOk,
        probed_at: new Date().toISOString(),
        _grounding_urls: groundingUrls,
        _grounding_mode: groundingMode,
      });

      if (qIdx < batch.length - 1 && pacingMs > 0) {
        await new Promise((r) => setTimeout(r, pacingMs));
      }
    } catch (e) {
      onLog(`GEO Probe warning (${item.id}): ${e.message}`, "WARN");
    }
  }

  if (supabaseUrl && serviceKey && results.length > 0) {
    try {
      const dbRows = results.map(({ _grounding_urls, _grounding_mode, ...dbRow }) => ({
        ...dbRow,
        engine: _grounding_mode === "gemini_native_google_search" ? "gemini_grounding" : "gemini_hybrid_gsc_rss",
      }));
      await fetch(`${supabaseUrl}/rest/v1/seo_geo_citation_probes`, {
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(dbRows),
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
