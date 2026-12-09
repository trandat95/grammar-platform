-- Phase DS Performance Optimization (Free-Tier RAM & Disk Protection)
-- 1. Drop unused pgvector HNSW index on `ds_question_nlp_features` to free PostgreSQL shared_buffers RAM
--    (Twin-question matching is computed offline in Python and served O(1) from static CDN lite bundles).
--    The `semantic_vec` column is preserved so HNSW can be recreated whenever realtime vector search is needed.
DROP INDEX IF EXISTS public.idx_ds_q_nlp_semantic_hnsw;

-- 2. Add a safe, service-role-only retention pruner for `ds_user_item_telemetry`
--    (Primary telemetry now offloads to Turso 5GB Free; this pruner protects Supabase fallback storage).
CREATE OR REPLACE FUNCTION public.prune_old_ds_telemetry(retention_days integer DEFAULT 60)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted integer := 0;
  v_safe_days integer := GREATEST(7, COALESCE(retention_days, 60));
BEGIN
  IF to_regclass('public.ds_user_item_telemetry') IS NULL THEN
    RETURN 0;
  END IF;

  DELETE FROM public.ds_user_item_telemetry
  WHERE created_at < NOW() - make_interval(days => v_safe_days);

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.prune_old_ds_telemetry(integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.prune_old_ds_telemetry(integer) FROM anon;
REVOKE ALL ON FUNCTION public.prune_old_ds_telemetry(integer) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.prune_old_ds_telemetry(integer) TO service_role;
