import React, { useState, useEffect, useCallback, useRef } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { Alert, Badge, Button, Input, Skeleton } from "../design-system";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import KitIcon from "../ui-2026/KitIcon";
import { SITE_OWNER } from "../../lib/legal/site-owner";

const VIP_BENEFITS = [
  {
    icon: "books",
    title: "2.939 câu bài tập & 53 bài học trọn bộ",
    desc: "Mở khóa toàn bộ 12 chuyên đề ngữ pháp kèm lời giải sư phạm 3 cấp độ và 8 sơ đồ trực quan.",
  },
  {
    icon: "target",
    title: "81 Đề TN THPT 2026–2027 & 40 Đề TOEIC",
    desc: "Làm bài chế độ Luyện tập & Thi thật bấm giờ, phân tích Sentence X-Ray 5 tầng và xuất báo cáo tiến độ.",
  },
  {
    icon: "bot",
    title: "AI Study Coach & Lộ trình cá nhân hóa",
    desc: "Hỏi đáp trực tiếp theo lỗ hổng Error DNA, tự động tạo bài luyện bù đắp và đề thi tương đồng.",
  },
  {
    icon: "brain",
    title: "1.919 Từ vựng Ôn Tập Thông Minh & 1.620 Audio Nghe Chép",
    desc: "Ôn tập giãn cách thông minh không giới hạn thẻ, luyện nghe chép chính tả đa tốc độ US/UK.",
  },
];

// Client-side SWR cache for VIP entitlement overview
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

function formatViDate(iso) {
  if (!iso) return "Không giới hạn";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatVnd(val) {
  const n = Number(val || 0);
  if (!Number.isFinite(n) || n <= 0) return "0đ";
  return `${n.toLocaleString("vi-VN")}đ`;
}

function getCycleLabel(cycle) {
  switch (String(cycle || "").toLowerCase()) {
    case "monthly":
      return "/ tháng";
    case "quarterly":
      return "/ 3 tháng";
    case "yearly":
      return "/ năm";
    case "lifetime":
      return "trọn đời";
    default:
      return "";
  }
}

function getPlanSubHint(plan) {
  const price = Number(plan?.price_vnd || 0);
  const cyc = String(plan?.billing_cycle || "").toLowerCase();
  if (cyc === "yearly" && price > 0) {
    return `Chỉ ~${Math.round(price / 12).toLocaleString("vi-VN")}đ/tháng · Tiết kiệm nhất`;
  }
  if (cyc === "quarterly" && price > 0) {
    return `~${Math.round(price / 3).toLocaleString("vi-VN")}đ/tháng · Lý tưởng nước rút mùa thi`;
  }
  if (cyc === "lifetime") {
    return "Thanh toán 1 lần · Mở khóa vĩnh viễn mọi cập nhật";
  }
  return "Mở khóa toàn bộ TOEIC + THPT + Ngữ pháp trong 30 ngày";
}

/**
 * Dynamic VIP Unlock Hub
 * - Always keeps: (1) Anonymous VIP Key Redemption & (2) Direct Zalo Admin Manual Activation
 * - Dynamically controlled from Admin switches:
 *   - showPricingBanner: displays VIP Pricing Banner & Plan Grid
 *   - enableAutoPayment: enables SePay VietQR automatic checkout & live status polling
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
  const [vipKeyInput, setVipKeyInput] = useState("");
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [redeemError, setRedeemError] = useState("");
  const [redeemSuccess, setRedeemSuccess] = useState("");
  const [checkoutBusyPlan, setCheckoutBusyPlan] = useState(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [sepayOrder, setSepayOrder] = useState(null);
  const [sepayPaidMessage, setSepayPaidMessage] = useState("");
  const [copiedField, setCopiedField] = useState("");
  const [showCouponBox, setShowCouponBox] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [manualCheckBusy, setManualCheckBusy] = useState(false);
  const qrBoxRef = useRef(null);

  const isGuest = !userId || userId === "guest";

  const fetchOverview = useCallback(
    async (force = false) => {
      if (force) invalidateMonetizationClientCache();
      setLoading(true);
      try {
        const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
        const url = !isGuest
          ? `/api/monetization/overview?user_id=${encodeURIComponent(userId)}`
          : "/api/monetization/overview";
        const res = await fetch(url, { headers });
        const json = await res.json();
        if (json?.success) {
          monetizationOverviewCache.set(cacheKey, json);
          setData(json);
          if (onEntitlementSync && json.entitlement) {
            onEntitlementSync(json.entitlement);
          }
        }
      } catch {
        // Non-blocking
      } finally {
        setLoading(false);
      }
    },
    [userId, authToken, isGuest, cacheKey, onEntitlementSync]
  );

  useEffect(() => {
    fetchOverview(false);
  }, [fetchOverview]);

  // Refresh flags smoothly when user switches back to this tab (instant Admin toggle reflection)
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const onVis = () => {
      if (document.visibilityState === "visible") {
        fetchOverview(true);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [fetchOverview]);

  // If Admin turns OFF auto-payment while a QR box is open, close it cleanly
  useEffect(() => {
    if (data?.displayFlags && !data.displayFlags.enableAutoPayment && sepayOrder) {
      setSepayOrder(null);
    }
  }, [data?.displayFlags, sepayOrder]);

  const checkSepayStatusOnce = useCallback(async () => {
    if (!sepayOrder?.order_code || !authToken) return false;
    try {
      const res = await fetch(
        `/api/monetization/sepay-status?order_code=${encodeURIComponent(sepayOrder.order_code)}`,
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      const json = await res.json();
      if (res.ok && json?.paid) {
        setSepayOrder(null);
        setSepayPaidMessage(
          "Thanh toán VietQR thành công! Tài khoản của bạn đã được nâng cấp VIP tự động."
        );
        await fetchOverview(true);
        return true;
      }
    } catch {}
    return false;
  }, [sepayOrder, authToken, fetchOverview]);

  // Poll SePay VietQR order status every 3.5s while an active QR order is open
  useEffect(() => {
    if (!sepayOrder?.order_code || !authToken) return undefined;
    const timer = setInterval(() => {
      checkSepayStatusOnce();
    }, 3500);
    return () => clearInterval(timer);
  }, [sepayOrder, authToken, checkSepayStatusOnce]);

  const handleManualVerifyClick = async () => {
    setManualCheckBusy(true);
    try {
      const paid = await checkSepayStatusOnce();
      if (!paid) {
        setCopiedField("not_yet");
        setTimeout(() => setCopiedField(""), 2500);
      }
    } finally {
      setManualCheckBusy(false);
    }
  };

  const handleCopyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(String(value || ""));
      setCopiedField(label);
      setTimeout(() => setCopiedField(""), 1800);
    } catch {}
  };

  const handleStartVietQrCheckout = async (plan) => {
    setCheckoutError("");
    setSepayPaidMessage("");
    if (isGuest || !authToken) {
      setCheckoutError("Vui lòng đăng nhập hoặc tạo tài khoản trước khi thanh toán VietQR tự động.");
      if (onRequireLogin) onRequireLogin();
      return;
    }
    setCheckoutBusyPlan(plan.code);
    try {
      const res = await fetch("/api/monetization/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          action: "create_sepay_order",
          plan_code: plan.code,
          provider: "sepay",
          coupon_code: couponInput.trim() ? couponInput.trim().toUpperCase() : null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setCheckoutError(json?.error || "Không thể khởi tạo mã VietQR lúc này. Bạn vẫn có thể liên hệ Zalo Admin.");
        return;
      }
      setSepayOrder({
        plan,
        order_code: json.order_code,
        transaction: json.transaction || {},
        gateway: json.gateway || {},
      });
      setTimeout(() => {
        qrBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    } catch {
      setCheckoutError("Lỗi kết nối máy chủ thanh toán. Vui lòng thử lại hoặc nhắn Zalo Admin.");
    } finally {
      setCheckoutBusyPlan(null);
    }
  };

  const handleRedeemKey = async (e) => {
    e.preventDefault();
    setRedeemError("");
    setRedeemSuccess("");

    if (isGuest || !authToken) {
      setRedeemError("Vui lòng đăng nhập hoặc tạo tài khoản (Username) trước khi nhập Mã VIP Key.");
      return;
    }

    const cleanCode = vipKeyInput.trim().toUpperCase();
    if (cleanCode.length < 6) {
      setRedeemError("Vui lòng nhập đầy đủ Mã kích hoạt VIP (ví dụ: VIP-XXXX-XXXX).");
      return;
    }

    setRedeemBusy(true);
    try {
      const res = await fetch("/api/vip/redeem-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ code: cleanCode }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setRedeemError(json?.error || "Mã VIP Key không hợp lệ hoặc đã được sử dụng.");
        return;
      }
      setVipKeyInput("");
      setRedeemSuccess(
        json.message || "Kích hoạt VIP thành công! Toàn bộ tính năng nâng cao đã được mở khóa."
      );
      await fetchOverview(true);
    } catch {
      setRedeemError("Không thể kết nối máy chủ kích hoạt. Vui lòng thử lại sau.");
    } finally {
      setRedeemBusy(false);
    }
  };

  const entitlement = data?.entitlement || {};
  const displayFlags = data?.displayFlags || { showPricingBanner: false, enableAutoPayment: false };
  const plans = Array.isArray(data?.plans) ? data.plans : [];
  const showPricingSection = (displayFlags.showPricingBanner || displayFlags.enableAutoPayment) && plans.length > 0;
  const hasVip = Boolean(
    entitlement.hasVipAccess || entitlement.effectiveRole === "VIP" || entitlement.effectiveRole === "ADMIN"
  );
  const expiresAt = entitlement.vipExpiresAt || entitlement.subscription?.current_period_end || null;

  return (
    <div style={{ maxWidth: "960px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* HERO HEADER */}
      <div
        style={{
          backgroundColor: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: "20px",
          padding: "1.75rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1.25rem",
          flexWrap: "wrap",
        }}
      >
        <div style={{ flex: 1, minWidth: "240px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.6rem" }}>
            <Badge tone={hasVip ? "success" : "accent"} isLight={isLight}>
              {hasVip ? "VIP ĐANG HOẠT ĐỘNG" : "TRUNG TÂM MỞ KHÓA VIP"}
            </Badge>
          </div>
          <h1 style={{ margin: "0 0 0.5rem", fontSize: "clamp(1.35rem, 2.5vw, 1.85rem)", fontWeight: 800, color: T.textHeading }}>
            {hasVip ? "Tài khoản của bạn đã mở khóa quyền VIP" : "Mở khóa toàn bộ tính năng học tập VIP"}
          </h1>
          <p style={{ margin: 0, fontSize: "0.92rem", color: T.textSecondary, lineHeight: 1.65 }}>
            {hasVip
              ? `Bạn đang sở hữu quyền truy cập đầy đủ vào 53 bài học, 81 đề THPT, 40 đề TOEIC, Sentence X-Ray và AI Coach. Hiệu lực đến: ${formatViDate(expiresAt)}.`
              : displayFlags.enableAutoPayment
              ? "Quét mã VietQR tự động kích hoạt VIP 24/7 trong 5–15 giây, hoặc nhập Mã VIP Key / liên hệ trực tiếp Zalo Admin bên dưới."
              : "Nhập Mã kích hoạt VIP (VIP Key) hoặc liên hệ trực tiếp Zalo Admin để được hướng dẫn mở khóa nhanh cho tài khoản của bạn."}
          </p>
        </div>
        <img
          src={MASCOT_PATHS.vip}
          alt="GrammarPro VIP"
          width={88}
          height={88}
          style={{ width: "88px", height: "88px", objectFit: "contain", flexShrink: 0 }}
        />
      </div>

      {loading && !data ? (
        <Skeleton height="160px" isLight={isLight} />
      ) : (
        <>
          {/* DYNAMIC VIP PRICING BANNER & AUTO VIETQR CHECKOUT (Controlled from Admin switches) */}
          {showPricingSection && (
            <div
              style={{
                backgroundColor: T.card,
                border: `1.5px solid ${T.accentBorder}`,
                borderRadius: "18px",
                padding: "1.4rem",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.3rem" }}>
                    <Badge tone="accent" isLight={isLight}>
                      {displayFlags.enableAutoPayment ? "THANH TOÁN VIETQR TỰ ĐỘNG 24/7" : "BẢNG GIÁ GÓI VIP"}
                    </Badge>
                  </div>
                  <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: T.textHeading }}>
                    Chọn gói VIP phù hợp với lộ trình luyện thi của bạn
                  </h2>
                  <p style={{ margin: "0.2rem 0 0", fontSize: "0.84rem", color: T.textSecondary }}>
                    {displayFlags.enableAutoPayment
                      ? "Quét mã VietQR để hệ thống tự động mở khóa VIP trong 5–15 giây, hoặc dùng Mã VIP Key / Zalo Admin bên dưới."
                      : "Chọn gói phù hợp rồi nhắn Zalo Admin để nhận mã kích hoạt VIP nhanh trong 1 phút."}
                  </p>
                </div>

                {displayFlags.enableAutoPayment && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => setShowCouponBox((prev) => !prev)}
                      style={{
                        background: "transparent",
                        border: `1px dashed ${T.accentBorder}`,
                        color: T.accent,
                        borderRadius: "8px",
                        padding: "0.35rem 0.65rem",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {couponInput.trim() ? `Mã ưu đãi: ${couponInput.trim().toUpperCase()}` : "🎟️ Có mã giảm giá?"}
                    </button>
                    {showCouponBox && (
                      <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                        <Input
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Nhập mã giảm giá..."
                          aria-label="Mã giảm giá"
                          isLight={isLight}
                        />
                        {couponInput && (
                          <Button size="sm" variant="secondary" isLight={isLight} onClick={() => setCouponInput("")}>
                            Xóa
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {sepayPaidMessage && (
                <Alert tone="success" isLight={isLight}>
                  {sepayPaidMessage}
                </Alert>
              )}
              {checkoutError && (
                <Alert tone="danger" isLight={isLight}>
                  {checkoutError}
                </Alert>
              )}

              {/* ACTIVE VIETQR CHECKOUT BOX */}
              {sepayOrder && displayFlags.enableAutoPayment && (
                <div
                  ref={qrBoxRef}
                  style={{
                    backgroundColor: T.bgElevated,
                    border: `1.5px solid ${T.accent}`,
                    borderRadius: "14px",
                    padding: "1.15rem",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                    gap: "1rem",
                    alignItems: "center",
                  }}
                >
                  {(() => {
                    const qrImgUrl = `https://qr.sepay.vn/img?acc=${encodeURIComponent(
                      sepayOrder.gateway?.account_number || ""
                    )}&bank=${encodeURIComponent(
                      sepayOrder.gateway?.bank_code || "MBBank"
                    )}&amount=${encodeURIComponent(
                      sepayOrder.transaction?.final_amount_vnd || sepayOrder.plan?.price_vnd || 0
                    )}&des=${encodeURIComponent(
                      sepayOrder.order_code || ""
                    )}&template=${encodeURIComponent(sepayOrder.gateway?.qr_template || "compact")}`;
                    return (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
                        <img
                          src={qrImgUrl}
                          alt="Mã thanh toán VietQR SePay"
                          style={{
                            width: "210px",
                            height: "210px",
                            objectFit: "contain",
                            backgroundColor: "#ffffff",
                            borderRadius: "12px",
                            padding: "0.45rem",
                            border: `1px solid ${T.border}`,
                          }}
                        />
                        <a
                          href={qrImgUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: "0.76rem", fontWeight: 700, color: T.accent, textDecoration: "underline" }}
                        >
                          Mở / Lưu ảnh QR cho điện thoại ↗
                        </a>
                        <span style={{ fontSize: "0.74rem", color: T.textMuted, textAlign: "center" }}>
                          {copiedField === "not_yet"
                            ? "Chưa ghi nhận giao dịch mới — hệ thống vẫn đang chờ ngân hàng..."
                            : "Tự động kiểm tra giao dịch mỗi 3.5 giây..."}
                        </span>
                      </div>
                    );
                  })()}

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.86rem", color: T.textPrimary }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                      <strong style={{ fontSize: "0.98rem", color: T.textHeading }}>
                        Gói: {sepayOrder.plan?.name_vi || sepayOrder.plan?.name || sepayOrder.plan?.code}
                      </strong>
                      <Button size="sm" variant="secondary" isLight={isLight} onClick={() => setSepayOrder(null)}>
                        Đóng QR
                      </Button>
                    </div>
                    <div>
                      Ngân hàng: <strong>{sepayOrder.gateway?.bank_code || "MBBank"}</strong>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span>
                        Số tài khoản: <strong>{sepayOrder.gateway?.account_number || "—"}</strong>
                      </span>
                      {sepayOrder.gateway?.account_number && (
                        <Button
                          size="sm"
                          variant="secondary"
                          isLight={isLight}
                          onClick={() => handleCopyText("acc", sepayOrder.gateway.account_number)}
                        >
                          {copiedField === "acc" ? "Đã chép" : "Chép STK"}
                        </Button>
                      )}
                    </div>
                    {sepayOrder.gateway?.account_name && (
                      <div>
                        Chủ tài khoản: <strong>{sepayOrder.gateway.account_name}</strong>
                      </div>
                    )}
                    <div>
                      Số tiền:{" "}
                      <strong style={{ color: T.accent, fontSize: "1rem" }}>
                        {formatVnd(sepayOrder.transaction?.final_amount_vnd || sepayOrder.plan?.price_vnd)}
                      </strong>
                      {sepayOrder.transaction?.coupon_code && (
                        <span style={{ marginLeft: "0.45rem", fontSize: "0.76rem", color: T.success, fontWeight: 700 }}>
                          (Đã áp mã {sepayOrder.transaction.coupon_code})
                        </span>
                      )}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span>
                        Nội dung CK: <code style={{ fontWeight: 800 }}>{sepayOrder.order_code}</code>
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        isLight={isLight}
                        onClick={() => handleCopyText("code", sepayOrder.order_code)}
                      >
                        {copiedField === "code" ? "Đã chép" : "Chép nội dung"}
                      </Button>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.2rem" }}>
                      <Button
                        size="sm"
                        variant="primary"
                        isLight={isLight}
                        disabled={manualCheckBusy}
                        onClick={handleManualVerifyClick}
                      >
                        {manualCheckBusy ? "Đang kiểm tra..." : "✓ Đã chuyển khoản — Kiểm tra ngay"}
                      </Button>
                    </div>
                    <p style={{ margin: "0.15rem 0 0", fontSize: "0.78rem", color: T.textMuted, lineHeight: 1.5 }}>
                      Giữ nguyên đúng nội dung chuyển khoản để hệ thống SePay tự động mở khóa VIP ngay sau khi nhận tiền.
                    </p>
                  </div>
                </div>
              )}

              {/* PLAN CARDS GRID */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: "0.85rem" }}>
                {plans.map((plan) => {
                  const isRecommended =
                    Boolean(plan.is_recommended) ||
                    String(plan.code || "").toUpperCase() === "VIP_YEARLY";
                  const isSelectedQr = sepayOrder?.plan?.code === plan.code;
                  const hasDiscount = Number(plan.compare_at_vnd || 0) > Number(plan.price_vnd || 0);
                  return (
                    <div
                      key={plan.code}
                      style={{
                        backgroundColor: T.bgElevated,
                        border:
                          isSelectedQr
                            ? `2px solid ${T.success || T.accent}`
                            : isRecommended
                            ? `1.5px solid ${T.accent}`
                            : `1px solid ${T.borderSubtle}`,
                        borderRadius: "14px",
                        padding: "1rem",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.35rem", marginBottom: "0.35rem", minHeight: "22px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "0.9rem", fontWeight: 800, color: T.textHeading }}>
                            {plan.name_vi || plan.name || plan.code}
                          </span>
                          {plan.badge_text && (
                            <Badge tone="accent" isLight={isLight}>
                              {plan.badge_text}
                            </Badge>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "baseline", gap: "0.35rem", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "1.35rem", fontWeight: 900, color: T.accent }}>
                            {formatVnd(plan.price_vnd)}
                          </span>
                          <span style={{ fontSize: "0.78rem", color: T.textMuted }}>
                            {getCycleLabel(plan.billing_cycle)}
                          </span>
                        </div>
                        {hasDiscount && (
                          <div style={{ fontSize: "0.76rem", color: T.textMuted, textDecoration: "line-through", marginTop: "0.1rem" }}>
                            {formatVnd(plan.compare_at_vnd)}
                          </div>
                        )}
                        <div style={{ fontSize: "0.76rem", color: T.textSecondary, marginTop: "0.4rem", lineHeight: 1.45 }}>
                          {getPlanSubHint(plan)}
                        </div>
                      </div>

                      {displayFlags.enableAutoPayment ? (
                        <Button
                          variant={isRecommended || isSelectedQr ? "primary" : "secondary"}
                          isLight={isLight}
                          disabled={checkoutBusyPlan === plan.code}
                          onClick={() => handleStartVietQrCheckout(plan)}
                        >
                          {checkoutBusyPlan === plan.code
                            ? "Đang tạo QR..."
                            : isSelectedQr
                            ? "✓ Đang hiển thị mã QR"
                            : "Thanh toán VietQR"}
                        </Button>
                      ) : (
                        <a
                          href={SITE_OWNER.zaloHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minHeight: "38px",
                            padding: "0.45rem 0.75rem",
                            borderRadius: "10px",
                            backgroundColor: isRecommended ? T.btnPrimary || T.accent : T.card,
                            border: isRecommended ? "none" : `1px solid ${T.border}`,
                            color: isRecommended ? T.textOnAccent || "#ffffff" : T.textHeading,
                            fontWeight: 700,
                            fontSize: "0.82rem",
                            textDecoration: "none",
                          }}
                        >
                          Đăng ký qua Zalo
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACTIVATION GRID: ALWAYS KEEP VIP KEY REDEMPTION + ZALO ADMIN */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1rem" }}>
            {/* OPTION 1: VIP KEY REDEMPTION */}
            <div
              style={{
                backgroundColor: T.card,
                border: `1px solid ${T.cardBorder}`,
                borderRadius: "16px",
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.85rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <KitIcon name="crown" size={20} />
                <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: T.textHeading }}>
                  Cách 1: Nhập Mã VIP Key ẩn danh
                </h2>
              </div>
              <p style={{ margin: 0, fontSize: "0.86rem", color: T.textSecondary, lineHeight: 1.55 }}>
                Nếu bạn đã có mã kích hoạt (dạng <code>VIP-XXXX-XXXX</code>), nhập vào ô bên dưới để hệ thống mở khóa VIP tự động ngay lập tức.
              </p>

              {isGuest ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                  <Alert tone="warning" isLight={isLight}>
                    Hãy đăng nhập hoặc tạo tài khoản bằng <strong>Biệt danh (Username)</strong> để áp dụng Mã VIP Key.
                  </Alert>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {onRequireRegister && (
                      <Button variant="primary" isLight={isLight} onClick={onRequireRegister}>
                        Tạo tài khoản mới
                      </Button>
                    )}
                    {onRequireLogin && (
                      <Button variant="secondary" isLight={isLight} onClick={onRequireLogin}>
                        Đăng nhập
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRedeemKey} style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
                  <Input
                    value={vipKeyInput}
                    onChange={(e) => setVipKeyInput(e.target.value.toUpperCase())}
                    placeholder="Nhập mã VIP-XXXX-XXXX..."
                    aria-label="Mã kích hoạt VIP"
                    isLight={isLight}
                  />
                  {redeemError && (
                    <Alert tone="danger" isLight={isLight}>
                      {redeemError}
                    </Alert>
                  )}
                  {redeemSuccess && (
                    <Alert tone="success" isLight={isLight}>
                      {redeemSuccess}
                    </Alert>
                  )}
                  <Button type="submit" variant="primary" isLight={isLight} disabled={redeemBusy}>
                    {redeemBusy ? "Đang kích hoạt..." : "Kích hoạt Mã VIP Key"}
                  </Button>
                </form>
              )}
            </div>

            {/* OPTION 2: CONTACT ZALO ADMIN */}
            <div
              style={{
                backgroundColor: T.card,
                border: `1px solid ${T.accentBorder}`,
                borderRadius: "16px",
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "0.85rem",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <KitIcon name="compass" size={20} />
                  <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: T.textHeading }}>
                    Cách 2: Liên hệ Zalo Admin mở khóa
                  </h2>
                </div>
                <p style={{ margin: 0, fontSize: "0.86rem", color: T.textSecondary, lineHeight: 1.6 }}>
                  Chưa có mã kích hoạt? Nhắn trực tiếp qua <strong>Zalo Admin</strong> và gửi <strong>Username (Biệt danh)</strong> tài khoản của bạn để được hướng dẫn mở khóa VIP trực tiếp hoặc nhận VIP Key.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <a
                  href={SITE_OWNER.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "44px",
                    padding: "0.65rem 1.1rem",
                    borderRadius: "10px",
                    backgroundColor: T.btnPrimary || T.accent,
                    color: T.textOnAccent || "#ffffff",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    textDecoration: "none",
                  }}
                >
                  Nhắn Zalo Admin để mở khóa VIP
                </a>
                <a
                  href={SITE_OWNER.facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "42px",
                    padding: "0.55rem 1rem",
                    borderRadius: "10px",
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.border}`,
                    color: T.textHeading,
                    fontWeight: 600,
                    fontSize: "0.86rem",
                    textDecoration: "none",
                  }}
                >
                  Hỗ trợ qua Facebook Fanpage
                </a>
              </div>
            </div>
          </div>

          {/* VIP BENEFITS LIST */}
          <div
            style={{
              backgroundColor: T.card,
              border: `1px solid ${T.cardBorder}`,
              borderRadius: "16px",
              padding: "1.5rem",
            }}
          >
            <h2 style={{ margin: "0 0 1rem", fontSize: "1.05rem", fontWeight: 800, color: T.textHeading }}>
              Toàn bộ quyền lợi khi mở khóa VIP
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.9rem" }}>
              {VIP_BENEFITS.map((b) => (
                <div
                  key={b.title}
                  style={{
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.borderSubtle}`,
                    borderRadius: "12px",
                    padding: "1rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.4rem", color: T.accent }}>
                    <KitIcon name={b.icon} size={18} />
                    <strong style={{ fontSize: "0.9rem", color: T.textHeading }}>{b.title}</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: T.textSecondary, lineHeight: 1.55 }}>{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
