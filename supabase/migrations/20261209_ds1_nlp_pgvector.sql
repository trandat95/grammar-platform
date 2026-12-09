-- Phase DS-1: NLP Linguistic Features, Dual-Space pgvector Embeddings & PMI Vocab Stats
-- Safe, idempotent migration (non-destructive to existing 75+ Supabase tables)

CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Syntactic Complexity & Dual-Space Embeddings per TOEIC Question
CREATE TABLE IF NOT EXISTS public.ds_question_nlp_features (
  question_id TEXT PRIMARY KEY,
  series TEXT NOT NULL,
  test_num SMALLINT NOT NULL DEFAULT 1,
  part SMALLINT NOT NULL DEFAULT 5,
  topic_id TEXT,
  word_count SMALLINT NOT NULL DEFAULT 0,
  dep_tree_depth SMALLINT NOT NULL DEFAULT 0,
  clause_density REAL NOT NULL DEFAULT 0,
  sv_distance SMALLINT NOT NULL DEFAULT 0,
  passive_ratio REAL NOT NULL DEFAULT 0,
  flesch_kincaid_grade REAL NOT NULL DEFAULT 0,
  complexity_score REAL NOT NULL DEFAULT 0,
  pos_signature TEXT,
  twin_question_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  semantic_neighbor_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  semantic_vec vector(384),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ds_q_nlp_series_part
  ON public.ds_question_nlp_features (series, part);

CREATE INDEX IF NOT EXISTS idx_ds_q_nlp_topic
  ON public.ds_question_nlp_features (topic_id);

-- HNSW index for fast cosine similarity lookups on 384-d semantic vectors
CREATE INDEX IF NOT EXISTS idx_ds_q_nlp_semantic_hnsw
  ON public.ds_question_nlp_features
  USING hnsw (semantic_vec vector_cosine_ops);

-- 2. TOEIC Statistical Collocation (PMI) & Corpus Frequency per FSRS Flashcard
CREATE TABLE IF NOT EXISTS public.ds_vocab_corpus_stats (
  flashcard_id INTEGER PRIMARY KEY,
  word TEXT NOT NULL,
  toeic_corpus_freq INTEGER NOT NULL DEFAULT 0,
  corpus_percentile REAL NOT NULL DEFAULT 0,
  priority_tier TEXT NOT NULL DEFAULT 'B_STANDARD',
  top_collocations JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ds_vocab_priority
  ON public.ds_vocab_corpus_stats (priority_tier, toeic_corpus_freq DESC);

-- RLS Policies (Public read-only for app features, Service Role write for offline DS batch jobs)
ALTER TABLE public.ds_question_nlp_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ds_vocab_corpus_stats ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'ds_question_nlp_features' AND policyname = 'Allow public read ds_question_nlp_features'
  ) THEN
    CREATE POLICY "Allow public read ds_question_nlp_features"
      ON public.ds_question_nlp_features FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'ds_vocab_corpus_stats' AND policyname = 'Allow public read ds_vocab_corpus_stats'
  ) THEN
    CREATE POLICY "Allow public read ds_vocab_corpus_stats"
      ON public.ds_vocab_corpus_stats FOR SELECT USING (true);
  END IF;
END $$;
