-- Phase 12 (M12.5): THPT Drip-Feed Valve & Auto-Unlock Schedule (2026-12-17 = 15 days post GSC Dec 2 launch)
ALTER TABLE public.seo_agent_config
  ADD COLUMN IF NOT EXISTS thpt_sitemap_limit integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS thpt_drills_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS thpt_provinces_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS max_thpt_releases_per_week integer NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS thpt_auto_unlock_date date NOT NULL DEFAULT '2026-12-17';
