/**
 * Single Source of Truth for Dynamic Admin Monetization Display Flags
 * Stored in public.system_policies (key = 'default'):
 * - show_pricing_banner: toggles VIP Pricing Banner & Plan table visibility on web
 * - enable_auto_payment: toggles SePay VietQR automatic checkout & webhook (always keeps VIP Key + Zalo Admin)
 */

let _cachedFlags = null;
let _cachedAt = 0;
const TTL_MS = 15 * 1000;

export function invalidateMonetizationFlagsCache() {
  _cachedFlags = null;
  _cachedAt = 0;
}

export async function getMonetizationDisplayFlags(serverClient, { bypassCache = false } = {}) {
  const now = Date.now();
  if (!bypassCache && _cachedFlags && now - _cachedAt < TTL_MS) {
    return _cachedFlags;
  }
  const defaults = { showPricingBanner: false, enableAutoPayment: false };
  try {
    const { data } = await serverClient
      .from("system_policies")
      .select("show_pricing_banner, enable_auto_payment")
      .eq("key", "default")
      .maybeSingle();
    const resolved = {
      showPricingBanner: Boolean(data?.show_pricing_banner),
      enableAutoPayment: Boolean(data?.enable_auto_payment),
    };
    _cachedFlags = resolved;
    _cachedAt = now;
    return resolved;
  } catch {
    return _cachedFlags || defaults;
  }
}
