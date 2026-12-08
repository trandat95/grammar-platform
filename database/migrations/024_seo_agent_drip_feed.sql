-- =============================================================================
-- Migration 024: Dynamic Gold Vocab Drip-Feed Limit for Master SEO Agent 24/7
-- Allows /sitemap.xml to smoothly expand Gold Vocab URLs (+15..20/week)
-- without manual env var edits or redeploys, while preserving honest lastmod.
-- =============================================================================

ALTER TABLE public.seo_agent_config
  ADD COLUMN IF NOT EXISTS vocab_sitemap_limit INTEGER NOT NULL DEFAULT 200;

COMMENT ON COLUMN public.seo_agent_config.vocab_sitemap_limit
  IS 'Current number of Tier-1 Gold vocabulary pages exposed in /sitemap.xml (drip-fed +15..20/week).';
