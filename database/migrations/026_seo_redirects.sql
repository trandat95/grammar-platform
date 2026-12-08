-- =============================================================================
-- Migration 026: Dynamic 301 Redirects Table for Phase 4 404 Hygiene Watchdog
-- Allows 1-click 301 Redirect creation from /admin/seo-agent without redeploying.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.seo_redirects (
  source_path TEXT PRIMARY KEY,
  target_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302, 308)),
  reason TEXT DEFAULT '404 Hygiene Auto-Fix',
  hits_saved INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.seo_redirects ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'seo_redirects' AND policyname = 'Public read active redirects'
  ) THEN
    CREATE POLICY "Public read active redirects"
      ON public.seo_redirects
      FOR SELECT
      USING (active = TRUE);
  END IF;
END $$;
