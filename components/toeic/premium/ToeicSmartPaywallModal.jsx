import React, { useEffect, useState } from 'react';
import { KitIcon } from '../../ui-2026/KitIcon';
import { PAYWALL_TRIGGERS, recordPaywallImpression } from '../../../lib/toeic/subscription/paywall-trigger-manager';
import { ToeicBadge } from '../ui';
import { SITE_OWNER } from '../../../lib/legal/site-owner';
import { getCachedMonetizationOverview, prefetchMonetizationData } from '../../monetization/MonetizationHub';

const VIP_HIGHLIGHTS = [
  'Mở khóa toàn bộ kho đề TOEIC 2026 & New TOEIC 2027 (Parts 1–7)',
  'Phân tích Sentence X-Ray & lời giải chi tiết 3 cấp độ không giới hạn',
  'Phòng luyện Dictation 540 audio & 1.000 từ vựng FSRS-4.5 trọn bộ',
  'Cố vấn AI Study Coach & lộ trình khắc phục điểm yếu Error DNA',
];

/**
 * Zero-Pricing TOEIC VIP Unlock Modal
 * - Zero pricing tables, zero currency mentions, zero online checkout
 * - Guides user to enter a VIP Key in VIP Hub or contact Zalo Admin
 */
export default function ToeicSmartPaywallModal({
  isOpen = false,
  onClose,
  triggerId = 'TRG_01_MILESTONE_LOCKED',
}) {
  const [flags, setFlags] = useState(
    () => getCachedMonetizationOverview()?.displayFlags || { showPricingBanner: false, enableAutoPayment: false }
  );

  useEffect(() => {
    if (!isOpen) return;
    recordPaywallImpression(triggerId);
    prefetchMonetizationData().then(() => {
      const latest = getCachedMonetizationOverview()?.displayFlags;
      if (latest) setFlags(latest);
    });
  }, [isOpen, triggerId]);

  if (!isOpen) return null;

  const triggerInfo = PAYWALL_TRIGGERS[triggerId] || PAYWALL_TRIGGERS.TRG_01_MILESTONE_LOCKED;

  const handleOpenVipHub = () => {
    if (typeof window !== 'undefined') {
      window.location.href = `/?view=vip&source=toeic_${triggerId}`;
    }
  };

  return (
    <div
      className="toeic-drawer-overlay"
      style={{ alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={onClose}
    >
      <div
        className="toeic-card"
        style={{
          width: '100%',
          maxWidth: '580px',
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: '2rem',
          borderRadius: '1.5rem',
          backgroundColor: 'var(--ds-card)',
          borderColor: 'var(--ds-card-border)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '1px solid var(--ds-border)',
            backgroundColor: 'var(--ds-bg-elevated)',
            color: 'var(--ds-text)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '0.9rem',
          }}
          title="Đóng"
          aria-label="Đóng hộp thoại"
        >
          ✕
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <ToeicBadge variant="accent">TÍNH NĂNG VIP</ToeicBadge>
        </div>

        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem', fontWeight: 800, color: 'var(--ds-text-heading)', paddingRight: '2rem' }}>
          {triggerInfo?.title || 'Mở khóa toàn bộ hệ sinh thái luyện thi TOEIC VIP'}
        </h2>
        <p style={{ margin: '0 0 1.25rem', fontSize: '0.92rem', color: 'var(--ds-text-secondary)', lineHeight: 1.6 }}>
          {triggerInfo?.subtitle || 'Kích hoạt quyền VIP để truy cập không giới hạn các đề mô phỏng, Sentence X-Ray, Dictation và AI Tutor.'}
        </p>

        <div
          style={{
            backgroundColor: 'var(--ds-bg-elevated)',
            border: '1px solid var(--ds-border)',
            borderRadius: '1rem',
            padding: '1rem 1.15rem',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-text-muted)', marginBottom: '0.65rem', textTransform: 'uppercase' }}>
            Quyền lợi khi mở khóa VIP
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--ds-text)' }}>
            {VIP_HIGHLIGHTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div
          style={{
            backgroundColor: 'var(--ds-accent-bg)',
            border: '1px solid var(--ds-accent-border)',
            borderRadius: '0.85rem',
            padding: '0.85rem 1rem',
            fontSize: '0.84rem',
            color: 'var(--ds-text)',
            lineHeight: 1.55,
            marginBottom: '1.25rem',
          }}
        >
          <strong>Cách mở khóa VIP:</strong>{' '}
          {flags.enableAutoPayment
            ? 'Quét mã VietQR tự động mở khóa 24/7 trong 5–15 giây, nhập Mã VIP Key hoặc nhắn trực tiếp Zalo Admin để được hỗ trợ.'
            : 'Nhắn tin trực tiếp cho Zalo Admin (kèm Username của bạn) để được hướng dẫn kích hoạt hoặc nhận Mã VIP Key nhập trực tiếp trên web.'}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.65rem 1rem',
              borderRadius: '0.75rem',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'transparent',
              color: 'var(--ds-text-secondary)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Để sau
          </button>
          <a
            href={SITE_OWNER.zaloHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.65rem 1.15rem',
              borderRadius: '0.75rem',
              backgroundColor: 'var(--ds-btn-primary)',
              color: 'var(--ds-text-on-accent)',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <KitIcon name="crown" size={16} />
            <span>Liên hệ Zalo Admin</span>
          </a>
          <button
            type="button"
            onClick={handleOpenVipHub}
            style={{
              padding: '0.65rem 1.15rem',
              borderRadius: '0.75rem',
              border: '1px solid var(--ds-accent-border)',
              backgroundColor: flags.enableAutoPayment ? 'var(--ds-btn-primary)' : 'var(--ds-bg-elevated)',
              color: flags.enableAutoPayment ? 'var(--ds-text-on-accent)' : 'var(--ds-accent)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {flags.enableAutoPayment
              ? 'Mở khóa VIP (VietQR / VIP Key) →'
              : flags.showPricingBanner
              ? 'Xem Bảng giá & Nhập VIP Key →'
              : 'Nhập VIP Key →'}
          </button>
        </div>
      </div>
    </div>
  );
}
