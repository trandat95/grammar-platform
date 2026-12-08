-- Migration 026: Reduce Active Trial cap from 200 minutes to 100 minutes
ALTER TABLE public.user_growth_preferences
  ALTER COLUMN active_trial_minutes_cap SET DEFAULT 100;

UPDATE public.user_growth_preferences
  SET active_trial_minutes_cap = 100
  WHERE active_trial_minutes_cap > 100;
