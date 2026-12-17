-- Phase 14 (M14.4–M14.6): White-Hat Autonomous GEO Tables & Burn-In Config
-- 100% RLS enabled, explicit indexes, daily-aggregated zero-PII AI bot telemetry.

-- 1. Add Burn-In & Pacing controls for Auto /phan-biet to seo_agent_config
ALTER TABLE public.seo_agent_config
  ADD COLUMN IF NOT EXISTS confusable_burnin_approved_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS max_confusables_per_week integer NOT NULL DEFAULT 1;

-- 2. Dynamic AI-Generated Confusable Pairs (/phan-biet/[slug])
CREATE TABLE IF NOT EXISTS public.seo_published_confusables (
  slug text PRIMARY KEY,
  title text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  category text NOT NULL DEFAULT 'Ngữ pháp & Từ vựng dễ nhầm',
  toeic_band text NOT NULL DEFAULT '500-750',
  related_grammar_slug text NOT NULL DEFAULT 'danh-tu',
  answer_first text NOT NULL,
  comparison_table jsonb NOT NULL DEFAULT '[]'::jsonb,
  vietnam_traps jsonb NOT NULL DEFAULT '[]'::jsonb,
  mini_quiz jsonb NOT NULL DEFAULT '[]'::jsonb,
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  quality_score integer NOT NULL DEFAULT 80,
  geo_readiness_score integer NOT NULL DEFAULT 80,
  status text NOT NULL DEFAULT 'pending_approval' CHECK (status IN ('pending_approval', 'published', 'archived')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_seo_published_confusables_status_pub
  ON public.seo_published_confusables (status, published_at DESC);

ALTER TABLE public.seo_published_confusables ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published confusables" ON public.seo_published_confusables;
CREATE POLICY "Public read published confusables"
  ON public.seo_published_confusables
  FOR SELECT
  USING (status = 'published');

DROP POLICY IF EXISTS "Admin manage published confusables" ON public.seo_published_confusables;
CREATE POLICY "Admin manage published confusables"
  ON public.seo_published_confusables
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. Weekly Dual-Engine AI Citation Share-of-Voice (SOV) Probes
CREATE TABLE IF NOT EXISTS public.seo_geo_citation_probes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  probe_batch_id text NOT NULL,
  query_id text NOT NULL,
  query_text text NOT NULL,
  vertical text NOT NULL DEFAULT 'general',
  target_path text,
  engine text NOT NULL DEFAULT 'gemini_grounding',
  brand_mentioned boolean NOT NULL DEFAULT false,
  domain_cited boolean NOT NULL DEFAULT false,
  cited_url text,
  competitors_cited jsonb NOT NULL DEFAULT '[]'::jsonb,
  missing_angle_vi text,
  bing_indexnow_ok boolean,
  probed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_seo_geo_citation_probes_probed_at
  ON public.seo_geo_citation_probes (probed_at DESC);

CREATE INDEX IF NOT EXISTS idx_seo_geo_citation_probes_query_id
  ON public.seo_geo_citation_probes (query_id, probed_at DESC);

ALTER TABLE public.seo_geo_citation_probes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin read geo citation probes" ON public.seo_geo_citation_probes;
CREATE POLICY "Admin read geo citation probes"
  ON public.seo_geo_citation_probes
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. Daily-Aggregated Zero-PII AI Bot Crawl Counter (max ~6 rows/day)
CREATE TABLE IF NOT EXISTS public.seo_ai_bot_hits (
  hit_date date NOT NULL DEFAULT CURRENT_DATE,
  bot_name text NOT NULL,
  endpoint text NOT NULL DEFAULT '/llms.txt',
  hit_count integer NOT NULL DEFAULT 1,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (hit_date, bot_name, endpoint)
);

CREATE INDEX IF NOT EXISTS idx_seo_ai_bot_hits_date
  ON public.seo_ai_bot_hits (hit_date DESC);

ALTER TABLE public.seo_ai_bot_hits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin read ai bot hits" ON public.seo_ai_bot_hits;
CREATE POLICY "Admin read ai bot hits"
  ON public.seo_ai_bot_hits
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
