import React, { useState, useEffect } from 'react';
import FocusTrapModal2026 from '../ui-2026/FocusTrapModal2026';
import AccountProfileCard from './AccountProfileCard';
import GrammarProLogo from '../ui-2026/GrammarProLogo';
import { MASCOT_PATHS } from '../ui-2026/assetMap';
import { validateUsername } from '../../lib/auth/zero-pii-auth';
import { AuthService } from '../../services/auth.service';

/**
 * UnifiedAuthModal Component (Zero-PII Username-Only Edition)
 * - No email, no real name, no phone number, no Google/Social OAuth
 * - One-time Recovery Code display after registration or password reset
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
  onRefreshUser,
}) {
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register' | 'reset'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryInput, setRecoveryInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSwitchForm, setShowSwitchForm] = useState(false);
  const [detectedLight, setDetectedLight] = useState(true);

  // One-time Recovery Code screen state
  const [issuedRecoveryCode, setIssuedRecoveryCode] = useState(null);
  const [issuedUsername, setIssuedUsername] = useState('');
  const [savedCodeConfirmed, setSavedCodeConfirmed] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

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
  const showRecoveryScreen = Boolean(issuedRecoveryCode);
  const showProfile = !showRecoveryScreen && !isGuest && !showSwitchForm;

  const resetFormState = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setShowSwitchForm(false);
    setIssuedRecoveryCode(null);
    setIssuedUsername('');
    setSavedCodeConfirmed(false);
    setCopiedCode(false);
  };

  const handleCopyRecovery = async () => {
    if (!issuedRecoveryCode) return;
    try {
      await navigator.clipboard.writeText(issuedRecoveryCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {}
  };

  const handleDownloadRecovery = () => {
    if (!issuedRecoveryCode || typeof window === 'undefined') return;
    const content = `GrammarPro.io.vn - Ma khoi phuc tai khoan\nUsername: ${issuedUsername}\nRecovery Code: ${issuedRecoveryCode}\n(Hay luu giu ma nay an toan. He thong chi hien thi 1 lan duy nhat.)\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grammarpro-recovery-${issuedUsername || 'account'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    try {
      if (authTab === 'login') {
        if (!username.trim() || !password) {
          setErrorMsg('Vui lòng nhập đầy đủ Biệt danh (Username) và mật khẩu.');
          return;
        }
        const res = await onLogin(username.trim(), password);
        if (!res?.success) {
          setErrorMsg(res?.error || 'Sai biệt danh hoặc mật khẩu.');
        } else {
          setShowSwitchForm(false);
        }
      } else if (authTab === 'register') {
        const check = validateUsername(username);
        if (!check.valid) {
          setErrorMsg(check.error);
          return;
        }
        if (password.length < 6) {
          setErrorMsg('Mật khẩu cần tối thiểu 6 ký tự.');
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg('Mật khẩu nhập lại chưa khớp. Vui lòng kiểm tra lại.');
          return;
        }
        const res = await onSignUp(check.username, password);
        if (!res?.success) {
          setErrorMsg(res?.error || 'Đăng ký không thành công.');
        } else if (res?.recoveryCode) {
          setIssuedRecoveryCode(res.recoveryCode);
          setIssuedUsername(res.username || check.username);
          setSavedCodeConfirmed(false);
          setConfirmPassword('');
          setShowSwitchForm(false);
        } else {
          setConfirmPassword('');
          setShowSwitchForm(false);
        }
      } else if (authTab === 'reset') {
        const check = validateUsername(username);
        if (!check.valid) {
          setErrorMsg(check.error);
          return;
        }
        if (!recoveryInput.trim()) {
          setErrorMsg('Vui lòng nhập Mã khôi phục (GP-REC-XXXX-XXXX).');
          return;
        }
        if (password.length < 6) {
          setErrorMsg('Mật khẩu mới cần tối thiểu 6 ký tự.');
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg('Mật khẩu mới nhập lại chưa khớp. Vui lòng kiểm tra lại.');
          return;
        }
        const res = await AuthService.resetPasswordWithRecoveryCode(
          check.username,
          recoveryInput.trim(),
          password
        );
        if (res?.newRecoveryCode) {
          setIssuedRecoveryCode(res.newRecoveryCode);
          setIssuedUsername(res.username || check.username);
          setSavedCodeConfirmed(false);
          setSuccessMsg('Đặt lại mật khẩu thành công!');
          setPassword('');
          setConfirmPassword('');
          setRecoveryInput('');
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Lỗi kết nối máy chủ xác thực.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FocusTrapModal2026
      id="unified-auth-modal"
      isOpen={isOpen}
      onClose={() => {
        if (showRecoveryScreen && !savedCodeConfirmed) {
          setErrorMsg('Vui lòng tích xác nhận đã lưu Mã khôi phục trước khi đóng.');
          return;
        }
        resetFormState();
        if (onClose) onClose();
      }}
      title={
        showRecoveryScreen
          ? 'Lưu Mã Khôi Phục Tài Khoản (Hiện 1 Lần)'
          : showProfile
          ? 'Hồ sơ Tài khoản, VIP & Tiến độ'
          : authTab === 'login'
          ? 'Đăng nhập bằng Biệt danh'
          : authTab === 'register'
          ? 'Tạo tài khoản ẩn danh (Zero-PII)'
          : 'Đặt lại mật khẩu bằng Mã khôi phục'
      }
      maxWidth={showProfile ? '580px' : '450px'}
      padding="24px"
    >
      {showRecoveryScreen ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div
            style={{
              backgroundColor: 'var(--ds-accent-bg)',
              border: '1px solid var(--ds-accent-border)',
              borderRadius: '12px',
              padding: '1rem',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-secondary)', marginBottom: '0.35rem' }}>
              MÃ KHÔI PHỤC CỦA TÀI KHOẢN <strong>@{issuedUsername}</strong>
            </div>
            <div
              style={{
                fontSize: '1.35rem',
                fontWeight: 900,
                letterSpacing: '0.08em',
                color: 'var(--ds-accent)',
                fontFamily: 'monospace',
                padding: '0.5rem 0',
              }}
            >
              {issuedRecoveryCode}
            </div>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5 }}>
              Hệ thống không thu thập email nên <strong>chỉ hiển thị mã này 1 lần duy nhất</strong>. Hãy chụp màn hình, sao chép hoặc tải file để dùng khi quên mật khẩu.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={handleCopyRecovery}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '8px',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-bg-elevated)',
                color: 'var(--ds-text-heading)',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {copiedCode ? '✓ Đã sao chép' : 'Sao chép mã'}
            </button>
            <button
              type="button"
              onClick={handleDownloadRecovery}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '8px',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-bg-elevated)',
                color: 'var(--ds-text-heading)',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Tải file .txt
            </button>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', color: 'var(--ds-text)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={savedCodeConfirmed}
              onChange={(e) => {
                setSavedCodeConfirmed(e.target.checked);
                if (e.target.checked) setErrorMsg('');
              }}
            />
            <span>Tôi đã lưu lại Mã khôi phục ở nơi an toàn</span>
          </label>

          {errorMsg && (
            <div style={{ fontSize: '0.8rem', color: 'var(--ds-danger)', fontWeight: 600 }}>{errorMsg}</div>
          )}

          <button
            type="button"
            disabled={!savedCodeConfirmed}
            onClick={() => {
              resetFormState();
              if (onClose) onClose();
            }}
            style={{
              width: '100%',
              padding: '0.7rem',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: savedCodeConfirmed ? 'var(--ds-btn-primary)' : 'var(--ds-border)',
              color: savedCodeConfirmed ? 'var(--ds-text-on-accent)' : 'var(--ds-text-muted)',
              fontWeight: 700,
              cursor: savedCodeConfirmed ? 'pointer' : 'not-allowed',
            }}
          >
            Hoàn tất &amp; Bắt đầu học →
          </button>
        </div>
      ) : showProfile ? (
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
      ) : (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '0.65rem' }}>
            <img
              src={MASCOT_PATHS.welcome}
              alt="Cú Tri Thức GrammarPro"
              width={64}
              height={64}
              style={{ width: '64px', height: '64px', objectFit: 'contain', marginBottom: '0.35rem' }}
            />
            <GrammarProLogo variant="auth" />
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--ds-success)', fontWeight: 600, textAlign: 'center', marginBottom: '0.85rem' }}>
            Tài khoản ẩn danh Zero-PII · Không thu thập email, tên thật hay SĐT
          </div>

          {/* TAB SWITCHER */}
          <div
            style={{
              display: 'flex',
              gap: '0.35rem',
              marginBottom: '1.1rem',
              padding: '0.25rem',
              backgroundColor: 'var(--ds-bg-elevated)',
              borderRadius: 'var(--ds-radius-md)',
              border: '1px solid var(--ds-border)',
            }}
          >
            {[
              { id: 'login', label: 'Đăng nhập' },
              { id: 'register', label: 'Đăng ký' },
              { id: 'reset', label: 'Quên MK' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setAuthTab(t.id);
                  setErrorMsg('');
                  setSuccessMsg('');
                  setConfirmPassword('');
                }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: 'var(--ds-radius-sm)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: authTab === t.id ? 'var(--ds-btn-primary)' : 'transparent',
                  color: authTab === t.id ? 'var(--ds-text-on-accent)' : 'var(--ds-text-secondary)',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {(authTab === 'login' || authTab === 'register') && (
            <div style={{ marginBottom: '1rem' }}>
              <a
                href={`/api/auth/google/start?next=${encodeURIComponent(
                  typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/'
                )}`}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.55rem',
                  padding: '0.68rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-card)',
                  color: 'var(--ds-text-heading)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  textDecoration: 'none',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z" />
                  <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z" />
                </svg>
                <span>Tiếp tục với Google (Ẩn danh)</span>
              </a>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', margin: '0.85rem 0 0.1rem' }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--ds-border)' }} />
                <span style={{ fontSize: '0.73rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>hoặc dùng Biệt danh</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--ds-border)' }} />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-heading)', marginBottom: '0.3rem' }}>
                Biệt danh (Username)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ví dụ: hocvien_toeic99"
                autoComplete="username"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.65rem 0.8rem',
                  borderRadius: '8px',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  color: 'var(--ds-text)',
                  fontSize: '0.9rem',
                }}
              />
            </div>

            {authTab === 'reset' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-heading)', marginBottom: '0.3rem' }}>
                  Mã khôi phục (Recovery Code)
                </label>
                <input
                  type="text"
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value.toUpperCase())}
                  placeholder="GP-REC-XXXX-XXXX"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '0.65rem 0.8rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text)',
                    fontSize: '0.9rem',
                    fontFamily: 'monospace',
                  }}
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-heading)', marginBottom: '0.3rem' }}>
                {authTab === 'reset' ? 'Mật khẩu mới' : 'Mật khẩu'}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '0.65rem 3.5rem 0.65rem 0.8rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text)',
                    fontSize: '0.9rem',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.5rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--ds-accent)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
            </div>

            {(authTab === 'register' || authTab === 'reset') && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-heading)', marginBottom: '0.3rem' }}>
                  {authTab === 'reset' ? 'Nhập lại mật khẩu mới' : 'Nhập lại mật khẩu'}
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại giống mật khẩu ở trên"
                  autoComplete="new-password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '0.65rem 0.8rem',
                    borderRadius: '8px',
                    border: `1px solid ${
                      confirmPassword.length > 0
                        ? password === confirmPassword
                          ? 'var(--ds-success)'
                          : 'var(--ds-danger)'
                        : 'var(--ds-border)'
                    }`,
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text)',
                    fontSize: '0.9rem',
                  }}
                />
                {confirmPassword.length > 0 && (
                  <div
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      marginTop: '0.28rem',
                      color: password === confirmPassword ? 'var(--ds-success)' : 'var(--ds-danger)',
                    }}
                  >
                    {password === confirmPassword ? '✓ Hai mật khẩu đã khớp' : '✕ Mật khẩu nhập lại chưa khớp'}
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <div
                style={{
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(220, 38, 38, 0.1)',
                  border: '1px solid rgba(220, 38, 38, 0.3)',
                  color: 'var(--ds-danger)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div
                style={{
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(22, 163, 74, 0.1)',
                  border: '1px solid rgba(22, 163, 74, 0.3)',
                  color: 'var(--ds-success)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '0.72rem',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: 'var(--ds-btn-primary)',
                color: 'var(--ds-text-on-accent)',
                fontWeight: 800,
                fontSize: '0.92rem',
                cursor: isSubmitting ? 'wait' : 'pointer',
              }}
            >
              {isSubmitting
                ? 'Đang xử lý...'
                : authTab === 'login'
                ? 'Đăng nhập'
                : authTab === 'register'
                ? 'Tạo tài khoản & Nhận Mã khôi phục'
                : 'Đặt lại mật khẩu'}
            </button>

            <div style={{ fontSize: '0.72rem', color: 'var(--ds-text-muted)', textAlign: 'center', lineHeight: 1.5 }}>
              Khi tiếp tục, bạn đồng ý với{' '}
              <a href="/dieu-khoan" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ds-accent)', fontWeight: 600 }}>
                Điều khoản sử dụng
              </a>{' '}
              và{' '}
              <a href="/bao-mat" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ds-accent)', fontWeight: 600 }}>
                Chính sách bảo mật Zero-PII
              </a>.
            </div>
          </form>
        </div>
      )}
    </FocusTrapModal2026>
  );
}
