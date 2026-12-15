-- Migration 028: Telemetry columns on seo_agent_config for PC Gemini Pool size & Weekly Jitter Schedule
ALTER TABLE public.seo_agent_config
  ADD COLUMN IF NOT EXISTS pc_gemini_pool_size integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pc_schedule_summary text;
