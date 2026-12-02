-- Migration 021: Admin Web Traffic, Returning Visitors & User Activity Trail Analytics
-- Privacy-first (no raw IP storage), Zero-Trust RLS (Admin read-only, Server-only write via Service Role)

CREATE TABLE IF NOT EXISTS public.web_visitors (
  visitor_id text PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  visit_count integer NOT NULL DEFAULT 1,
  total_pageviews integer NOT NULL DEFAULT 0,
  total_events integer NOT NULL DEFAULT 0,
  total_duration_ms bigint NOT NULL DEFAULT 0,
  is_returning boolean NOT NULL DEFAULT false,
  first_referrer text,
  last_referrer text,
  first_landing_path text,
  last_path text,
  first_utm_source text,
  first_utm_medium text,
  first_utm_campaign text,
  device_type text NOT NULL DEFAULT 'desktop',
  browser text,
  os text,
  screen_resolution text,
  language text,
  country text,
  city text,
  ip_hash text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.web_traffic_events (
  id bigserial PRIMARY KEY,
  visitor_id text NOT NULL REFERENCES public.web_visitors(visitor_id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('page_view', 'action', 'session_end', 'auth')),
  event_name text NOT NULL,
  path text NOT NULL,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  device_type text NOT NULL DEFAULT 'desktop',
  browser text,
  os text,
  country text,
  city text,
  duration_ms integer NOT NULL DEFAULT 0,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast Admin Analytics & User Footprint Timeline queries
CREATE INDEX IF NOT EXISTS idx_web_visitors_last_seen ON public.web_visitors (last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_web_visitors_user_id ON public.web_visitors (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_web_visitors_returning ON public.web_visitors (is_returning, last_seen_at DESC);

CREATE INDEX IF NOT EXISTS idx_web_traffic_events_created_at ON public.web_traffic_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_web_traffic_events_visitor_time ON public.web_traffic_events (visitor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_web_traffic_events_user_time ON public.web_traffic_events (user_id, created_at DESC) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_web_traffic_events_session ON public.web_traffic_events (session_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_web_traffic_events_type_time ON public.web_traffic_events (event_type, created_at DESC);

-- Enable Row-Level Security (Zero-Trust: only Admins can read; writes happen exclusively via Server Service Role)
ALTER TABLE public.web_visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.web_traffic_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "web_visitors_admin_select" ON public.web_visitors;
CREATE POLICY "web_visitors_admin_select"
  ON public.web_visitors FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "web_traffic_events_admin_select" ON public.web_traffic_events;
CREATE POLICY "web_traffic_events_admin_select"
  ON public.web_traffic_events FOR SELECT
  USING (public.is_admin());

-- Helper retention cleanup function (can be invoked by admin/cron to keep Free-Tier DB lean)
CREATE OR REPLACE FUNCTION public.prune_old_web_traffic_events(retain_days integer DEFAULT 90)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count integer;
BEGIN
  IF retain_days < 7 THEN
    RAISE EXCEPTION 'retain_days must be at least 7';
  END IF;
  DELETE FROM public.web_traffic_events
  WHERE created_at < now() - make_interval(days => retain_days);
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;
