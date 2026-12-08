-- ============================================================================
-- Migration 025: Zero-PII Architecture (Username-Only, Recovery Code) & VIP Keys
-- Safe, idempotent, preserves existing ADMIN account and 100% RLS coverage.
-- ============================================================================

-- 1. Extend public.profiles with Zero-PII & VIP entitlement columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username TEXT,
  ADD COLUMN IF NOT EXISTS is_vip BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS vip_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS recovery_code_hash TEXT;

-- Backfill username for existing valid profiles (including ADMIN) without breaking login
UPDATE public.profiles p
SET username = LEFT(
  REGEXP_REPLACE(COALESCE(NULLIF(SPLIT_PART(p.email, '@', 1), ''), 'user_' || LEFT(p.id::text, 6)), '[^a-zA-Z0-9_]', '_', 'g'),
  16
) || '_' || LEFT(p.id::text, 3)
WHERE p.username IS NULL
  AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id);

-- Sync is_vip flag for existing VIP/ADMIN accounts
UPDATE public.profiles p
SET is_vip = TRUE
WHERE UPPER(COALESCE(p.role, 'FREE')) IN ('VIP', 'ADMIN')
  AND p.is_vip = FALSE
  AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id);

-- Case-insensitive unique index on username
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower
  ON public.profiles (LOWER(username))
  WHERE username IS NOT NULL;

-- 2. Create anonymous VIP Keys table with 100% RLS
CREATE TABLE IF NOT EXISTS public.vip_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  note TEXT,
  is_used BOOLEAN NOT NULL DEFAULT FALSE,
  used_by_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  used_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vip_keys_unused_code
  ON public.vip_keys (code)
  WHERE is_used = FALSE;

ALTER TABLE public.vip_keys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage vip_keys" ON public.vip_keys;
CREATE POLICY "Admins manage vip_keys"
  ON public.vip_keys
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. Atomic, race-safe VIP Key redemption function (called via service_role API)
CREATE OR REPLACE FUNCTION public.redeem_vip_key(
  p_user_id UUID,
  p_code TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_key RECORD;
  v_profile RECORD;
  v_base_time TIMESTAMPTZ;
  v_new_expiry TIMESTAMPTZ;
BEGIN
  IF p_user_id IS NULL OR COALESCE(TRIM(p_code), '') = '' THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'Thiếu thông tin tài khoản hoặc mã VIP Key.');
  END IF;

  SELECT * INTO v_key
  FROM public.vip_keys
  WHERE UPPER(code) = UPPER(TRIM(p_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'Mã VIP Key không tồn tại.');
  END IF;

  IF v_key.is_used THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'Mã VIP Key này đã được sử dụng trước đó.');
  END IF;

  SELECT id, role, is_vip, vip_expires_at INTO v_profile
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'Không tìm thấy hồ sơ tài khoản.');
  END IF;

  v_base_time := GREATEST(NOW(), COALESCE(v_profile.vip_expires_at, NOW()));
  v_new_expiry := v_base_time + (v_key.duration_days || ' days')::INTERVAL;

  UPDATE public.vip_keys
  SET is_used = TRUE,
      used_by_user_id = p_user_id,
      used_at = NOW()
  WHERE id = v_key.id;

  UPDATE public.profiles
  SET is_vip = TRUE,
      vip_expires_at = v_new_expiry,
      role = CASE WHEN UPPER(COALESCE(role, 'FREE')) = 'ADMIN' THEN 'ADMIN' ELSE 'VIP' END,
      updated_at = NOW()
  WHERE id = p_user_id;

  RETURN jsonb_build_object(
    'success', TRUE,
    'duration_days', v_key.duration_days,
    'vip_expires_at', v_new_expiry
  );
END;
$$;

REVOKE ALL ON FUNCTION public.redeem_vip_key(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.redeem_vip_key(UUID, TEXT) TO service_role;
