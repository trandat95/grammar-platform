-- Phase DS-2 (Enhanced): Behavioral Telemetry, Response Time (RT), Answer-Switch Direction & Stamina Decay
-- Safe, idempotent migration (non-destructive to existing Supabase tables)

CREATE TABLE IF NOT EXISTS public.ds_user_item_telemetry (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  source_mode TEXT NOT NULL DEFAULT 'toeic_exam',
  question_id TEXT NOT NULL,
  part SMALLINT,
  question_index SMALLINT,
  first_selected_option TEXT,
  selected_option TEXT,
  is_correct BOOLEAN NOT NULL,
  actual_time_ms INTEGER NOT NULL DEFAULT 0 CHECK (actual_time_ms >= 0 AND actual_time_ms <= 3600000),
  answer_change_count SMALLINT NOT NULL DEFAULT 0 CHECK (answer_change_count >= 0 AND answer_change_count <= 50),
  is_rapid_guess BOOLEAN NOT NULL DEFAULT FALSE,
  session_elapsed_sec INTEGER NOT NULL DEFAULT 0 CHECK (session_elapsed_sec >= 0),
  session_accuracy_pct SMALLINT CHECK (session_accuracy_pct >= 0 AND session_accuracy_pct <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_ds_telemetry_session_question UNIQUE (session_id, question_id)
);

-- Fast indexes for DS-3 Empirical IRT 3PL & NRM calibration batch jobs
CREATE INDEX IF NOT EXISTS idx_ds_telemetry_question_valid
  ON public.ds_user_item_telemetry (question_id, is_rapid_guess, is_correct);

CREATE INDEX IF NOT EXISTS idx_ds_telemetry_user_recent
  ON public.ds_user_item_telemetry (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ds_telemetry_session
  ON public.ds_user_item_telemetry (session_id);

-- RLS Policies: Users can insert & read only their own telemetry; Service Role has full access for DS-3 batch jobs
ALTER TABLE public.ds_user_item_telemetry ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'ds_user_item_telemetry' AND policyname = 'Users can insert own ds_user_item_telemetry'
  ) THEN
    CREATE POLICY "Users can insert own ds_user_item_telemetry"
      ON public.ds_user_item_telemetry FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'ds_user_item_telemetry' AND policyname = 'Users can read own ds_user_item_telemetry'
  ) THEN
    CREATE POLICY "Users can read own ds_user_item_telemetry"
      ON public.ds_user_item_telemetry FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END $$;
