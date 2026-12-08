-- Migration 022: Master SEO Agent 24/7 Brain (v3.5)
-- 6 Admin-Only Tables (100% RLS via public.is_admin()):
--   1. seo_agent_config
--   2. seo_url_registry
--   3. seo_content_queue
--   4. seo_competitor_snapshots
--   5. seo_agent_runs
--   6. seo_lessons_learned

CREATE TABLE IF NOT EXISTS public.seo_agent_config (
  id text PRIMARY KEY DEFAULT 'default',
  mode text NOT NULL DEFAULT 'APPROVAL' CHECK (mode IN ('APPROVAL', 'FULL_AUTO', 'PAUSED')),
  domain_stage integer NOT NULL DEFAULT 1 CHECK (domain_stage BETWEEN 1 AND 4),
  max_pillars_per_week integer NOT NULL DEFAULT 2 CHECK (max_pillars_per_week BETWEEN 0 AND 7),
  max_vocab_releases_per_week integer NOT NULL DEFAULT 20 CHECK (max_vocab_releases_per_week BETWEEN 0 AND 150),
  max_updates_per_week integer NOT NULL DEFAULT 5 CHECK (max_updates_per_week BETWEEN 0 AND 30),
  min_word_count integer NOT NULL DEFAULT 700,
  min_quality_score integer NOT NULL DEFAULT 75,
  max_similarity_ratio numeric(4,2) NOT NULL DEFAULT 0.35,
  max_llm_calls_per_week integer NOT NULL DEFAULT 5,
  competitors jsonb NOT NULL DEFAULT '["toituhoctiengtrung.com"]'::jsonb,
  circuit_breaker_reason text,
  circuit_breaker_at timestamptz,
  approved_burnin_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.seo_agent_config (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.seo_url_registry (
  path text PRIMARY KEY,
  cluster text NOT NULL DEFAULT 'general',
  tier text NOT NULL DEFAULT 'gold' CHECK (tier IN ('gold', 'silver', 'hold')),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('queued', 'draft', 'published', 'noindex', 'pruned')),
  title text,
  target_keyword text,
  content_sha256 text,
  honest_lastmod date NOT NULL DEFAULT CURRENT_DATE,
  word_count integer NOT NULL DEFAULT 0,
  quality_score integer NOT NULL DEFAULT 0,
  internal_links_count integer NOT NULL DEFAULT 0,
  inbound_links_count integer NOT NULL DEFAULT 0,
  organic_clicks_30d integer NOT NULL DEFAULT 0,
  bounce_rate numeric(5,2) DEFAULT 0,
  avg_dwell_sec integer DEFAULT 0,
  batch_id text,
  last_audited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seo_content_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id text NOT NULL,
  task_type text NOT NULL CHECK (task_type IN (
    'NEW_PILLAR',
    'ENRICH_VOCAB_BATCH',
    'NEW_COMPARE_PAGE',
    'REFRESH_OLD_PAGE',
    'EXAM_ANSWER_KEY',
    'OPTIMIZE_CTR_TITLE'
  )),
  target_path text NOT NULL,
  title text NOT NULL,
  target_keyword text NOT NULL,
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  quality_report_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  quality_score integer NOT NULL DEFAULT 0,
  all_gates_passed boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending_approval' CHECK (status IN (
    'pending_approval',
    'approved',
    'published',
    'rejected',
    'blocked_by_gate',
    'rolled_back'
  )),
  scheduled_for timestamptz,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seo_competitor_snapshots (
  id bigserial PRIMARY KEY,
  domain text NOT NULL,
  snapshot_date date NOT NULL DEFAULT CURRENT_DATE,
  total_sitemap_urls integer NOT NULL DEFAULT 0,
  cluster_breakdown_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  delta_urls_vs_last_week integer NOT NULL DEFAULT 0,
  new_clusters_detected jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (domain, snapshot_date)
);

CREATE TABLE IF NOT EXISTS public.seo_agent_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_type text NOT NULL CHECK (run_type IN ('daily_cycle', 'weekly_radar', 'quarterly_prune', 'manual', 'rollback')),
  mode_at_run text NOT NULL DEFAULT 'APPROVAL',
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'blocked', 'paused_circuit_breaker', 'error')),
  summary_vi text,
  actions_taken_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  gates_checked_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  circuit_breaker_triggered boolean NOT NULL DEFAULT false,
  duration_ms integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seo_lessons_learned (
  id bigserial PRIMARY KEY,
  experiment_key text NOT NULL,
  hypothesis text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('WIN', 'LOSS', 'NEUTRAL', 'RUNNING')),
  metric_delta_pct numeric(6,2) DEFAULT 0,
  lesson_vi text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_seo_url_registry_cluster_status ON public.seo_url_registry (cluster, status);
CREATE INDEX IF NOT EXISTS idx_seo_url_registry_batch ON public.seo_url_registry (batch_id) WHERE batch_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_seo_content_queue_status_created ON public.seo_content_queue (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_seo_competitor_snapshots_domain_date ON public.seo_competitor_snapshots (domain, snapshot_date DESC);
CREATE INDEX IF NOT EXISTS idx_seo_agent_runs_created ON public.seo_agent_runs (created_at DESC);

-- Enable 100% RLS (Zero-Trust Admin-Only Read/Write)
ALTER TABLE public.seo_agent_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_url_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_content_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_competitor_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_lessons_learned ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "seo_agent_config_admin" ON public.seo_agent_config;
CREATE POLICY "seo_agent_config_admin" ON public.seo_agent_config FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "seo_url_registry_admin" ON public.seo_url_registry;
CREATE POLICY "seo_url_registry_admin" ON public.seo_url_registry FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "seo_content_queue_admin" ON public.seo_content_queue;
CREATE POLICY "seo_content_queue_admin" ON public.seo_content_queue FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "seo_competitor_snapshots_admin" ON public.seo_competitor_snapshots;
CREATE POLICY "seo_competitor_snapshots_admin" ON public.seo_competitor_snapshots FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "seo_agent_runs_admin" ON public.seo_agent_runs;
CREATE POLICY "seo_agent_runs_admin" ON public.seo_agent_runs FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "seo_lessons_learned_admin" ON public.seo_lessons_learned;
CREATE POLICY "seo_lessons_learned_admin" ON public.seo_lessons_learned FOR ALL USING (public.is_admin());
