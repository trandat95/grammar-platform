-- =============================================================================
-- Migration 027: Dynamic Admin Feature Flags for Pricing Banner & Auto Payment
-- Allows Admin to toggle Pricing Banner & VietQR/SePay Auto Checkout anytime
-- while always preserving VIP Key Redemption & Zalo Admin Manual Activation.
-- =============================================================================

ALTER TABLE public.system_policies
  ADD COLUMN IF NOT EXISTS show_pricing_banner BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS enable_auto_payment BOOLEAN NOT NULL DEFAULT FALSE;
