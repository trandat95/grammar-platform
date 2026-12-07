import React, { useState, useEffect, useCallback, useRef } from "react";
import { StorageAdapter } from "../../lib/sync/indexed-db";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { Alert, Badge, Button, Input, Modal, Skeleton, Switch } from "../design-system";
import { BANNER_PATHS, MASCOT_PATHS, OBJECT_3D_PATHS, VIP_SHOWCASE_PATHS } from "../ui-2026/assetMap";
import { HeroBannerVisual } from "../ui-2026/EditorialArtwork";
import KitIcon from "../ui-2026/KitIcon";
import { emitLearningAnalyticsEvent, M47_ANALYTICS_EVENTS } from "../../lib/learning/behavioral-engine";

const FEATURE_VISUAL_META = {
  unlimited_exercises: { iconName: "books", freeLabel: "4 câu / bài tập", pct: 8 },
  unlimited_quizzes: { iconName: "target", freeLabel: "2 đề / ngày", pct: 12 },
  diagnostic_root_cause: { iconName: "compass", freeLabel: "1 lần xem thử", pct: 15 },
  ai_advisor_full: { iconName: "bot", freeLabel: "3 lượt / phiên", pct: 15 },
  advanced_mastery_radar: { iconName: "trend-up", freeLabel: "1 biểu đồ cơ bản", pct: 12 },
  fsrs_unlimited_sr: { iconName: "brain", freeLabel: "20 thẻ tối đa", pct: 14 },
  pdf_exam_export: { iconName: "doc-export", freeLabel: "Khóa hoàn toàn", pct: 0 },
};

const DEFAULT_PROVIDER = "sepay";

// Client-side SWR cache eliminates 2-3s Skeleton reload & prevents double-fetch loops
const monetizationOverviewCache = new Map();
const monetizationOverviewInflight = new Map();

export function getCachedMonetizationOverview(userId = null) {
  return monetizationOverviewCache.get(userId || "guest") || null;
}

export function invalidateMonetizationClientCache() {
  monetizationOverviewCache.clear();
  monetizationOverviewInflight.clear();
}

export function prefetchMonetizationData({ userId = null, authToken = null } = {}) {
  if (typeof window === "undefined") return Promise.resolve();
  const cacheKey = userId || "guest";
  if (monetizationOverviewCache.has(cacheKey) || monetizationOverviewInflight.has(cacheKey)) {
    return monetizationOverviewInflight.get(cacheKey) || Promise.resolve();
  }
  const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
  const url = userId ? `/api/monetization/overview?user_id=${encodeURIComponent(userId)}` : "/api/monetization/overview";
  const p = fetch(url, { headers })
    .then((res) => res.json())
    .then((json) => {
      if (json?.success) monetizationOverviewCache.set(cacheKey, json);
    })
    .catch(() => {})
    .finally(() => monetizationOverviewInflight.delete(cacheKey));
  monetizationOverviewInflight.set(cacheKey, p);
  return p;
}

/**
 * Milestone 2.12: Intelligent Monetization, Pricing Psychology, Checkout & Subscription Management Hub
 * Unifies: Value Comparison, 4 Plans (Monthly/Quarterly/Yearly/Lifetime), Coupon Engine,
 * SePay VA Dynamic VietQR Checkout, 2-Click Transparent Cancel, Marketing Opt-out & Protected VIP Report Export.
 */
export default function MonetizationHub({
  userId = null,
  authToken = null,
  isLight = false,
  onEntitlementSync,
  onRequireLogin,
  onRequireRegister,
}) {
  const T = getThemeTokens(isLight);
  const cacheKey = userId || "guest";
  const cachedInitial = monetizationOverviewCache.get(cacheKey) || null;
  const [data, setData] = useState(cachedInitial);
  const [loading, setLoading] = useState(!cachedInitial);
  const [loadError, setLoadError] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponPreview, setCouponPreview] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [sepayOrder, setSepayOrder] = useState(null);
  const [checkingSepay, setCheckingSepay] = useState(false);
  const [copiedField, setCopiedField] = useState("");
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("COMPLETED_GOAL");
  const [statusNotice, setStatusNotice] = useState(null);
  const [showFullQuotaMatrix, setShowFullQuotaMatrix] = useState(true);
  const onEntSyncRef = useRef(onEntitlementSync);
  onEntSyncRef.current = onEntitlementSync;

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setShowFullQuotaMatrix(false);
    }
  }, []);

  const copyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(String(value || ""));
      setCopiedField(label);
      setTimeout(() => setCopiedField(""), 1800);
    } catch {}
  };

  const loadOverview = useCallback(async () => {
    if (!monetizationOverviewCache.has(cacheKey)) setLoading(true);
    setLoadError("");
    try {
      const headers = userId && authToken ? { Authorization: `Bearer ${authToken}` } : {};
      const url = userId ? `/api/monetization/overview?user_id=${encodeURIComponent(userId)}` : "/api/monetization/overview";
      let res = await fetch(url, { headers });
      if (res.status === 401 && headers.Authorization) {
        // Retry as public catalog if Bearer token expired
        res = await fetch("/api/monetization/overview");
      }
      const json = await res.json();
      if (res.ok && json.success) {
        monetizationOverviewCache.set(cacheKey, json);
        setData(json);
        if (onEntSyncRef.current && json.entitlement) {
          onEntSyncRef.current(json.entitlement);
        }
      } else {
        setLoadError(json?.error || "Không thể tải bảng giá VIP lúc này.");
      }
    } catch (err) {
      console.warn("Monetization overview warning:", err.message);
      setLoadError(err?.message || "Lỗi kết nối khi tải thông tin gói VIP.");
    } finally {
      setLoading(false);
    }
  }, [userId, authToken, cacheKey]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (userId) {
      fetch("/api/monetization/overview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ action: "track_event", user_id: userId, event_name: "PRICING_VIEWED" }),
      }).catch(() => {});
    }
  }, [userId, authToken]);

  const handleValidateCoupon = async () => {
    if (!selectedPlan || !couponInput.trim()) return;
    setCouponError("");
    setCouponPreview(null);
    try {
      const res = await fetch("/api/monetization/overview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          action: "validate_coupon",
          user_id: userId,
          plan_code: selectedPlan.code,
          coupon_code: couponInput.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setCouponError(json.error || "Mã không hợp lệ.");
      } else {
        setCouponPreview(json.pricing);
      }
    } catch (err) {
      setCouponError(err.message);
    }
  };

  const [checkoutError, setCheckoutError] = useState("");

  const checkSepayOrderStatus = useCallback(
    async (orderCode, silent = false) => {
      if (!orderCode) return;
      if (!silent) setCheckingSepay(true);
      try {
        const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
        const res = await fetch(
          `/api/monetization/sepay-status?order_code=${encodeURIComponent(orderCode)}`,
          { headers }
        );
        const json = await res.json();
        if (res.ok && json.paid) {
          const paidSub = json.entitlement?.subscription;
          const paidPlanName = paidSub?.plan?.name_vi || selectedPlan?.name_vi || "Gói VIP";
          const isLife = paidSub?.plan?.billing_cycle === "lifetime";
          const paidExpiry = isLife
            ? "Trọn đời (Vĩnh viễn)"
            : paidSub?.current_period_end
            ? new Date(paidSub.current_period_end).toLocaleDateString("vi-VN")
            : "đã kích hoạt";
          setSepayOrder(null);
          setSelectedPlan(null);
          setCheckoutError("");
          setCouponPreview(null);
          setCouponInput("");
          invalidateMonetizationClientCache();
          setStatusNotice({
            tone: "success",
            text: `Hệ thống đã xác nhận chuyển khoản thành công! ${paidPlanName} đã được kích hoạt (Hạn sử dụng: ${paidExpiry}).`,
          });
          if (onEntSyncRef.current && json.entitlement) {
            onEntSyncRef.current(json.entitlement);
          }
          await loadOverview();
        } else if (!silent && res.ok) {
          setCheckoutError(
            `Đơn ${orderCode} đang chờ ngân hàng xác nhận tiền vào (nếu bạn vừa chuyển khoản xong, vui lòng đợi 3–5 giây rồi bấm kiểm tra lại hoặc nhắn Zalo 0901 569 147 để được hỗ trợ ngay).`
          );
        }
      } catch {
        // Silent retry on poll
      } finally {
        if (!silent) setCheckingSepay(false);
      }
    },
    [authToken, loadOverview]
  );

  useEffect(() => {
    if (!selectedPlan || !sepayOrder?.order_code) return undefined;
    const timer = setInterval(() => {
      checkSepayOrderStatus(sepayOrder.order_code, true);
    }, 3000);
    return () => clearInterval(timer);
  }, [selectedPlan, sepayOrder?.order_code, checkSepayOrderStatus]);

  const handleCheckoutAction = async (actionType, planObj = selectedPlan) => {
    if (!userId) {
      if (onRequireLogin) onRequireLogin();
      return;
    }
    setCheckoutBusy(true);
    setStatusNotice(null);
    setCheckoutError("");
    try {
      const res = await fetch("/api/monetization/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          action: actionType,
          user_id: userId,
          plan_code: planObj?.code || "VIP_YEARLY",
          provider: DEFAULT_PROVIDER,
          coupon_code: couponPreview ? couponInput.trim() : null,
          idempotency_key: StorageAdapter.generateUUIDv4(),
          cancellation_reason: cancelReason,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const errMsg = json.error || "Giao dịch chưa hoàn thành.";
        setCheckoutError(errMsg);
        setStatusNotice({ tone: "danger", text: errMsg });
        return;
      }
      if (json.pendingPayment && json.gateway) {
        setSepayOrder({
          order_code: json.order_code,
          transaction: json.transaction,
          gateway: json.gateway,
        });
        await loadOverview();
        return;
      }
      setSepayOrder(null);
      setSelectedPlan(null);
      setCancelConfirmOpen(false);
      setCouponPreview(null);
      setCouponInput("");
      setStatusNotice({
        tone: "success",
        text:
          json.disclosure ||
          json.message ||
          "Thanh toán xác thực thành công! Toàn bộ đặc quyền VIP đã được kích hoạt.",
      });
      if (onEntitlementSync && json.entitlement) {
        onEntitlementSync(json.entitlement);
      }
      await loadOverview();
    } catch (err) {
      setStatusNotice({ tone: "danger", text: err.message });
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handleDownloadVipReport = async () => {
    if (!userId) {
      if (onRequireLogin) onRequireLogin();
      return;
    }
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
    const res = await fetch(`/api/monetization/export-report?user_id=${encodeURIComponent(userId)}`, { headers });
    if (res.status === 403) {
      const errJson = await res.json();
      setStatusNotice({ tone: "warning", text: errJson.error || "Tính năng xuất báo cáo yêu cầu gói VIP." });
      return;
    }
    const blobText = await res.text();
    const blob = new Blob([blobText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammar_mastery_report_${userId.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleMarketingOptOut = async (nextVal) => {
    if (!userId) return;
    await fetch("/api/monetization/overview", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ action: "toggle_marketing_opt_out", user_id: userId, opt_out: nextVal }),
    });
    await loadOverview();
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <Skeleton height="120px" width="100%" />
        <Skeleton height="280px" width="100%" />
      </div>
    );
  }

  if (!data) {
    return (
      <div
        style={{
          backgroundColor: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: "14px",
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.85rem",
          textAlign: "center",
        }}
      >
        <div style={{ color: T.accent }}><KitIcon name="hub-vip" size={28} /></div>
        <div style={{ fontSize: "1rem", fontWeight: 800, color: T.textHeading }}>
          {loadError || "Chưa thể tải bảng giá Gói VIP"}
        </div>
        <div style={{ fontSize: "0.82rem", color: T.textMuted, maxWidth: "460px" }}>
          Bạn cần đăng ký hoặc đăng nhập tài khoản để nâng cấp VIP và lưu tiến độ học tập.
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", justifyContent: "center" }}>
          <Button variant="secondary" icon="refresh" isLight={isLight} onClick={loadOverview}>
            Thử tải lại
          </Button>
          {(onRequireRegister || onRequireLogin) && (
            <Button variant="primary" icon="user" isLight={isLight} onClick={() => (onRequireRegister ? onRequireRegister() : onRequireLogin())}>
              Đăng ký / Đăng nhập ngay
            </Button>
          )}
        </div>
      </div>
    );
  }

  const {
    guestMode,
    entitlement = {},
    plans = [],
    sepayGateway = null,
    features = [],
    campaigns = [],
    psychology = {},
    segment = {},
    transactions = [],
    marketingOptOut = false,
  } = data;

  const hasVip = Boolean(entitlement.hasVipAccess);
  const isTrial200m = Boolean(entitlement.effectiveRole === "TRIAL_200M" || (!entitlement.subscription && entitlement.activeTrial?.remainingMinutes > 0 && hasVip));
  const hasPaidVip = hasVip && !isTrial200m;
  const sub = entitlement.subscription;

  const requireGuestAuth = () => {
    if (onRequireRegister) {
      onRequireRegister();
    } else if (onRequireLogin) {
      onRequireLogin();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {statusNotice && (
        <Alert tone={statusNotice.tone} isLight={isLight}>
          {statusNotice.text}
        </Alert>
      )}

      {(guestMode || !userId) && (
        <div
          className="ge-vip-guest-bar"
          style={{
            backgroundColor: T.warningBg,
            border: `1px solid ${T.warningBorder}`,
            borderRadius: "12px",
            padding: "0.85rem 1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <div style={{ flex: "1 1 280px" }}>
            <div style={{ fontSize: "0.88rem", fontWeight: 800, color: T.textHeading, display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <KitIcon name="lock" size={16} />
              <span>Tặng 200 phút đầu dùng đủ VIP miễn phí (0đ) ngay khi tạo tài khoản</span>
            </div>
            <div className="ge-mobile-hide-note" style={{ fontSize: "0.78rem", color: T.textSecondary, marginTop: "0.2rem", lineHeight: 1.45 }}>
              Đăng ký hoặc đăng nhập nhanh bằng Email để nhận ngay 200 phút trải nghiệm VIP (hết 200 phút tự về gói Miễn phí, không mất phí).
            </div>
          </div>
          <div className="ge-vip-guest-actions" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {onRequireLogin && (
              <Button size="sm" variant="secondary" icon="key" isLight={isLight} onClick={onRequireLogin}>
                Đăng nhập
              </Button>
            )}
            <Button size="sm" variant="primary" icon="user" isLight={isLight} onClick={requireGuestAuth}>
              Đăng ký ngay
            </Button>
          </div>
        </div>
      )}

      {/* Behavioral Psychology Value Banner + 2026 AI Coach VIP Artwork */}
      <div
        className="ge-hero-banner-card ge-vip-hero-card"
        style={{
          border: `1px solid ${hasVip ? T.successBorder : T.accentBorder}`,
          padding: "1.25rem 1.4rem",
        }}
      >
        <HeroBannerVisual kind="vip" webpSrc={BANNER_PATHS.vip} />
        <div className="ge-hero-banner-content ge-hero-banner-content--safe" style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <Badge tone={hasPaidVip ? "success" : "accent"} icon={hasVip ? "crown" : "user"} isLight={isLight}>
              {hasPaidVip
                ? "THÀNH VIÊN VIP ĐANG HOẠT ĐỘNG"
                : isTrial200m
                ? `ĐANG DÙNG THỬ 200 PHÚT VIP (0Đ)`
                : "GÓI MIỄN PHÍ • NÂNG CẤP HỆ THỐNG HỌC TẬP VIP"}
            </Badge>
          </div>
          <h1 style={{ margin: 0, fontSize: "1.22rem", fontWeight: 800, color: T.textHeading }}>
            {hasPaidVip
              ? "Bạn đang sở hữu Toàn quyền Hệ thống Ngữ pháp & TOEIC VIP"
              : isTrial200m
              ? "Bạn đang trải nghiệm 200 phút đầu VIP miễn phí — Nâng cấp để học không giới hạn"
              : "Đầu tư Hệ thống Cải thiện Ngữ pháp & TOEIC Cá nhân hóa Toàn Diện"}
          </h1>
          <p style={{ margin: 0, fontSize: "0.86rem", color: T.textSecondary, lineHeight: 1.55 }}>
            {isTrial200m
              ? "Mua gói VIP sớm sẽ bảo lưu toàn bộ phút trải nghiệm dư, mở khóa không giới hạn 2.939 câu Ngữ pháp, 20 Đề TOEIC & AI Study Coach."
              : <><strong>{psychology.progressHighlight}</strong> {psychology.personalizedHook}</>}
          </p>
          <div className="ge-mobile-hide-note" style={{ fontSize: "0.78rem", color: T.textMuted }}>
            {psychology.goalGradientHint} • {psychology.selfDeterminationNote}
          </div>

          {hasVip && sub && (
            <div
              style={{
                marginTop: "0.2rem",
                backgroundColor: T.bgElevated,
                border: `1px solid ${T.successBorder}`,
                borderRadius: "10px",
                padding: "0.65rem 0.85rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "0.9rem",
                fontSize: "0.78rem",
              }}
            >
              <div>
                <span style={{ color: T.textMuted }}>Gói đang dùng: </span>
                <strong style={{ color: T.textHeading }}>{sub.plan?.name_vi || "Gói VIP"}</strong>
              </div>
              <div>
                <span style={{ color: T.textMuted }}>Ngày kích hoạt: </span>
                <strong style={{ color: T.textSecondary }}>
                  {sub.current_period_start ? new Date(sub.current_period_start).toLocaleDateString("vi-VN") : "—"}
                </strong>
              </div>
              <div>
                <span style={{ color: T.textMuted }}>Ngày hết hạn: </span>
                <strong style={{ color: T.success }}>
                  {sub.plan?.billing_cycle === "lifetime"
                    ? "Trọn đời (Vĩnh viễn)"
                    : (sub.status === "trialing" && sub.trial_ends_at ? sub.trial_ends_at : sub.current_period_end)
                    ? `${new Date(
                        sub.status === "trialing" && sub.trial_ends_at ? sub.trial_ends_at : sub.current_period_end
                      ).toLocaleDateString("vi-VN")} (Còn ${Math.max(
                        0,
                        Math.ceil(
                          (new Date(
                            sub.status === "trialing" && sub.trial_ends_at ? sub.trial_ends_at : sub.current_period_end
                          ).getTime() -
                            Date.now()) /
                            86400000
                        )
                      )} ngày)`
                    : "—"}
                </strong>
              </div>
              <div>
                <span style={{ color: T.textMuted }}>Cổng: </span>
                <strong style={{ color: T.accent }}>
                  {sub.provider === "sepay" ? "SePay VA (VietQR)" : sub.provider === "manual" ? "Kích hoạt Hệ thống" : sub.provider?.toUpperCase()}
                </strong>
              </div>
            </div>
          )}

          {hasVip && sub && (
            <div className="ge-vip-hero-actions" style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", alignItems: "center", marginTop: "0.25rem" }}>
              <Button variant="secondary" size="sm" icon="settings" isLight={isLight} onClick={() => setCancelConfirmOpen(true)}>
                Quản lý / Hủy gói VIP
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 4 Subscription Pricing Cards — Pastel Glass + 3D Showcase */}
      <div className="ge-vip-plans-grid">
        {plans.map((p) => {
          const isYearly = p.billing_cycle === "yearly" || p.code === "VIP_YEARLY";
          const isLifetime = p.billing_cycle === "lifetime" || String(p.code || "").includes("LIFETIME");
          const isQuarterly = p.billing_cycle === "quarterly" || String(p.code || "").includes("QUARTER");
          const displayCompareAt = Number(p.compare_at_vnd || 0);
          const perMonth = isYearly
            ? Math.round(p.price_vnd / 12)
            : isQuarterly
            ? Math.round(p.price_vnd / 3)
            : p.price_vnd;
          const savings = displayCompareAt > p.price_vnd ? displayCompareAt - p.price_vnd : 0;
          const discountPct = displayCompareAt > p.price_vnd ? Math.round((savings / displayCompareAt) * 100) : 0;
          const displayBadge =
            isYearly && typeof p.badge_text === "string" && p.badge_text.includes("41%")
              ? `Best Value • -${discountPct}%`
              : p.badge_text || p.billing_cycle;

          const planTone = p.is_recommended || isYearly
            ? "yearly"
            : isLifetime
            ? "lifetime"
            : isQuarterly
            ? "quarterly"
            : "monthly";
          const planPillTone = planTone === "yearly" ? "sky" : planTone === "lifetime" ? "gold" : planTone === "quarterly" ? "lavender" : "mint";
          const plan3dArt =
            planTone === "yearly"
              ? MASCOT_PATHS.vip
              : planTone === "lifetime"
              ? OBJECT_3D_PATHS.vipDiamond
              : planTone === "quarterly"
              ? OBJECT_3D_PATHS.diagnosticPrism
              : OBJECT_3D_PATHS.grammarBook;

          return (
            <div
              key={p.id}
              className={`ge-vip-plan-card pg-vip-plan-card pg-vip-plan-card--${planTone} ${p.is_recommended ? "is-recommended" : ""}`}
            >
              <div className="pg-vip-plan-top">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className={`pg-fc-pill pg-fc-pill--${planPillTone}`} style={{ marginBottom: "0.45rem" }}>
                    {displayBadge}
                  </span>
                  <div style={{ fontSize: "1.02rem", fontWeight: 800, color: T.textHeading, lineHeight: 1.25 }}>
                    {p.name_vi}
                  </div>
                  <div style={{ marginTop: "0.45rem", display: "flex", alignItems: "baseline", gap: "0.4rem", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "1.5rem", fontWeight: 900, letterSpacing: "-0.02em", color: p.is_recommended ? T.accent : T.textHeading }}>
                      {Number(p.price_vnd).toLocaleString()}đ
                    </span>
                    {displayCompareAt > p.price_vnd && (
                      <span style={{ fontSize: "0.78rem", color: T.textMuted, textDecoration: "line-through" }}>
                        {Number(displayCompareAt).toLocaleString()}đ
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: T.textSecondary, marginTop: "0.22rem", fontWeight: 600 }}>
                    {isLifetime
                      ? "Thanh toán 1 lần • Dùng vĩnh viễn"
                      : isYearly
                      ? `~${Number(perMonth).toLocaleString()}đ/tháng (~${Math.round(p.price_vnd / 365).toLocaleString()}đ/ngày)`
                      : `~${Number(perMonth).toLocaleString()}đ/tháng`}
                  </div>
                  {savings > 0 && (
                    <div style={{ fontSize: "0.73rem", color: T.success, fontWeight: 800, marginTop: "0.22rem" }}>
                      Tiết kiệm {Number(savings).toLocaleString()}đ
                    </div>
                  )}
                </div>

                <img
                  src={plan3dArt}
                  alt={p.name_vi}
                  width={72}
                  height={72}
                  loading="lazy"
                  className="pg-vip-plan-3d"
                />
              </div>

              <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                <Button
                  variant={p.is_recommended ? "primary" : "secondary"}
                  isLight={isLight}
                  disabled={checkoutBusy}
                  onClick={() => {
                    setSelectedPlan(p);
                    setSepayOrder(null);
                    setCheckoutError("");
                    setCouponPreview(null);
                    setCouponError("");
                    if (!userId) return;
                    fetch("/api/monetization/overview", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
                      },
                      body: JSON.stringify({ action: "track_event", user_id: userId, event_name: "CHECKOUT_STARTED", metadata: { planCode: p.code } }),
                    }).catch(() => {});
                    emitLearningAnalyticsEvent({
                      userId,
                      authToken,
                      eventName: M47_ANALYTICS_EVENTS.CHECKOUT_INITIATED,
                      feature: "monetization",
                      properties: { plan_code: p.code, variant: "pricing_hub" },
                    });
                  }}
                >
                  <KitIcon name="crown" size={15} />
                  <span>{hasVip ? "Chuyển sang gói này" : "Mở khóa & Xem VietQR"}</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ethical Verified Campaigns Strip */}
      {campaigns.length > 0 && !hasVip && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "0.75rem" }}>
          {campaigns.map((camp) => (
            <Alert key={camp.id} tone="info" title={camp.title_vi} isLight={isLight}>
              <div>{camp.description_vi}</div>
              {camp.ends_at && (
                <div style={{ fontSize: "0.72rem", color: T.textMuted, marginTop: "0.25rem" }}>
                  Hiệu lực chiến dịch thực tế đến: {new Date(camp.ends_at).toLocaleDateString("vi-VN")}
                </div>
              )}
            </Alert>
          ))}
        </div>
      )}

      {/* M8.4B: Crown-Jewel VIP Feature Showcase (Sentence X-Ray 2.0 + 20 TOEIC Exams) */}
      <div
        style={{
          backgroundColor: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: "16px",
          padding: "1.25rem 1.35rem",
          boxShadow: T.shadowSm,
          display: "flex",
          flexDirection: "column",
          gap: "0.95rem",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: T.textHeading, display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <KitIcon name="bolt" size={17} />
            <span>2 Vũ khí được học viên đánh giá đáng tiền nhất trong gói VIP</span>
          </h2>
          <p style={{ margin: "0.2rem 0 0", fontSize: "0.78rem", color: T.textMuted }}>
            Ngoài trọn bộ 2.939 câu Ngữ pháp &amp; lời giải 3 cấp độ, tài khoản VIP mở khóa toàn bộ hệ sinh thái TOEIC thực chiến:
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "0.9rem" }}>
          <div
            style={{
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.accentBorder}`,
              borderRadius: "12px",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.45rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
              <span style={{ fontSize: "0.9rem", fontWeight: 800, color: T.textHeading }}>1. Soi cấu trúc câu X-Ray 2.0</span>
              <Badge tone="accent" isLight={isLight}>24 Dạng TOEIC</Badge>
            </div>
            <p style={{ margin: 0, fontSize: "0.78rem", color: T.textSecondary, lineHeight: 1.5 }}>
              Tự động tách câu thành từng khối màu (Chủ ngữ · Động từ · Từ khóa trước/sau chỗ trống), gạch loại trừ đáp án sai trong 10 giây và sinh <strong>Câu hỏi sinh đôi</strong> để bạn sửa triệt để lỗi vừa mắc.
            </p>
            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginTop: "0.2rem" }}>
              <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.18rem 0.5rem", borderRadius: "6px", backgroundColor: T.accentBg, color: T.accent }}>[SUBJECT] The team</span>
              <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.18rem 0.5rem", borderRadius: "6px", backgroundColor: T.warningBg, color: T.warning }}>[ANCHOR] is currently</span>
              <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.18rem 0.5rem", borderRadius: "6px", backgroundColor: T.successBg, color: T.success }}>[V-ING] updating</span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.successBorder}`,
              borderRadius: "12px",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.45rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
              <span style={{ fontSize: "0.9rem", fontWeight: 800, color: T.textHeading }}>2. Kho 20 Đề TOEIC &amp; 540 Đoạn nghe</span>
              <Badge tone="success" isLight={isLight}>4.000 Câu chuẩn</Badge>
            </div>
            <p style={{ margin: 0, fontSize: "0.78rem", color: T.textSecondary, lineHeight: 1.5 }}>
              Chia đôi màn hình bài đọc Part 6–7 không phải cuộn lên xuống, tự bôi vàng câu chứa dẫn chứng đáp án, kèm phòng nghe chép chính tả Part 1–4 và <strong>1.000 Flashcards 3D</strong> nhắc ôn đúng lúc sắp quên.
            </p>
            <div style={{ fontSize: "0.73rem", fontWeight: 700, color: T.success, marginTop: "0.2rem" }}>
              ✓ Miễn phí sẵn 2 Đề mẫu · Mở khóa đủ 20 Đề ngay khi lên VIP
            </div>
          </div>
        </div>
      </div>

      {/* Visual Side-by-Side Tier Duel + Detailed FREE vs VIP Matrix */}
      <div
        style={{
          backgroundColor: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: "16px",
          padding: "1.35rem",
          boxShadow: T.shadowSm,
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 800, color: T.textHeading, display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <KitIcon name="scale" size={18} />
              <span>Khác biệt Trực quan: Gói FREE vs Thành viên VIP</span>
            </h2>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.78rem", color: T.textMuted }}>
              So sánh trực tiếp giới hạn học thử so với đặc quyền bứt phá không giới hạn của tài khoản VIP.
            </p>
          </div>
          {!hasVip && plans.length > 0 && (
            <Button
              size="sm"
              variant="primary"
              icon={!userId ? "crown" : "bolt"}
              isLight={isLight}
              onClick={() => {
                const rec = plans.find((p) => p.is_recommended) || plans[0];
                setSelectedPlan(rec);
                setSepayOrder(null);
                setCheckoutError("");
              }}
            >
              Mở khóa VIP ngay
            </Button>
          )}
        </div>

        {/* Side-by-Side Illustrated Comparison Cards */}
        <div className="ge-vip-duel-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "1rem" }}>
          {/* FREE Card */}
          <div
            style={{
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.border}`,
              borderRadius: "14px",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ fontSize: "0.95rem", fontWeight: 800, color: T.textSecondary, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <KitIcon name="user" size={16} />
                <span>Gói FREE (Cơ bản)</span>
              </div>
              <Badge tone="neutral" isLight={isLight}>
                Giới hạn lượt
              </Badge>
            </div>

            <div
              style={{
                borderRadius: "10px",
                overflow: "hidden",
                border: `1px solid ${T.borderSubtle}`,
                backgroundColor: T.card,
              }}
            >
              <img
                src={VIP_SHOWCASE_PATHS.free}
                alt="Minh họa Gói FREE có giới hạn 4 câu/bài"
                width={360}
                height={170}
                loading="lazy"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  aspectRatio: "360 / 170",
                  filter: isLight ? "none" : "invert(0.9) hue-rotate(180deg) contrast(0.95)",
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.42rem", fontSize: "0.78rem", color: T.textSecondary }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}><KitIcon name="timer" size={14} /><span>Chỉ mở <strong>4 câu / bài tập</strong> và <strong>2 lượt Quiz / ngày</strong></span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}><KitIcon name="bot" size={14} /><span>AI Grammar Coach giới hạn <strong>3 câu hỏi / phiên</strong></span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}><KitIcon name="brain" size={14} /><span>Ôn tập Spaced Repetition tối đa <strong>20 thẻ</strong></span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: T.textMuted }}><KitIcon name="lock" size={14} /><span>Khóa Radar 12 Chuyên đề chuyên sâu &amp; Xuất báo cáo</span></div>
            </div>
          </div>

          {/* VIP Card */}
          <div
            className="ge-lb-row-top1"
            style={{
              position: "relative",
              overflow: "hidden",
              backgroundColor: T.accentBg,
              border: `2px solid ${T.accentBorder}`,
              borderRadius: "14px",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              boxShadow: T.shadowSm,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ fontSize: "0.95rem", fontWeight: 800, color: T.textHeading, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <KitIcon name="crown" size={16} />
                <span>Thành viên VIP Toàn diện</span>
              </div>
              <Badge tone="success" isLight={isLight}>
                ∞ Không giới hạn
              </Badge>
            </div>

            <div
              style={{
                borderRadius: "10px",
                overflow: "hidden",
                border: `1px solid ${T.accentBorder}`,
                backgroundColor: T.card,
              }}
            >
              <img
                src={VIP_SHOWCASE_PATHS.vip}
                alt="Minh họa Thành viên VIP mở khóa 100% tính năng"
                width={360}
                height={170}
                loading="lazy"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  aspectRatio: "360 / 170",
                  filter: isLight ? "none" : "invert(0.9) hue-rotate(180deg) contrast(0.95)",
                }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <img
                src={MASCOT_PATHS.vip}
                alt="Cú Tri Thức VIP"
                width={52}
                height={52}
                loading="lazy"
                style={{ width: "52px", height: "52px", objectFit: "contain", flexShrink: 0 }}
              />
              <div style={{ fontSize: "0.78rem", color: T.accent, fontWeight: 700, lineHeight: 1.4 }}>
                Đồng hành cùng Cú Tri Thức VIP — Không giới hạn 2.939 câu &amp; TOEIC 2026
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.42rem", fontSize: "0.78rem", color: T.textHeading, fontWeight: 600 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}><KitIcon name="check-circle" size={14} /><span>Mở khóa trọn bộ <strong>2,939 câu hỏi</strong> &amp; Quiz 50/30/20 không giới hạn</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}><KitIcon name="check-circle" size={14} /><span><strong>AI Grammar Coach ∞</strong> giải thích cặn kẽ mọi bẫy thi cử</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}><KitIcon name="check-circle" size={14} /><span><strong>Radar 12 Chuyên đề</strong> + Spaced Repetition FSRS mọi câu sai</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}><KitIcon name="check-circle" size={14} /><span><strong>Bộ đề Thích ứng &amp; Lộ trình</strong> cá nhân hóa mọi lúc</span></div>
            </div>
          </div>
        </div>

        {/* Detailed Visual Quota Comparison Table (UX-28: collapsible detail table on Mobile) */}
        <button
          type="button"
          onClick={() => setShowFullQuotaMatrix((prev) => !prev)}
          style={{
            width: "100%",
            minHeight: "42px",
            padding: "0.6rem 0.9rem",
            borderRadius: "10px",
            border: `1px solid ${T.border}`,
            backgroundColor: T.bgElevated,
            color: T.accent,
            fontSize: "0.82rem",
            fontWeight: 800,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <span>Xem bảng so sánh chi tiết ({features.length} hạng mục Free vs VIP)</span>
          <span>{showFullQuotaMatrix ? "Thu gọn" : "Mở rộng"}</span>
        </button>

        {showFullQuotaMatrix && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          <div
            className="ge-vip-matrix-row ge-vip-matrix-header"
            style={{
              display: "grid",
              gridTemplateColumns: "1.6fr 0.85fr 0.85fr",
              gap: "0.65rem",
              padding: "0.55rem 0.85rem",
              borderRadius: "8px",
              backgroundColor: T.bgSub,
              border: `1px solid ${T.borderSubtle}`,
              fontSize: "0.72rem",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              color: T.textMuted,
            }}
          >
            <div>Tính năng &amp; Công cụ Học thuật</div>
            <div style={{ textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}><KitIcon name="user" size={13} /><span>Gói FREE</span></div>
            <div style={{ textAlign: "center", color: T.success, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}><KitIcon name="crown" size={13} /><span>Thành viên VIP</span></div>
          </div>

          {features.map((f) => {
            const meta = FEATURE_VISUAL_META[f.feature_key] || {
              iconName: "tool-spark",
              freeLabel: f.free_quota > 0 ? `Giới hạn (${f.free_quota})` : "Khóa",
              pct: f.free_quota > 0 ? 15 : 0,
            };
            const isLockedFree = Number(f.free_quota || 0) <= 0;
            return (
              <div
                key={f.feature_key}
                className="ge-vip-matrix-row"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.6fr 0.85fr 0.85fr",
                  gap: "0.65rem",
                  alignItems: "center",
                  padding: "0.7rem 0.85rem",
                  borderRadius: "10px",
                  backgroundColor: T.bgElevated,
                  border: `1px solid ${T.borderSubtle}`,
                  fontSize: "0.82rem",
                }}
              >
                <div className="ge-vip-matrix-feature" style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "9px",
                      backgroundColor: T.card,
                      border: `1px solid ${T.borderSubtle}`,
                      color: T.accent,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <KitIcon name={meta.iconName} size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: T.textHeading }}>{f.title_vi}</div>
                    <div style={{ fontSize: "0.73rem", color: T.textMuted, marginTop: "0.1rem" }}>{f.description_vi}</div>
                  </div>
                </div>

                {/* Tier Meters Wrapper (display: contents on desktop -> 2-col side-by-side comparison box on mobile) */}
                <div className="ge-vip-matrix-tiers">
                  {/* FREE Quota Visual Meter */}
                  <div className="ge-vip-matrix-cell ge-vip-matrix-free" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.28rem" }}>
                    <span className="ge-vip-tier-kicker" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <KitIcon name="user" size={11} /> FREE
                    </span>
                    {isLockedFree ? (
                      <Badge tone="danger" icon="lock" isLight={isLight}>
                        Chưa mở
                      </Badge>
                    ) : (
                      <>
                        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: T.textSecondary, textAlign: "center" }}>
                          {meta.freeLabel}
                        </span>
                        <div
                          className="ge-vip-meter-track"
                          style={{
                            width: "92px",
                            height: "6px",
                            borderRadius: "999px",
                            backgroundColor: T.borderSubtle,
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${meta.pct}%`,
                              height: "100%",
                              backgroundColor: T.textMuted,
                              borderRadius: "999px",
                            }}
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {/* VIP Unlimited Highlight */}
                  <div className="ge-vip-matrix-cell ge-vip-matrix-vip" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.28rem" }}>
                    <span className="ge-vip-tier-kicker is-vip" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <KitIcon name="crown" size={11} /> VIP
                    </span>
                    <Badge tone="success" isLight={isLight}>
                      {isLockedFree ? "✓ Mở 100%" : "∞ Không giới hạn"}
                    </Badge>
                    <div
                      className="ge-energy-bar-track ge-vip-meter-track"
                      style={{
                        width: "92px",
                        height: "6px",
                        backgroundColor: T.successBg,
                      }}
                    >
                      <div
                        className="ge-energy-bar-fill"
                        style={{
                          width: "100%",
                          height: "100%",
                          backgroundColor: T.success,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>

      {/* Billing History & Transparent Unsubscribe / Opt-Out Preferences */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "1rem" }}>
        <div
          style={{
            backgroundColor: T.card,
            border: `1px solid ${T.cardBorder}`,
            borderRadius: "14px",
            padding: "1.2rem",
            boxShadow: T.shadowSm,
          }}
        >
          <h3 style={{ margin: "0 0 0.65rem", fontSize: "0.95rem", fontWeight: 800, color: T.textHeading, display: "flex", alignItems: "center", gap: "0.42rem" }}>
            <KitIcon name="receipt" size={16} />
            <span>Lịch sử Giao dịch Thanh toán</span>
          </h3>
          {transactions.length === 0 ? (
            <div style={{ fontSize: "0.8rem", color: T.textMuted }}>Chưa có giao dịch thanh toán nào.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", maxHeight: "210px", overflowY: "auto" }}>
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.5rem 0.7rem",
                    borderRadius: "8px",
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.borderSubtle}`,
                    fontSize: "0.78rem",
                  }}
                >
                  <div>
                    <strong style={{ color: T.textHeading }}>{tx.plan?.name_vi || (tx.provider === "sepay" ? "SePay VA VietQR" : tx.provider)}</strong>
                    <div style={{ fontSize: "0.68rem", color: T.textMuted }}>
                      {tx.provider === "sepay" ? "SEPAY VA" : tx.provider?.toUpperCase()}
                      {tx.provider_tx_id ? ` • ${tx.provider_tx_id}` : ""} • {new Date(tx.created_at).toLocaleString("vi-VN")}
                      {tx.coupon_code ? ` • Mã ${tx.coupon_code}` : ""}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 800, color: T.textHeading }}>{Number(tx.final_amount_vnd).toLocaleString()}đ</div>
                    <Badge
                      tone={tx.status === "succeeded" ? "success" : tx.status === "pending" ? "warning" : "danger"}
                      isLight={isLight}
                    >
                      {tx.status === "succeeded" ? "Thành công" : tx.status === "pending" ? "Chờ CK" : tx.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            backgroundColor: T.card,
            border: `1px solid ${T.cardBorder}`,
            borderRadius: "14px",
            padding: "1.2rem",
            boxShadow: T.shadowSm,
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: T.textHeading, display: "flex", alignItems: "center", gap: "0.42rem" }}>
            <KitIcon name="settings" size={16} />
            <span>Cài đặt Thông báo &amp; Quyền Người tiêu dùng</span>
          </h3>
          <Switch
            label="Tắt thông báo tiếp thị & ưu đãi VIP (1-Click Unsubscribe)"
            isLight={isLight}
            checked={marketingOptOut}
            onChange={handleToggleMarketingOptOut}
          />
          <div style={{ fontSize: "0.76rem", color: T.textMuted, lineHeight: 1.55 }}>
            Mọi giao dịch chuyển khoản VietQR đều được hệ thống ngân hàng đối soát tự động trong vài giây, không tự động gia hạn và luôn bảo lưu 100% lịch sử học tập của bạn. Cần hỗ trợ kích hoạt? Nhắn trực tiếp{" "}
            <a href="https://zalo.me/0901569147" target="_blank" rel="noopener noreferrer" style={{ color: T.accent, fontWeight: 700, textDecoration: "underline" }}>
              Zalo 0901 569 147
            </a>{" "}
            hoặc{" "}
            <a href="https://www.facebook.com/Grammarprovn" target="_blank" rel="noopener noreferrer" style={{ color: T.accent, fontWeight: 700, textDecoration: "underline" }}>
              Facebook GrammarPro
            </a>.
          </div>
        </div>
      </div>

      {/* Checkout Modal (SePay VA & Dynamic VietQR) */}
      <Modal
        isOpen={Boolean(selectedPlan)}
        onClose={() => {
          if (selectedPlan && !sepayOrder && userId) {
            fetch("/api/monetization/overview", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
              },
              body: JSON.stringify({ action: "track_event", user_id: userId, event_name: "CHECKOUT_ABANDONED", metadata: { planCode: selectedPlan.code } }),
            }).catch(() => {});
          }
          setSepayOrder(null);
          setCheckoutError("");
          setSelectedPlan(null);
        }}
        title={
          selectedPlan
            ? sepayOrder
              ? `Quét mã VietQR: ${selectedPlan.name_vi}`
              : `Thanh toán: ${selectedPlan.name_vi}`
            : "Thanh toán VIP"
        }
        isLight={isLight}
        maxWidth="540px"
      >
        {selectedPlan && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {checkoutError && (
              <Alert tone="danger" isLight={isLight}>
                {checkoutError}
              </Alert>
            )}

            {!sepayOrder ? (
              <>
                <div style={{ backgroundColor: T.bgElevated, padding: "0.85rem", borderRadius: "10px", border: `1px solid ${T.borderSubtle}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem" }}>
                    <span style={{ color: T.textSecondary }}>Giá gói niêm yết:</span>
                    <strong style={{ color: T.textHeading }}>{Number(selectedPlan.price_vnd).toLocaleString()}đ</strong>
                  </div>
                  {couponPreview && (
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", color: T.success, marginTop: "0.25rem" }}>
                      <span>Giảm giá ({couponPreview.couponApplied}):</span>
                      <strong>-{Number(couponPreview.discountVnd).toLocaleString()}đ</strong>
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1rem", fontWeight: 800, color: T.accent, marginTop: "0.45rem", paddingTop: "0.45rem", borderTop: `1px solid ${T.borderSubtle}` }}>
                    <span>Tổng thanh toán:</span>
                    <span>{Number(couponPreview ? couponPreview.finalPrice : selectedPlan.price_vnd).toLocaleString()}đ</span>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: T.accentBg,
                    border: `1px solid ${T.accentBorder}`,
                    borderRadius: "10px",
                    padding: "0.75rem 0.85rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.25rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "0.84rem", fontWeight: 800, color: T.textHeading, display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                      <KitIcon name="bank" size={16} />
                      <span>Chuyển khoản VietQR ngân hàng (Tự động kích hoạt)</span>
                    </span>
                    <Badge tone={sepayGateway?.account_number ? "success" : "warning"} isLight={isLight}>
                      {sepayGateway?.account_number ? `${sepayGateway.bank_code} • Sẵn sàng` : "Đang cập nhật"}
                    </Badge>
                  </div>
                  <div style={{ fontSize: "0.76rem", color: T.textSecondary, lineHeight: 1.45 }}>
                    Quét mã VietQR bằng mọi app Ngân hàng Việt Nam. Hệ thống đối soát tự động và mở khóa VIP sau 1–5 giây, không tự động gia hạn.
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-end" }}>
                  <div style={{ flex: 1 }}>
                    <Input
                      label={
                        Number(selectedPlan?.price_vnd || 0) >= 50000
                          ? "Mã ưu đãi (Thử WELCOME15 hoặc STUDENT20):"
                          : "Mã ưu đãi (áp dụng cho gói từ 50.000đ trở lên):"
                      }
                      isLight={isLight}
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      error={couponError}
                      placeholder="Nhập mã giảm giá..."
                    />
                  </div>
                  <Button variant="secondary" isLight={isLight} onClick={handleValidateCoupon}>
                    Áp dụng
                  </Button>
                </div>

                {!userId && (
                  <div
                    style={{
                      backgroundColor: T.warningBg,
                      border: `1px solid ${T.warningBorder}`,
                      borderRadius: "10px",
                      padding: "0.8rem 0.9rem",
                      fontSize: "0.78rem",
                      color: T.text,
                      lineHeight: 1.5,
                    }}
                  >
                    <strong>Bước 1/2:</strong> Đăng nhập hoặc tạo tài khoản <strong>Email</strong> để hệ thống tạo mã VietQR riêng gắn tự động với tài khoản của bạn.
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", flexWrap: "wrap" }}>
                  <Button variant="ghost" isLight={isLight} onClick={() => setSelectedPlan(null)}>
                    Đóng
                  </Button>
                  {!userId ? (
                    <Button
                      variant="primary"
                      isLight={isLight}
                      onClick={() => requireGuestAuth()}
                    >
                      Đăng nhập / Đăng ký để mở mã VietQR →
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      isLight={isLight}
                      disabled={checkoutBusy}
                      onClick={() => handleCheckoutAction("create_sepay_order", selectedPlan)}
                    >
                      {checkoutBusy ? "Đang tạo mã VietQR..." : "Tạo mã VietQR thanh toán →"}
                    </Button>
                  )}
                </div>
                <p style={{ margin: "0.55rem 0 0", fontSize: "0.75rem", lineHeight: 1.55, color: T.textMuted, textAlign: "right" }}>
                  Bằng việc tạo mã &amp; thanh toán, bạn xác nhận đã đọc và đồng ý với{" "}
                  <a href="/dieu-khoan" target="_blank" rel="noopener noreferrer" style={{ color: T.accent, fontWeight: 600 }}>Điều khoản sử dụng</a>,{" "}
                  <a href="/bao-mat" target="_blank" rel="noopener noreferrer" style={{ color: T.accent, fontWeight: 600 }}>Chính sách bảo mật</a> &amp;{" "}
                  <a href="/chinh-sach-hoan-tien" target="_blank" rel="noopener noreferrer" style={{ color: T.accent, fontWeight: 600 }}>Chính sách hoàn tiền</a>.
                </p>
              </>
            ) : (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                    gap: "0.9rem",
                    alignItems: "center",
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.borderSubtle}`,
                    borderRadius: "12px",
                    padding: "0.9rem",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem" }}>
                    <div
                      style={{
                        backgroundColor: "#ffffff",
                        padding: "0.65rem",
                        borderRadius: "10px",
                        border: `1px solid ${T.border}`,
                      }}
                    >
                      <img
                        src={sepayOrder.gateway.qr_url}
                        alt={`VietQR SePay ${sepayOrder.order_code}`}
                        style={{ width: "200px", height: "200px", objectFit: "contain", display: "block" }}
                      />
                    </div>
                    <span style={{ fontSize: "0.7rem", color: T.textMuted }}>
                      Quét bằng App Ngân hàng (VietQR / NAPAS 247)
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.8rem" }}>
                    <div>
                      <div style={{ fontSize: "0.7rem", color: T.textMuted }}>Ngân hàng thụ hưởng:</div>
                      <strong style={{ color: T.textHeading }}>{sepayOrder.gateway.bank_code}</strong>
                    </div>

                    <div>
                      <div style={{ fontSize: "0.7rem", color: T.textMuted }}>Số tài khoản nhận:</div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                        <strong style={{ color: T.textHeading, fontSize: "0.9rem" }}>{sepayOrder.gateway.account_number}</strong>
                        <Button
                          size="sm"
                          variant="secondary"
                          isLight={isLight}
                          onClick={() => copyText("acc", sepayOrder.gateway.account_number)}
                          style={{ fontSize: "0.68rem", minHeight: "24px", padding: "0 0.45rem" }}
                        >
                          {copiedField === "acc" ? "✓ Đã copy" : "Copy"}
                        </Button>
                      </div>
                    </div>

                    {sepayOrder.gateway.account_name && (
                      <div>
                        <div style={{ fontSize: "0.7rem", color: T.textMuted }}>Chủ tài khoản:</div>
                        <strong style={{ color: T.textHeading }}>{sepayOrder.gateway.account_name}</strong>
                      </div>
                    )}

                    <div>
                      <div style={{ fontSize: "0.7rem", color: T.textMuted }}>Số tiền chính xác:</div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                        <strong style={{ color: T.success, fontSize: "0.95rem" }}>
                          {Number(sepayOrder.transaction?.final_amount_vnd || 0).toLocaleString()}đ
                        </strong>
                        <Button
                          size="sm"
                          variant="secondary"
                          isLight={isLight}
                          onClick={() => copyText("amount", sepayOrder.transaction?.final_amount_vnd || 0)}
                          style={{ fontSize: "0.68rem", minHeight: "24px", padding: "0 0.45rem" }}
                        >
                          {copiedField === "amount" ? "✓ Đã copy" : "Copy"}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: "0.7rem", color: T.textMuted }}>Nội dung chuyển khoản (Bắt buộc):</div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                        <code
                          style={{
                            fontSize: "0.86rem",
                            fontWeight: 800,
                            color: T.accent,
                            backgroundColor: T.accentBg,
                            border: `1px solid ${T.accentBorder}`,
                            padding: "0.18rem 0.45rem",
                            borderRadius: "6px",
                          }}
                        >
                          {sepayOrder.order_code}
                        </code>
                        <Button
                          size="sm"
                          variant="secondary"
                          isLight={isLight}
                          onClick={() => copyText("code", sepayOrder.order_code)}
                          style={{ fontSize: "0.68rem", minHeight: "24px", padding: "0 0.45rem" }}
                        >
                          {copiedField === "code" ? "✓ Đã copy" : "Copy"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <Alert tone="info" icon="hourglass" isLight={isLight}>
                  Hệ thống tự động kiểm tra giao dịch mỗi 3 giây. Giữ nguyên nội dung <strong>{sepayOrder.order_code}</strong> và số tiền để tự động mở khóa VIP ngay khi tiền vào!
                </Alert>

                <div
                  style={{
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.borderSubtle}`,
                    borderRadius: "10px",
                    padding: "0.75rem 0.9rem",
                    fontSize: "0.76rem",
                    color: T.textSecondary,
                    lineHeight: 1.5,
                  }}
                >
                  <div style={{ fontWeight: 800, color: T.textHeading, marginBottom: "0.3rem" }}>
                    Cần hỗ trợ kích hoạt hoặc chuyển nhầm nội dung?
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                    <a
                      href="https://zalo.me/0901569147"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        padding: "0.3rem 0.65rem",
                        borderRadius: "999px",
                        backgroundColor: T.accentBg,
                        border: `1px solid ${T.accentBorder}`,
                        color: T.accent,
                        fontWeight: 700,
                        textDecoration: "none",
                      }}
                    >
                      Zalo hỗ trợ: 0901 569 147
                    </a>
                    <a
                      href="https://www.facebook.com/Grammarprovn"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        padding: "0.3rem 0.65rem",
                        borderRadius: "999px",
                        backgroundColor: T.card,
                        border: `1px solid ${T.border}`,
                        color: T.textHeading,
                        fontWeight: 700,
                        textDecoration: "none",
                      }}
                    >
                      Facebook GrammarPro
                    </a>
                    <span style={{ color: T.textMuted }}>• trandat120995@gmail.com</span>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                  <Button
                    variant="ghost"
                    isLight={isLight}
                    onClick={() => {
                      setSepayOrder(null);
                      setCheckoutError("");
                    }}
                  >
                    ← Đổi mã giảm giá
                  </Button>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <Button
                      variant="secondary"
                      isLight={isLight}
                      onClick={() => {
                        setSepayOrder(null);
                        setCheckoutError("");
                        setSelectedPlan(null);
                      }}
                    >
                      Đóng
                    </Button>
                    <Button
                      variant="primary"
                      icon="refresh"
                      isLight={isLight}
                      disabled={checkingSepay}
                      onClick={() => checkSepayOrderStatus(sepayOrder.order_code, false)}
                    >
                      {checkingSepay ? "Đang kiểm tra..." : "Kiểm tra đã chuyển khoản"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Transparent 2-Click Cancel Flow Modal */}
      <Modal
        isOpen={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        title="Hủy Gia Hạn Gói VIP (Minh bạch 2 Chạm)"
        isLight={isLight}
        maxWidth="480px"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          <Alert tone="info" isLight={isLight}>
            Toàn bộ lịch sử học tập, Streak, XP, Sổ tay câu sai và Mastery của bạn sẽ được bảo lưu 100% khi quay về gói Free.
          </Alert>
          <Input
            label="Lý do hủy (giúp chúng tôi cải thiện dịch vụ):"
            isLight={isLight}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <Button variant="ghost" isLight={isLight} onClick={() => setCancelConfirmOpen(false)}>
              Giữ lại gói VIP
            </Button>
            <Button variant="danger" isLight={isLight} disabled={checkoutBusy} onClick={() => handleCheckoutAction("cancel")}>
              Xác nhận Hủy VIP ngay
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
