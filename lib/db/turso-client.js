import { createClient } from "@libsql/client";

let _tursoClient = null;
let _schemaReady = false;

export function isTursoConfigured() {
  return Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
}

export function getTursoClient() {
  if (!isTursoConfigured()) return null;
  if (!_tursoClient) {
    _tursoClient = createClient({
      url: process.env.TURSO_DATABASE_URL.trim(),
      authToken: process.env.TURSO_AUTH_TOKEN.trim(),
    });
  }
  return _tursoClient;
}

const TELEMETRY_DDL_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS web_visitors (
    visitor_id TEXT PRIMARY KEY,
    user_id TEXT,
    first_seen_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    visit_count INTEGER NOT NULL DEFAULT 1,
    total_pageviews INTEGER NOT NULL DEFAULT 0,
    total_events INTEGER NOT NULL DEFAULT 0,
    total_duration_ms INTEGER NOT NULL DEFAULT 0,
    is_returning INTEGER NOT NULL DEFAULT 0,
    first_referrer TEXT,
    last_referrer TEXT,
    first_landing_path TEXT,
    last_path TEXT,
    first_utm_source TEXT,
    first_utm_medium TEXT,
    first_utm_campaign TEXT,
    device_type TEXT NOT NULL DEFAULT 'desktop',
    browser TEXT,
    os TEXT,
    screen_resolution TEXT,
    language TEXT,
    country TEXT,
    city TEXT,
    ip_hash TEXT,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS web_traffic_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id TEXT NOT NULL,
    user_id TEXT,
    session_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    event_name TEXT NOT NULL,
    path TEXT NOT NULL,
    referrer TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    device_type TEXT NOT NULL DEFAULT 'desktop',
    browser TEXT,
    os TEXT,
    country TEXT,
    city TEXT,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    metadata TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_turso_visitors_last_seen ON web_visitors (last_seen_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_turso_visitors_user_id ON web_visitors (user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_turso_events_created_at ON web_traffic_events (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_turso_events_visitor_time ON web_traffic_events (visitor_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_turso_events_session ON web_traffic_events (session_id, created_at ASC)`,
];

export async function ensureTursoTelemetrySchema() {
  const client = getTursoClient();
  if (!client) return false;
  if (_schemaReady) return true;
  await client.batch(TELEMETRY_DDL_STATEMENTS, "write");
  _schemaReady = true;
  return true;
}

export function normalizeTursoVisitorRow(row) {
  if (!row) return null;
  return {
    visitor_id: row.visitor_id,
    user_id: row.user_id || null,
    first_seen_at: row.first_seen_at,
    last_seen_at: row.last_seen_at,
    visit_count: Number(row.visit_count || 1),
    total_pageviews: Number(row.total_pageviews || 0),
    total_events: Number(row.total_events || 0),
    total_duration_ms: Number(row.total_duration_ms || 0),
    is_returning: Boolean(Number(row.is_returning || 0)),
    first_referrer: row.first_referrer || null,
    last_referrer: row.last_referrer || null,
    first_landing_path: row.first_landing_path || "/",
    last_path: row.last_path || "/",
    first_utm_source: row.first_utm_source || null,
    first_utm_medium: row.first_utm_medium || null,
    first_utm_campaign: row.first_utm_campaign || null,
    device_type: row.device_type || "desktop",
    browser: row.browser || null,
    os: row.os || null,
    screen_resolution: row.screen_resolution || null,
    language: row.language || null,
    country: row.country || null,
    city: row.city || null,
    ip_hash: row.ip_hash || null,
    updated_at: row.updated_at,
  };
}

export function normalizeTursoEventRow(row) {
  if (!row) return null;
  let parsedMeta = {};
  if (typeof row.metadata === "string") {
    try {
      parsedMeta = JSON.parse(row.metadata);
    } catch {
      parsedMeta = {};
    }
  } else if (row.metadata && typeof row.metadata === "object") {
    parsedMeta = row.metadata;
  }
  return {
    id: Number(row.id),
    visitor_id: row.visitor_id,
    user_id: row.user_id || null,
    session_id: row.session_id,
    event_type: row.event_type,
    event_name: row.event_name,
    path: row.path,
    referrer: row.referrer || null,
    utm_source: row.utm_source || null,
    utm_medium: row.utm_medium || null,
    utm_campaign: row.utm_campaign || null,
    device_type: row.device_type || "desktop",
    browser: row.browser || null,
    os: row.os || null,
    country: row.country || null,
    city: row.city || null,
    duration_ms: Number(row.duration_ms || 0),
    metadata: parsedMeta,
    created_at: row.created_at,
  };
}
