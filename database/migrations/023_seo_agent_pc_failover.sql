-- Migration 023: PC Primary + Cloud Standby Failover Columns for Master SEO Agent 24/7
ALTER TABLE public.seo_agent_config
  ADD COLUMN IF NOT EXISTS pc_heartbeat_at timestamptz,
  ADD COLUMN IF NOT EXISTS pc_tunnel_url text,
  ADD COLUMN IF NOT EXISTS active_runner text NOT NULL DEFAULT 'CLOUD_STANDBY'
    CHECK (active_runner IN ('PC_PRIMARY', 'CLOUD_STANDBY'));
