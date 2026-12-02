-- Milestone 5.5: Ephemeral One-Time Progress Handoff Tokens for In-App Browsers
-- Enables seamless anonymous progress transfer from TikTok / Facebook / Zalo in-app browsers
-- to Chrome / Safari (where Google OAuth is supported).
-- Security:
--   1. Stores SHA-256 hash of token only (raw token never persisted).
--   2. Strictly non-PII payload, 1-hour TTL, deleted immediately upon single claim.
--   3. 100% RLS enabled with NO client policies (Server Service Role access only).

CREATE TABLE IF NOT EXISTS public.ephemeral_progress_handoffs (
  token_hash text PRIMARY KEY,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  source_app text NOT NULL DEFAULT 'other' CHECK (
    source_app IN ('tiktok', 'facebook', 'instagram', 'zalo', 'line', 'other')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_ephemeral_handoffs_expires_at
  ON public.ephemeral_progress_handoffs (expires_at);

ALTER TABLE public.ephemeral_progress_handoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ephemeral_progress_handoffs FORCE ROW LEVEL SECURITY;

-- Zero policies for anon/authenticated: completely inaccessible from client browsers.
REVOKE ALL ON TABLE public.ephemeral_progress_handoffs FROM anon, authenticated;
