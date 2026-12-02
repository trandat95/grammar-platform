-- Milestone 5.6: First-Party SEO Attribution, Active-Minute Trial State & Weekly Digest Preferences
-- 100% RLS Zero-Trust (auth.uid() = user_id)

CREATE TABLE IF NOT EXISTS public.user_growth_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_touch_landing_path text,
  first_touch_source text DEFAULT 'direct',
  first_touch_at timestamptz NOT NULL DEFAULT now(),
  weekly_digest_enabled boolean NOT NULL DEFAULT false,
  digest_recipient_email text,
  active_trial_minutes_used integer NOT NULL DEFAULT 0 CHECK (active_trial_minutes_used >= 0),
  active_trial_minutes_cap integer NOT NULL DEFAULT 180 CHECK (active_trial_minutes_cap >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_growth_prefs_digest
  ON public.user_growth_preferences (weekly_digest_enabled)
  WHERE weekly_digest_enabled = true;

CREATE INDEX IF NOT EXISTS idx_user_growth_prefs_landing
  ON public.user_growth_preferences (first_touch_landing_path);

ALTER TABLE public.user_growth_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_growth_preferences FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own growth preferences" ON public.user_growth_preferences;
CREATE POLICY "Users can view own growth preferences"
  ON public.user_growth_preferences FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own growth preferences" ON public.user_growth_preferences;
CREATE POLICY "Users can insert own growth preferences"
  ON public.user_growth_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own growth preferences" ON public.user_growth_preferences;
CREATE POLICY "Users can update own growth preferences"
  ON public.user_growth_preferences FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
