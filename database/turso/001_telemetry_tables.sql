-- Turso (libSQL / SQLite) Telemetry Schema v1
-- Offloads high-write web_visitors & web_traffic_events from Supabase Free (500MB) to Turso Free (5GB)

CREATE TABLE IF NOT EXISTS web_visitors (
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
);

CREATE TABLE IF NOT EXISTS web_traffic_events (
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
);

CREATE INDEX IF NOT EXISTS idx_turso_visitors_last_seen ON web_visitors (last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_turso_visitors_user_id ON web_visitors (user_id);
CREATE INDEX IF NOT EXISTS idx_turso_events_created_at ON web_traffic_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_turso_events_visitor_time ON web_traffic_events (visitor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_turso_events_session ON web_traffic_events (session_id, created_at ASC);
