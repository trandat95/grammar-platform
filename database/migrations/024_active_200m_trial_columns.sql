-- Milestone 5.7: 200-Minute Active Trial System (Daily Cap 60m + AI Coach Cap 15 + Server Anti-Spam Tick)
-- Extends public.user_growth_preferences cleanly with zero breaking changes.

ALTER TABLE public.user_growth_preferences
  ALTER COLUMN active_trial_minutes_cap SET DEFAULT 200;

UPDATE public.user_growth_preferences
  SET active_trial_minutes_cap = 200
  WHERE active_trial_minutes_cap = 180;

ALTER TABLE public.user_growth_preferences
  ADD COLUMN IF NOT EXISTS active_trial_daily_minutes_used integer NOT NULL DEFAULT 0 CHECK (active_trial_daily_minutes_used >= 0),
  ADD COLUMN IF NOT EXISTS active_trial_daily_date text,
  ADD COLUMN IF NOT EXISTS active_trial_daily_cap integer NOT NULL DEFAULT 60 CHECK (active_trial_daily_cap >= 0),
  ADD COLUMN IF NOT EXISTS active_trial_ai_calls_used integer NOT NULL DEFAULT 0 CHECK (active_trial_ai_calls_used >= 0),
  ADD COLUMN IF NOT EXISTS active_trial_ai_calls_cap integer NOT NULL DEFAULT 15 CHECK (active_trial_ai_calls_cap >= 0),
  ADD COLUMN IF NOT EXISTS last_active_tick_at timestamptz;
