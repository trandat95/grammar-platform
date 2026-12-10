import React from 'react';
import { KitIcon } from '../ui-2026/KitIcon';
import { ToeicBadge, ToeicButton } from '../toeic/ui';
import { SITE_OWNER } from '../../lib/legal/site-owner';

const THPT_VIP_BENEFITS = [
  'Mở khóa trọn bộ 20 Đề Độc Quyền 2027 + toàn bộ 81 Đề Sở/Trường',
  'Xuất & In PDF đề thi + đáp án chi tiết chuẩn khổ A4 để luyện tay',
  'Luyện 3 câu cùng dạng ngay khi làm sai & Phân tích tốc độ 6 phần',
  'Dùng chung 1 quyền VIP cho cả 12 Chuyên đề Ngữ pháp + 40 Đề TOEIC',
];

/**
 * Zero-Pricing THPT VIP Unlock Modal (aligned with Phase 10 Anonymous VIP Key Hub).
 */
export default function ThptVipUnlockModal({
  isOpen = false,
  onClose,
  title = 'Mở khóa trọn bộ Kho Đề & Xuất PDF THPT VIP',
  subtitle = 'Tài khoản mới có 100 phút dùng thử VIP (tối đa 30 phút/ngày) để trải nghiệm toàn trang, hoặc nhập mã kích hoạt VIP không giới hạn.',
}) {
  if (!isOpen) return null;

  const handleGoVip = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/?view=vip&source=thpt';
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1350,
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        className="toeic-card"
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '1.65rem',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '1px solid var(--ds-border)',
            backgroundColor: 'var(--ds-bg-elevated)',
            color: 'var(--ds-text)',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          ✕
        </button>

        <div style={{ marginBottom: '0.65rem' }}>
          <ToeicBadge variant="warning">ĐẶC QUYỀN TÀI KHOẢN VIP</ToeicBadge>
        </div>

        <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.25rem', fontWeight: 900, color: 'var(--ds-text-heading)', paddingRight: '1.5rem' }}>
          {title}
        </h2>
        <p style={{ margin: '0 0 1.1rem', fontSize: '0.88rem', color: 'var(--ds-text-secondary)', lineHeight: 1.58 }}>
          {subtitle}
        </p>

        <div
          style={{
            padding: '0.95rem 1.05rem',
            borderRadius: '12px',
            backgroundColor: 'var(--ds-bg-elevated)',
            border: '1px solid var(--ds-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
            marginBottom: '1.2rem',
          }}
        >
          {THPT_VIP_BENEFITS.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.84rem', color: 'var(--ds-text)', lineHeight: 1.45 }}>
              <span style={{ color: 'var(--ds-success)', flexShrink: 0, marginTop: '2px' }}>
                <KitIcon name="check-circle" size={15} />
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <ToeicButton variant="primary" onClick={handleGoVip} style={{ width: '100%' }}>
            Kích hoạt VIP / Nhập Mã VIP &rarr;
          </ToeicButton>
          <a
            href={SITE_OWNER?.zaloUrl || 'https://zalo.me/0901569147'}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '40px',
              borderRadius: '10px',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-bg-elevated)',
              color: 'var(--ds-accent)',
              fontSize: '0.82rem',
              fontWeight: 800,
              textDecoration: 'none',
            }}
          >
            Nhắn Zalo Admin hỗ trợ kích hoạt nhanh
          </a>
        </div>
      </div>
    </div>
  );
}
