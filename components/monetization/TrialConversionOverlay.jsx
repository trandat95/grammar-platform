import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { KitIcon } from '../ui-2026/KitIcon';
import { SITE_OWNER } from '../../lib/legal/site-owner';
import { getCachedMonetizationOverview, prefetchMonetizationData } from './MonetizationHub';

function readLocalStudySummary() {
  if (typeof window === 'undefined') {
    return { username: '', thptAttempts: 0, thptMistakes: 0 };
  }
  let username = '';
  let thptAttempts = 0;
  let thptMistakes = 0;
  try {
    const activeUser = JSON.parse(window.localStorage.getItem('grammar_active_user') || 'null');
    username = activeUser?.username || activeUser?.email || '';
  } catch {}
  try {
    const attempts = JSON.parse(window.localStorage.getItem('gp_thpt_exam_attempts_v1') || '[]');
    if (Array.isArray(attempts)) thptAttempts = attempts.length;
  } catch {}
  try {
    const mistakes = JSON.parse(window.localStorage.getItem('gp_thpt_mistakes_v1') || '[]');
    if (Array.isArray(mistakes)) thptMistakes = mistakes.length;
  } catch {}
  return { username, thptAttempts, thptMistakes };
}

/**
 * High-Intent Trial Conversion Overlay (Zero-Pricing Compliant):
 * 1. Soft 5-minute warning toast (dismissible, once/day)
 * 2. 0-minute Daily 30m Cap / 100m Trial Exhausted Summary Modal with 1-tap Zalo Admin message copy
 */
export default function TrialConversionOverlay({
  showWarnToast = false,
  showCapModal = false,
  onDismissWarn,
  onCloseCapModal,
  stats = {},
  userIdentity = '',
}) {
  const [copied, setCopied] = useState(false);
  const [summary, setSummary] = useState({ username: '', thptAttempts: 0, thptMistakes: 0 });
  const [flags, setFlags] = useState(
    () => getCachedMonetizationOverview()?.displayFlags || { showPricingBanner: false, enableAutoPayment: false }
  );

  useEffect(() => {
    if (showCapModal || showWarnToast) {
      setSummary(readLocalStudySummary());
      prefetchMonetizationData().then(() => {
        const latest = getCachedMonetizationOverview()?.displayFlags;
        if (latest) setFlags(latest);
      });
    }
  }, [showCapModal, showWarnToast]);

  const dailyRem = Number(stats.dailyRemainingMinutes ?? 0);
  const dailyCap = Number(stats.dailyCapMinutes ?? 30);
  const totalRem = Number(stats.remainingMinutes ?? 0);
  const totalCap = Number(stats.capMinutes ?? 100);
  const isTotalExhausted = totalRem <= 0;

  const accountLabel = userIdentity || summary.username || 'tài khoản của mình';
  const zaloUrl = SITE_OWNER?.zaloUrl || 'https://zalo.me/0901569147';
  const prefilledZaloText = `Chào Admin GrammarPro, mình muốn kích hoạt VIP cho tài khoản: ${accountLabel} để học không giới hạn.`;

  const handleCopyAndOpenZalo = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prefilledZaloText);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 3000);
      }
    } catch {}
    if (typeof window !== 'undefined') {
      window.open(zaloUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      {/* 1. NON-BLOCKING 5-MINUTE WARNING TOAST */}
      {showWarnToast && !showCapModal && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            top: '4.25rem',
            right: '1rem',
            left: 'auto',
            maxWidth: 'min(360px, calc(100vw - 1.5rem))',
            zIndex: 1200,
            padding: '0.85rem 0.95rem',
            borderRadius: '14px',
            backgroundColor: 'var(--ds-card)',
            border: '1.5px solid var(--ds-warning-border)',
            boxShadow: 'var(--ds-shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.72rem',
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
                color: 'var(--ds-warning)',
              }}
            >
              <KitIcon name="bolt" size={14} />
              <span>Còn {dailyRem} phút dùng thử VIP hôm nay</span>
            </span>
            <button
              type="button"
              onClick={onDismissWarn}
              aria-label="Đóng thông báo"
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--ds-text-muted)',
                fontWeight: 800,
                cursor: 'pointer',
                padding: '0 4px',
              }}
            >
              ✕
            </button>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5 }}>
            Kích hoạt VIP ngay để làm trọn bài không gián đoạn và bảo lưu{' '}
            <strong style={{ color: 'var(--ds-text-heading)' }}>{totalRem}/{totalCap} phút</strong> thử còn lại.
          </div>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <Link
              href="/?view=vip&source=warn_5m"
              rel="nofollow"
              onClick={onDismissWarn}
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '34px',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                backgroundColor: 'var(--ds-btn-primary)',
                color: 'var(--ds-text-on-accent)',
                fontSize: '0.78rem',
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              Mở khóa VIP &rarr;
            </Link>
            <button
              type="button"
              onClick={onDismissWarn}
              style={{
                minHeight: '34px',
                padding: '0.35rem 0.7rem',
                borderRadius: '8px',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-bg-elevated)',
                color: 'var(--ds-text-secondary)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Để sau
            </button>
          </div>
        </div>
      )}

      {/* 2. 0-MINUTE DAILY 30M CAP / 100M EXHAUSTED CONVERSION MODAL */}
      {showCapModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tổng kết trải nghiệm VIP hôm nay"
          onClick={onCloseCapModal}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1400,
            backgroundColor: 'rgba(15, 23, 42, 0.62)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '470px',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '18px',
              backgroundColor: 'var(--ds-card)',
              border: '1.5px solid var(--ds-accent-border)',
              boxShadow: 'var(--ds-shadow-lg, 0 20px 48px rgba(0,0,0,0.28))',
              padding: '1.45rem 1.35rem',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={onCloseCapModal}
              aria-label="Đóng hộp thoại"
              style={{
                position: 'absolute',
                top: '0.9rem',
                right: '0.9rem',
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

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: '999px',
                backgroundColor: 'var(--ds-warning-bg)',
                border: '1px solid var(--ds-warning-border)',
                color: 'var(--ds-warning)',
                fontSize: '0.72rem',
                fontWeight: 900,
                textTransform: 'uppercase',
                marginBottom: '0.65rem',
              }}
            >
              <KitIcon name="bolt" size={13} />
              <span>
                {isTotalExhausted ? 'HOÀN THÀNH 100 PHÚT DÙNG THỬ VIP' : `ĐÃ DÙNG HẾT ${dailyCap} PHÚT VIP HÔM NAY`}
              </span>
            </div>

            <h2
              style={{
                margin: '0 0 0.45rem',
                fontSize: '1.2rem',
                fontWeight: 900,
                color: 'var(--ds-text-heading)',
                lineHeight: 1.35,
                paddingRight: '1.75rem',
              }}
            >
              {isTotalExhausted
                ? 'Bạn đã hoàn thành 100 phút trải nghiệm toàn bộ hệ sinh thái VIP'
                : 'Hôm nay bạn đã học đủ 30 phút VIP rất hiệu quả!'}
            </h2>

            <p style={{ margin: '0 0 1rem', fontSize: '0.86rem', color: 'var(--ds-text-secondary)', lineHeight: 1.55 }}>
              {isTotalExhausted
                ? 'Kích hoạt tài khoản VIP ngay để tiếp tục mở khóa Mổ xẻ câu X-Ray, trọn bộ 81+ đề THPT, 40 đề TOEIC và 2.939 câu Ngữ pháp.'
                : `Quỹ dùng thử của bạn vẫn còn ${totalRem}/${totalCap} phút và sẽ tự động mở lại lúc 00:00 ngày mai. Nếu muốn học liền mạch không giới hạn ngay hôm nay, bạn có thể kích hoạt VIP.`}
            </p>

            {/* Personal Progress Anchor Strip */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '0.55rem',
                marginBottom: '1rem',
              }}
            >
              <div
                style={{
                  padding: '0.65rem 0.75rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  border: '1px solid var(--ds-border)',
                }}
              >
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                  Hạn mức VIP hôm nay
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 900, color: 'var(--ds-warning)', marginTop: '2px' }}>
                  {dailyCap}/{dailyCap} phút
                </div>
              </div>
              <div
                style={{
                  padding: '0.65rem 0.75rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  border: '1px solid var(--ds-border)',
                }}
              >
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                  Quỹ thử còn bảo lưu
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 900, color: 'var(--ds-accent)', marginTop: '2px' }}>
                  {totalRem}/{totalCap} phút
                </div>
              </div>
            </div>

            {(summary.thptAttempts > 0 || summary.thptMistakes > 0) && (
              <div
                style={{
                  padding: '0.6rem 0.8rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--ds-success-bg)',
                  border: '1px solid var(--ds-success-border)',
                  fontSize: '0.8rem',
                  color: 'var(--ds-success)',
                  fontWeight: 700,
                  marginBottom: '1rem',
                }}
              >
                Tiến độ của bạn ({summary.thptAttempts} lượt thi THPT, {summary.thptMistakes} câu trong Sổ lỗi sai) luôn được lưu an toàn 100%.
              </div>
            )}

            {/* 2 High-Conversion Zero-Pricing Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <Link
                href="/?view=vip&source=daily_cap"
                rel="nofollow"
                onClick={onCloseCapModal}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '44px',
                  padding: '0.55rem 1rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--ds-btn-primary)',
                  color: 'var(--ds-text-on-accent)',
                  fontSize: '0.88rem',
                  fontWeight: 900,
                  textDecoration: 'none',
                }}
              >
                {flags.enableAutoPayment
                  ? 'Nâng Cấp VIP Tự Động (VietQR / VIP Key) →'
                  : flags.showPricingBanner
                  ? 'Xem Bảng Giá VIP & Nhập Mã Kích Hoạt →'
                  : 'Nhập Mã Kích Hoạt VIP Không Giới Hạn →'}
              </Link>

              <button
                type="button"
                onClick={handleCopyAndOpenZalo}
                className="ds-focusable"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  minHeight: '42px',
                  padding: '0.5rem 0.9rem',
                  borderRadius: '10px',
                  border: '1.5px solid var(--ds-accent-border)',
                  backgroundColor: 'var(--ds-accent-bg)',
                  color: 'var(--ds-accent)',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                <KitIcon name="check-circle" size={15} />
                <span>
                  {copied
                    ? 'Đã copy tin nhắn kèm tài khoản! Đang mở Zalo Admin...'
                    : 'Copy tin nhắn & Nhắn Zalo Admin kích hoạt trong 30 giây'}
                </span>
              </button>

              <button
                type="button"
                onClick={onCloseCapModal}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--ds-text-muted)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  padding: '0.35rem',
                  cursor: 'pointer',
                }}
              >
                Tiếp tục ôn Sổ câu sai &amp; Từ vựng miễn phí
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
