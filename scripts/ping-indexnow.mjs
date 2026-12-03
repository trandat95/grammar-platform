#!/usr/bin/env node
/**
 * Milestone 6.4: IndexNow Bulk URL Submission Script
 * - Fetches live URLs from https://grammarpro.io.vn/sitemap.xml
 * - Pings https://api.indexnow.org/indexnow (powers Bing, Cốc Cốc Search & ChatGPT Search)
 * Usage: node scripts/ping-indexnow.mjs
 */

const HOST = "grammarpro.io.vn";
const KEY = "indexnow-grammarpro-2026";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;

async function main() {
  console.log(`Fetching sitemap: ${SITEMAP_URL}`);
  const res = await fetch(SITEMAP_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch sitemap: HTTP ${res.status}`);
  }
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  console.log(`Discovered ${urls.length} URLs in sitemap.`);

  if (urls.length === 0) return;

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls.slice(0, 10000),
  };

  const pushRes = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  console.log(`IndexNow response: HTTP ${pushRes.status} ${pushRes.statusText}`);
  if (!pushRes.ok && pushRes.status !== 202) {
    const errText = await pushRes.text();
    throw new Error(`IndexNow error: ${errText}`);
  }
  console.log("IndexNow submission ACCEPTED!");
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
