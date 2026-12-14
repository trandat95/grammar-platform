import React, { useState, useEffect } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { Alert, Badge, Button, Modal } from "../design-system";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { SITE_OWNER } from "../../lib/legal/site-owner";
import { getCachedMonetizationOverview, prefetchMonetizationData } from "./MonetizationHub";

/**
 * Zero-PII & Compliance-First VIP Access Modal
 * - Zero pricing, zero currency amounts, zero online checkout
 * - Directs learners to redeem an anonymous VIP Key or contact Zalo Admin
 */
export default function SmartPaywallModal({
  isOpen = false,
  onClose,
  onDismiss,
  paywallContext = null,
  psychology = {},
  abVariant = "control",
  featurePreview = null,
  isGuest = false,
  onOpenFullPricing,
  onRequireRegister,
  isLight = false,
}) {
  const [flags, setFlags] = useState(
    () => getCachedMonetizationOverview()?.displayFlags || { showPricingBanner: false, enableAutoPayment: false }
  );

  useEffect(() => {
    if (!isOpen) return;
    prefetchMonetizationData().then(() => {
      const latest = getCachedMonetizationOverview()?.displayFlags;
      if (latest) setFlags(latest);
    });
  }, [isOpen]);

  if (!isOpen) return null;
  const T = getThemeTokens(isLight);
  const cfg = paywallContext?.config || {};

  const title =
    abVariant === "progress_anchored"
      ? psychology.progressHighlight || cfg.title_vi || "Mở khóa Tính năng Học tập Nâng cao VIP"
      : cfg.title_vi || "Khám phá Hệ sinh thái Ngữ pháp Cá nhân hóa VIP";

  const handleDismiss = () => {
    if (onDismiss && cfg.trigger_key) {
      onDismiss(cfg.trigger_key);
    }
    if (onClose) onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleDismiss} title="Mở Khóa Tính Năng VIP" isLight={isLight} maxWidth="560px">
      <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
        <div
          style={{
            backgroundColor: T.accentBg,
            border: `1px solid ${T.accentBorder}`,
            borderRadius: "12px",
            padding: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.85rem",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
              <Badge tone="accent" isLight={isLight}>
                Tính năng VIP nâng cao
              </Badge>
            </div>
            <h3 style={{ margin: "0 0 0.35rem", fontSize: "1.02rem", fontWeight: 800, color: T.textHeading }}>
              {title}
            </h3>
            <p style={{ margin: 0, fontSize: "0.84rem", color: T.textSecondary, lineHeight: 1.5 }}>
              {cfg.subtitle_vi ||
                psychology.personalizedHook ||
                "Mở khóa toàn bộ 2.939 câu bài tập, AI Study Coach, Sentence X-Ray & Lộ trình cá nhân hóa."}
            </p>
          </div>
          <img
            src={MASCOT_PATHS.vip}
            alt="Cú Tri Thức VIP"
            width={68}
            height={68}
            style={{ width: "68px", height: "68px", objectFit: "contain", flexShrink: 0 }}
          />
        </div>

        {psychology.goalGradientHint && (
          <Alert tone="info" isLight={isLight}>
            <strong>Tiến độ của bạn:</strong> {psychology.goalGradientHint}
          </Alert>
        )}

        {featurePreview && (
          <div
            style={{
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.borderSubtle}`,
              borderRadius: "10px",
              padding: "0.85rem",
            }}
          >
            <div style={{ fontSize: "0.78rem", fontWeight: 800, color: T.textMuted, marginBottom: "0.25rem" }}>
              TÍNH NĂNG ĐANG CHỌN:
            </div>
            <div style={{ fontSize: "0.9rem", fontWeight: 700, color: T.textHeading }}>{featurePreview.title}</div>
            <div style={{ fontSize: "0.8rem", color: T.textSecondary, marginTop: "0.2rem" }}>{featurePreview.description}</div>
          </div>
        )}

        {isGuest && (
          <Alert tone="warning" isLight={isLight}>
            <strong>Yêu cầu tài khoản:</strong> Bạn đang truy cập ở chế độ Khách. Hãy tạo tài khoản bằng <strong>Biệt danh (Username)</strong> để kích hoạt và lưu quyền VIP của bạn.
          </Alert>
        )}

        <div
          style={{
            fontSize: "0.82rem",
            color: T.textSecondary,
            backgroundColor: T.bgElevated,
            padding: "0.8rem 0.9rem",
            borderRadius: "10px",
            border: `1px solid ${T.borderSubtle}`,
            lineHeight: 1.55,
          }}
        >
          <strong>Hướng dẫn mở khóa VIP:</strong>{" "}
          {flags.enableAutoPayment ? (
            <>
              Bạn có thể <strong>quét mã VietQR tự động kích hoạt 24/7</strong>, nhập <strong>Mã VIP Key</strong> ngay trong trung tâm VIP hoặc nhắn trực tiếp{" "}
            </>
          ) : (
            <>
              Bạn có thể nhập <strong>Mã kích hoạt VIP (VIP Key)</strong> ngay trong trung tâm VIP hoặc nhắn trực tiếp{" "}
            </>
          )}
          <a href={SITE_OWNER.zaloHref} target="_blank" rel="noopener noreferrer" style={{ color: T.accent, fontWeight: 700, textDecoration: "underline" }}>
            Zalo Admin
          </a>{" "}
          (kèm tên đăng nhập Username) để được hướng dẫn mở khóa nhanh chóng.
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", flexWrap: "wrap", gap: "0.6rem" }}>
          <Button variant="ghost" isLight={isLight} onClick={handleDismiss}>
            Để sau
          </Button>
          {isGuest && onRequireRegister && (
            <Button
              variant="secondary"
              icon="edit"
              isLight={isLight}
              onClick={() => {
                if (onClose) onClose();
                onRequireRegister();
              }}
            >
              Tạo tài khoản
            </Button>
          )}
          <a
            href={SITE_OWNER.zaloHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0.55rem 1rem",
              borderRadius: "8px",
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.border}`,
              color: T.textHeading,
              fontWeight: 700,
              fontSize: "0.85rem",
              textDecoration: "none",
            }}
          >
            Liên hệ Zalo Admin
          </a>
          <Button
            variant="primary"
            isLight={isLight}
            onClick={() => {
              if (onOpenFullPricing) onOpenFullPricing();
              if (onClose) onClose();
            }}
          >
            {flags.enableAutoPayment
              ? "Mở khóa VIP (VietQR / VIP Key) →"
              : flags.showPricingBanner
              ? "Xem Bảng giá & Nhập VIP Key →"
              : "Nhập VIP Key & Chi tiết →"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
