import React, { useState, useEffect, useCallback } from "react";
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
    title: "40 Đề TOEIC 2026 & New TOEIC 2027",
    desc: "Làm bài chế độ Thực hành & Thi thật, phân tích Sentence X-Ray và ma trận Tốc độ × Độ chính xác.",
  },
  {
    icon: "bot",
    title: "AI Study Coach & Lộ trình cá nhân hóa",
    desc: "Hỏi đáp trực tiếp theo lỗ hổng Error DNA, tự động tạo bài luyện bù đắp và đề thi tương đồng.",
  },
  {
    icon: "brain",
    title: "1.000 Từ vựng FSRS-4.5 & 540 Audio Dictation",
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

/**
 * Zero-PII & Non-E-Commerce VIP Unlock Hub
 * - Zero pricing tables, zero currency amounts, zero online payment gateways
 * - Supports: (1) Anonymous VIP Key Redemption & (2) Direct Zalo Admin Manual Activation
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
              ? `Bạn đang sở hữu quyền truy cập đầy đủ vào toàn bộ bài học, đề TOEIC, Sentence X-Ray và AI Coach. Hiệu lực đến: ${formatViDate(expiresAt)}.`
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
          {/* ACTIVATION GRID: 2 WAYS TO UNLOCK VIP */}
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
