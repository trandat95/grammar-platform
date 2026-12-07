import React, { useState, useEffect } from 'react';
import FocusTrapModal2026 from '../ui-2026/FocusTrapModal2026';
import AccountProfileCard from './AccountProfileCard';
import GrammarProLogo from '../ui-2026/GrammarProLogo';
import KitIcon from '../ui-2026/KitIcon';
import { MASCOT_PATHS } from '../ui-2026/assetMap';

/**
 * UnifiedAuthModal Component
 * Accessible authentication and user profile dialog for all pages.
 * Displays AccountProfileCard when logged in, or Login/Signup form when guest.
 * Strict Design Token Discipline: 100% var(--ds-*).
 */
export default function UnifiedAuthModal({
  isOpen = false,
  onClose,
  currentUser,
  activeAuthToken,
  userTracker,
  savedMistakesCount = 0,
  savedVocabCount = 0,
  isLight,
  onLogin,
  onSignUp,
  onLogout,
  onRefreshUser
}) {
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSwitchForm, setShowSwitchForm] = useState(false);
  const [detectedLight, setDetectedLight] = useState(true);

  useEffect(() => {
    if (typeof isLight === 'boolean') {
      setDetectedLight(isLight);
      return;
    }
    if (typeof document === 'undefined') return;
    const syncTheme = () => {
      const themeAttr = document.documentElement.getAttribute('data-theme');
      setDetectedLight(themeAttr !== 'dark');
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, [isLight, isOpen]);

  const effectiveIsLight = typeof isLight === 'boolean' ? isLight : detectedLight;

  if (!isOpen) return null;

  const isGuest = !currentUser || currentUser.isGuest || currentUser.id === 'guest';
  const showProfile = !isGuest && !showSwitchForm;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      if (authTab === 'login') {
        if (!email.trim() || !password) {
          setErrorMsg('Vui lòng nhập đầy đủ email và mật khẩu');
          setIsSubmitting(false);
          return;
        }
        const res = await onLogin(email.trim(), password);
        if (!res.success) {
          setErrorMsg(res.error || 'Đăng nhập không thành công');
        } else {
          setShowSwitchForm(false);
        }
      } else {
        if (!name.trim() || !email.trim() || !password) {
          setErrorMsg('Vui lòng điền đầy đủ họ tên, email và mật khẩu');
          setIsSubmitting(false);
          return;
        }
        if (password.length < 6) {
          setErrorMsg('Mật khẩu cần tối thiểu 6 ký tự');
          setIsSubmitting(false);
          return;
        }
        const res = await onSignUp(email.trim(), password, name.trim());
        if (!res.success) {
          setErrorMsg(res.error || 'Đăng ký không thành công');
        } else {
          setShowSwitchForm(false);
        }
      }
    } catch (err) {
      setErrorMsg('Lỗi kết nối máy chủ xác thực');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FocusTrapModal2026
      id="unified-auth-modal"
      isOpen={isOpen}
      onClose={() => {
        setErrorMsg('');
        setShowSwitchForm(false);
        if (onClose) onClose();
      }}
      title={
        showProfile
          ? 'Hồ sơ Tài khoản, Gói VIP & Tiến độ'
          : authTab === 'login'
          ? 'Đăng nhập tài khoản'
          : 'Đăng ký thành viên mới'
      }
      maxWidth={showProfile ? '580px' : '440px'}
      padding="24px"
    >
      {showProfile ? (
        <div>
          <AccountProfileCard
            currentUser={currentUser}
            authToken={activeAuthToken}
            completedLessonsCount={(userTracker?.completedLessons || []).length}
            totalLessonsCount={53}
            userTracker={userTracker}
            savedMistakesCount={savedMistakesCount}
            savedVocabCount={savedVocabCount}
            isLight={effectiveIsLight}
            onOpenVipHub={() => {
              if (onClose) onClose();
              if (typeof window !== 'undefined') window.location.href = '/?view=vip';
            }}
            onOpenGamificationHub={() => {
              if (onClose) onClose();
              if (typeof window !== 'undefined') window.location.href = '/?view=gamification';
            }}
            onSwitchAccount={() => {
              setErrorMsg('');
              setAuthTab('login');
              setShowSwitchForm(true);
            }}
            onLogout={async () => {
              if (onLogout) await onLogout();
              if (onClose) onClose();
            }}
            onEntitlementSync={onRefreshUser}
          />
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '0.65rem' }}>
            <img
              src={MASCOT_PATHS.welcome}
              alt="Cú Tri Thức GrammarPro"
              width={68}
              height={68}
              style={{ width: '68px', height: '68px', objectFit: 'contain', marginBottom: '0.35rem' }}
            />
            <GrammarProLogo variant="auth" />
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--ds-success)', fontWeight: 600, textAlign: 'center', marginBottom: '0.85rem' }}>
            Tặng ngay 200 phút đầu dùng đủ tính năng VIP miễn phí (0đ) khi tạo tài khoản
          </div>

          {/* TAB SWITCHER */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', padding: '0.25rem', backgroundColor: 'var(--ds-bg-elevated)', borderRadius: 'var(--ds-radius-md)', border: '1px solid var(--ds-border)' }}>
            <button
              type="button"
              onClick={() => { setAuthTab('login'); setErrorMsg(''); }}
              style={{
                flex: 1,
                padding: '0.5rem',
                borderRadius: 'var(--ds-radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 700,
                border: 'none',
                backgroundColor: authTab === 'login' ? 'var(--ds-card)' : 'transparent',
                color: authTab === 'login' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                cursor: 'pointer',
                boxShadow: authTab === 'login' ? 'var(--ds-shadow-sm)' : 'none'
              }}
            >
              Đăng Nhập
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('register'); setErrorMsg(''); }}
              style={{
                flex: 1,
                padding: '0.5rem',
                borderRadius: 'var(--ds-radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 700,
                border: 'none',
                backgroundColor: authTab === 'register' ? 'var(--ds-card)' : 'transparent',
                color: authTab === 'register' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                cursor: 'pointer',
                boxShadow: authTab === 'register' ? 'var(--ds-shadow-sm)' : 'none'
              }}
            >
              Đăng Ký
            </button>
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--ds-radius-md)',
                backgroundColor: 'var(--ds-danger-bg)',
                border: '1px solid var(--ds-danger-border)',
                color: 'var(--ds-danger)',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '1rem'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <KitIcon name="warning" size={16} />
                <span>{errorMsg}</span>
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {authTab === 'register' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-secondary)', marginBottom: '0.35rem' }}>
                  Họ và tên
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--ds-radius-md)',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text)',
                    fontSize: '0.9rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-secondary)', marginBottom: '0.35rem' }}>
                Địa chỉ Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--ds-radius-md)',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  color: 'var(--ds-text)',
                  fontSize: '0.9rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-secondary)', marginBottom: '0.35rem' }}>
                Mật khẩu
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  style={{
                    width: '100%',
                    padding: '0.65rem 2.6rem 0.65rem 0.85rem',
                    borderRadius: 'var(--ds-radius-md)',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text)',
                    fontSize: '0.9rem',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  style={{
                    position: 'absolute',
                    right: '0.5rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--ds-text-muted)',
                    cursor: 'pointer',
                    padding: '0.25rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="toeic-btn toeic-btn-primary"
              style={{
                width: '100%',
                padding: '0.75rem',
                fontSize: '0.95rem',
                fontWeight: 800,
                marginTop: '0.5rem',
                justifyContent: 'center'
              }}
            >
              {isSubmitting
                ? 'Đang xử lý...'
                : authTab === 'login'
                ? 'Đăng Nhập Tài Khoản'
                : 'Đăng Ký Tài Khoản'}
            </button>

            <p style={{ margin: '0.35rem 0 0', fontSize: '0.74rem', lineHeight: 1.5, color: 'var(--ds-text-muted)', textAlign: 'center' }}>
              Bằng việc tiếp tục, bạn đồng ý với{' '}
              <a href="/dieu-khoan" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ds-accent)', fontWeight: 600 }}>Điều khoản sử dụng</a>{' '}
              và{' '}
              <a href="/bao-mat" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ds-accent)', fontWeight: 600 }}>Chính sách bảo mật</a>{' '}
              (người dùng dưới 16 tuổi cần có sự đồng ý của phụ huynh/người giám hộ).
            </p>

            {!isGuest && showSwitchForm && (
              <button
                type="button"
                onClick={() => setShowSwitchForm(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--ds-accent)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textAlign: 'center',
                  marginTop: '0.25rem'
                }}
              >
                &larr; Quay lại hồ sơ tài khoản
              </button>
            )}
          </form>
        </div>
      )}
    </FocusTrapModal2026>
  );
}
