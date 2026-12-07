#!/usr/bin/env node
/**
 * Initialize Turso Telemetry Schema & Migrate Existing Traffic Data from Supabase -> Turso (5GB Free)
 * Safe & Idempotent: uses INSERT OR REPLACE for web_visitors and INSERT OR IGNORE (preserving id) for web_traffic_events.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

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

async function fetchAllFromSupabase(supabaseUrl, serviceKey, table, orderBy) {
  const all = [];
  let offset = 0;
  const limit = 1000;
  while (true) {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/${table}?select=*&order=${orderBy}&offset=${offset}&limit=${limit}`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    if (!res.ok) {
      throw new Error(`Supabase fetch ${table} failed (${res.status}): ${await res.text()}`);
    }
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) break;
    all.push(...rows);
    if (rows.length < limit) break;
    offset += limit;
  }
  return all;
}

async function main() {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const tursoToken = process.env.TURSO_AUTH_TOKEN;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bhlhmhvzqcwqenlhioxr.supabase.co";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!tursoUrl || !tursoToken) {
    throw new Error("TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set in .env.local");
  }
  if (!serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY must be set in .env.local");
  }

  const turso = createClient({ url: tursoUrl.trim(), authToken: tursoToken.trim() });

  // 1. Initialize schema from SQL file
  const ddlSql = fs.readFileSync(
    path.join(process.cwd(), "database", "turso", "001_telemetry_tables.sql"),
    "utf8"
  );
  const statements = ddlSql
    .replace(/--.*$/gm, "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  await turso.batch(statements, "write");
  console.log(`[1/4] Turso schema initialized (${statements.length} DDL statements).`);

  // 2. Fetch existing data from Supabase
  const visitors = await fetchAllFromSupabase(supabaseUrl, serviceKey, "web_visitors", "first_seen_at.asc");
  const events = await fetchAllFromSupabase(supabaseUrl, serviceKey, "web_traffic_events", "id.asc");
  console.log(`[2/4] Fetched from Supabase -> web_visitors: ${visitors.length}, web_traffic_events: ${events.length}`);

  // 3. Migrate web_visitors in chunks
  const chunkSize = 100;
  for (let i = 0; i < visitors.length; i += chunkSize) {
    const chunk = visitors.slice(i, i + chunkSize);
    await turso.batch(
      chunk.map((v) => ({
        sql: `INSERT OR REPLACE INTO web_visitors (
                visitor_id, user_id, first_seen_at, last_seen_at, visit_count, total_pageviews, total_events, total_duration_ms,
                is_returning, first_referrer, last_referrer, first_landing_path, last_path,
                first_utm_source, first_utm_medium, first_utm_campaign,
                device_type, browser, os, screen_resolution, language, country, city, ip_hash, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          v.visitor_id,
          v.user_id || null,
          v.first_seen_at,
          v.last_seen_at,
          Number(v.visit_count || 1),
          Number(v.total_pageviews || 0),
          Number(v.total_events || 0),
          Number(v.total_duration_ms || 0),
          v.is_returning ? 1 : 0,
          v.first_referrer || null,
          v.last_referrer || null,
          v.first_landing_path || "/",
          v.last_path || "/",
          v.first_utm_source || null,
          v.first_utm_medium || null,
          v.first_utm_campaign || null,
          v.device_type || "desktop",
          v.browser || null,
          v.os || null,
          v.screen_resolution || null,
          v.language || null,
          v.country || null,
          v.city || null,
          v.ip_hash || null,
          v.updated_at || v.last_seen_at,
        ],
      })),
      "write"
    );
  }
  console.log(`[3/4] Migrated ${visitors.length} web_visitors to Turso.`);

  // 4. Migrate web_traffic_events in chunks
  for (let i = 0; i < events.length; i += chunkSize) {
    const chunk = events.slice(i, i + chunkSize);
    await turso.batch(
      chunk.map((e) => ({
        sql: `INSERT OR IGNORE INTO web_traffic_events (
                id, visitor_id, user_id, session_id, event_type, event_name, path, referrer,
                utm_source, utm_medium, utm_campaign, device_type, browser, os, country, city,
                duration_ms, metadata, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          Number(e.id),
          e.visitor_id,
          e.user_id || null,
          e.session_id,
          e.event_type,
          e.event_name,
          e.path,
          e.referrer || null,
          e.utm_source || null,
          e.utm_medium || null,
          e.utm_campaign || null,
          e.device_type || "desktop",
          e.browser || null,
          e.os || null,
          e.country || null,
          e.city || null,
          Number(e.duration_ms || 0),
          typeof e.metadata === "string" ? e.metadata : JSON.stringify(e.metadata || {}),
          e.created_at,
        ],
      })),
      "write"
    );
  }

  // Verify exact counts on Turso
  const vCountRes = await turso.execute("SELECT COUNT(*) AS cnt FROM web_visitors");
  const eCountRes = await turso.execute("SELECT COUNT(*) AS cnt FROM web_traffic_events");
  console.log(
    `[4/4] Turso Verification -> web_visitors: ${vCountRes.rows[0].cnt} | web_traffic_events: ${eCountRes.rows[0].cnt}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
