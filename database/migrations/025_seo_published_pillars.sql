-- =============================================================================
-- Migration 025: Phase 3 — Live AI Pillar Articles Table (ISR-backed)
-- Allows Master SEO Agent 24/7 to publish approved 12-Gate Pillar articles
-- directly to /bai-viet/[slug] & /sitemap.xml without manual git redeploys.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.seo_published_pillars (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Chuyên sâu Ngữ pháp & TOEIC',
  target_keyword TEXT NOT NULL,
  read_minutes INTEGER NOT NULL DEFAULT 6,
  answer_first TEXT NOT NULL DEFAULT '',
  sections_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  faqs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_links_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  author_name TEXT NOT NULL DEFAULT 'Đội ngũ Học thuật GrammarPro',
  quality_score INTEGER NOT NULL DEFAULT 85,
  content_sha256 TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'unpublished', 'archived')),
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seo_published_pillars_status_pub
  ON public.seo_published_pillars (status, published_at DESC);

ALTER TABLE public.seo_published_pillars ENABLE ROW LEVEL SECURITY;

-- Public read-only for published articles (ISR / crawlers); writes via service_role only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'seo_published_pillars' AND policyname = 'Public read published pillars'
  ) THEN
    CREATE POLICY "Public read published pillars"
      ON public.seo_published_pillars
      FOR SELECT
      USING (status = 'published');
  END IF;
END $$;
