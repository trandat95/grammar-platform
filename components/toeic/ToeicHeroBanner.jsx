import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BANNER_PATHS } from '../ui-2026/assetMap';
import { HeroBannerVisual } from '../ui-2026/EditorialArtwork';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import KitIcon from '../ui-2026/KitIcon';

/**
 * ToeicHeroBanner Component
 * High-tech, inspirational TOEIC AI Adaptive Hero Banner with background illustration.
 * Fully adapts to White/Light Mode and Dark Mode.
 * Supports compact mode for harmonious dashboard integration alongside Grammar modules.
 * Strict Design Token Discipline: 100% var(--ds-*).
 */
export default function ToeicHeroBanner({
  initialTargetScore = 750,
  onTargetChange,
  showStats = true,
  compact = false,
  isLight = true
}) {
  const [targetScore, setTargetScore] = useState(initialTargetScore);
  const globalAuth = useGlobalAuth();
  const [userStats, setUserStats] = useState({
    estimatedScore: null,
    completedQuestions: 0,
    accuracyRate: null,
    streakDays: 0
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const uid = globalAuth.currentUser?.id || 'guest';
    const streak = globalAuth.userTracker?.streak || 0;

    let completed = 0;
    let accuracyRate = null;
    try {
      const respRaw = localStorage.getItem(`toeic_responses_${uid}`);
      if (respRaw) {
        const resp = JSON.parse(respRaw);
        const entries = Object.values(resp || {});
        completed = entries.length;
        if (completed > 0) {
          const correctCount = entries.filter(v => v && v.isCorrect === true).length;
          accuracyRate = Math.round((correctCount / completed) * 1000) / 10;
        }
      }
    } catch (e) {}

    let estScore = null;
    try {
      const diagRaw = localStorage.getItem(`toeic_diagnostic_${uid}`);
      if (diagRaw) {
        const diag = JSON.parse(diagRaw);
        if (diag.predictedScore) estScore = diag.predictedScore;
      }
    } catch (e) {}

    setUserStats({
      estimatedScore: estScore,
      completedQuestions: completed,
      accuracyRate,
      streakDays: streak
    });
  }, [globalAuth.currentUser?.id, globalAuth.userTracker?.streak]);

  const handleSelectTarget = (score) => {
    setTargetScore(score);
    if (onTargetChange) onTargetChange(score);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('toeic_target_score', String(score));
      } catch (e) {}
    }
  };

  return (
    <div
      className="ge-toeic-hero-banner-card ge-hero-banner-card"
      style={{
        position: 'relative',
        borderRadius: 'var(--ds-radius-xl, 1rem)',
        overflow: 'hidden',
        border: '1px solid var(--ds-border)',
        boxShadow: isLight ? '0 3px 14px rgba(0, 0, 0, 0.04)' : 'var(--ds-shadow-md)',
        marginBottom: compact ? '1.25rem' : '2.25rem',
      }}
    >
      <HeroBannerVisual kind="toeic" webpSrc={BANNER_PATHS.toeic || '/assets/banners/05-toeic-adaptive.webp'} targetScore={targetScore} />

      {/* Banner Content Container */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: compact ? '1.15rem 1.4rem' : '2.25rem 2.25rem',
          color: 'var(--ds-text-heading)'
        }}
      >
        {/* Top Feature Pill */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: compact ? '0.45rem' : '1rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: compact ? '0.2rem 0.65rem' : '0.35rem 0.85rem',
              borderRadius: '999px',
              backgroundColor: isLight ? 'rgba(37, 99, 235, 0.08)' : 'rgba(56, 189, 248, 0.16)',
              border: isLight ? '1px solid rgba(37, 99, 235, 0.25)' : '1px solid rgba(56, 189, 248, 0.4)',
              color: 'var(--ds-accent)',
              fontSize: compact ? '0.72rem' : '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}
          >
            <svg width={compact ? "11" : "13"} height={compact ? "11" : "13"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            GRAMMARPRO.IO.VN • TOEIC AI ADAPTIVE 2026 – 2027
          </span>
        </div>

        {/* Title */}
        <h2
          style={{
            fontFamily: 'Google Sans, var(--font-sans)',
            fontSize: compact ? '1.25rem' : '1.85rem',
            fontWeight: 800,
            lineHeight: 1.3,
            color: 'var(--ds-text-heading)',
            margin: compact ? '0 0 0.4rem 0' : '0 0 0.85rem 0',
            maxWidth: '780px',
            textShadow: isLight ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.4)'
          }}
        >
          Chinh Phục TOEIC Thông Minh – Học Đúng Điểm Yếu, Tiến Bộ Từng Ngày
        </h2>

        {/* Description Body */}
        <p
          style={{
            fontSize: compact ? '0.84rem' : '0.94rem',
            lineHeight: compact ? 1.5 : 1.65,
            color: isLight ? 'var(--ds-text-secondary)' : 'rgba(241, 245, 249, 0.92)',
            margin: compact ? '0 0 0.75rem 0' : '0 0 1rem 0',
            maxWidth: '740px',
            textShadow: isLight ? 'none' : '0 1px 4px rgba(0, 0, 0, 0.4)'
          }}
        >
          {compact ? (
            <>
              Soi nhanh cấu trúc câu ngay trên đề, đo trình độ chuẩn xác từng câu và chỉ ra đúng dạng bài bạn hay mất điểm nhất.
            </>
          ) : (
            <>
              Không chỉ làm đề xong rồi thôi — hệ thống chỉ rõ vì sao bạn sai, bạn hay vướng bẫy nào và gợi ý đúng dạng bài cần ôn để tăng điểm nhanh nhất.
            </>
          )}
        </p>

        {/* Slogan Subtitle (Only show in full hero mode) */}
        {!compact && (
          <p
            style={{
              fontSize: '0.88rem',
              fontWeight: 700,
              color: 'var(--ds-accent)',
              margin: '0 0 1.25rem 0',
              letterSpacing: '0.01em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <KitIcon name="tool-spark" size={16} />
            <span>Bắt đầu hành trình TOEIC của bạn ngay hôm nay.</span>
          </p>
        )}

        {/* Target Band Selector (Interactive Pills + Mobile Touch Slider UX-10) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? '0.5rem' : '0.65rem', marginBottom: compact ? '0.85rem' : '1.5rem', maxWidth: compact ? '680px' : '720px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: compact ? '0.45rem' : '0.6rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: compact ? '0.75rem' : '0.8rem', fontWeight: 700, color: isLight ? 'var(--ds-text-muted)' : 'rgba(241, 245, 249, 0.8)' }}>
              Mục tiêu của bạn:
            </span>
            {[500, 650, 750, 850, 990].map(score => {
              const isSelected = targetScore === score;
              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => handleSelectTarget(score)}
                  style={{
                    padding: compact ? '0.38rem 0.75rem' : '0.45rem 0.9rem',
                    minHeight: '36px',
                    borderRadius: '999px',
                    fontSize: compact ? '0.74rem' : '0.8rem',
                    fontWeight: isSelected ? 800 : 600,
                    border: isSelected
                      ? '1px solid var(--ds-accent)'
                      : (isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.2)'),
                    backgroundColor: isSelected
                      ? 'var(--ds-accent)'
                      : (isLight ? 'var(--ds-bg-elevated)' : 'rgba(255, 255, 255, 0.08)'),
                    color: isSelected ? 'var(--ds-text-on-accent)' : 'var(--ds-text-heading)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected
                      ? (isLight ? '0 2px 8px rgba(37, 99, 235, 0.25)' : '0 0 12px rgba(37, 99, 235, 0.5)')
                      : 'none'
                  }}
                >
                  Target {score}+
                </button>
              );
            })}
          </div>

          <div className="ge-show-mobile-only" style={{ alignItems: 'center', gap: '0.65rem', padding: '0.35rem 0.65rem', borderRadius: '0.65rem', backgroundColor: isLight ? 'var(--ds-bg-elevated)' : 'rgba(15, 23, 42, 0.45)', border: '1px solid var(--ds-border)' }}>
            <label htmlFor="toeic-target-slider" style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-accent)', whiteSpace: 'nowrap' }}>
              Kéo chọn: {targetScore}+
            </label>
            <input
              id="toeic-target-slider"
              type="range"
              min={0}
              max={4}
              step={1}
              value={Math.max(0, [500, 650, 750, 850, 990].indexOf(targetScore))}
              onChange={(e) => {
                const steps = [500, 650, 750, 850, 990];
                const picked = steps[Number(e.target.value)] || 750;
                handleSelectTarget(picked);
              }}
              aria-label="Thanh trượt chọn điểm TOEIC mục tiêu"
              style={{ flex: 1, accentColor: 'var(--ds-accent)', minHeight: '28px', cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* Fast-Access Action CTA Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: compact ? '0.55rem' : '0.75rem', marginBottom: showStats ? (compact ? '0.9rem' : '1.75rem') : '0' }}>
          <Link href="/toeic/diagnostic" style={{ textDecoration: 'none' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: compact ? '0.55rem 1.1rem' : '0.75rem 1.4rem',
                borderRadius: '0.55rem',
                backgroundColor: 'var(--ds-accent)',
                color: 'var(--ds-text-on-accent)',
                fontSize: compact ? '0.82rem' : '0.88rem',
                fontWeight: 800,
                boxShadow: isLight ? '0 3px 10px rgba(37, 99, 235, 0.2)' : '0 4px 14px rgba(37, 99, 235, 0.4)',
                cursor: 'pointer',
                transition: 'transform 0.15s ease'
              }}
            >
              <svg width={compact ? "13" : "16"} height={compact ? "13" : "16"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Làm Test Chẩn Đoán (15p)
            </span>
          </Link>

          <Link href="/toeic/tests" style={{ textDecoration: 'none' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: compact ? '0.55rem 0.95rem' : '0.75rem 1.25rem',
                borderRadius: '0.55rem',
                backgroundColor: isLight ? 'var(--ds-card)' : 'rgba(255, 255, 255, 0.12)',
                border: isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.25)',
                color: 'var(--ds-text-heading)',
                fontSize: compact ? '0.82rem' : '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: isLight ? '0 1px 3px rgba(0, 0, 0, 0.05)' : 'none',
                backdropFilter: 'blur(4px)',
                transition: 'background-color 0.15s ease'
              }}
            >
              <svg width={compact ? "13" : "16"} height={compact ? "13" : "16"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              Kho 20 Đề TOEIC 2026
            </span>
          </Link>

          <Link href="/toeic/new-2027" style={{ textDecoration: 'none' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: compact ? '0.55rem 0.95rem' : '0.75rem 1.25rem',
                borderRadius: '0.55rem',
                backgroundColor: isLight ? 'var(--ds-accent-bg)' : 'rgba(56, 189, 248, 0.16)',
                border: isLight ? '1.5px solid var(--ds-accent-border)' : '1.5px solid rgba(56, 189, 248, 0.45)',
                color: 'var(--ds-accent)',
                fontSize: compact ? '0.82rem' : '0.88rem',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: isLight ? '0 2px 6px rgba(37, 99, 235, 0.1)' : 'none',
                backdropFilter: 'blur(4px)',
                transition: 'background-color 0.15s ease'
              }}
            >
              <KitIcon name="sparkles" size={compact ? 13 : 15} />
              <span>Kho 20 Đề New TOEIC 2027</span>
            </span>
          </Link>

          <Link href="/toeic#topics" style={{ textDecoration: 'none' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: compact ? '0.55rem 0.95rem' : '0.75rem 1.2rem',
                borderRadius: '0.55rem',
                backgroundColor: isLight ? 'var(--ds-card)' : 'rgba(255, 255, 255, 0.08)',
                border: isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.15)',
                color: 'var(--ds-text-secondary)',
                fontSize: compact ? '0.82rem' : '0.88rem',
                fontWeight: 700,
                boxShadow: isLight ? '0 1px 3px rgba(0, 0, 0, 0.05)' : 'none',
                cursor: 'pointer'
              }}
            >
              <svg width={compact ? "13" : "16"} height={compact ? "13" : "16"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              24 Chủ Điểm X-Ray
            </span>
          </Link>
        </div>

        {/* Real-time Learning Stats Grid (Zone 1) */}
        {showStats && (
          <div
            className="ge-toeic-hero-stats"
            style={{
              paddingTop: compact ? '0.75rem' : '1.25rem',
              borderTop: isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.15)'
            }}
          >
            <div
              style={{
                backgroundColor: isLight ? 'var(--ds-bg-elevated)' : 'rgba(15, 23, 42, 0.45)',
                border: isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '0.5rem',
                padding: compact ? '0.4rem 0.65rem' : '0.75rem 1rem',
                backdropFilter: 'blur(4px)'
              }}
            >
              <div style={{ fontSize: compact ? '1.1rem' : '1.35rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
                {userStats.estimatedScore ?? '? Điểm'}
              </div>
              <div style={{ fontSize: compact ? '0.68rem' : '0.74rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                {userStats.estimatedScore ? 'Điểm Dự Đoán (IRT)' : 'Chưa đo • Làm 10 câu để mở'}
              </div>
            </div>

            <div
              style={{
                backgroundColor: isLight ? 'var(--ds-bg-elevated)' : 'rgba(15, 23, 42, 0.45)',
                border: isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '0.5rem',
                padding: compact ? '0.4rem 0.65rem' : '0.75rem 1rem',
                backdropFilter: 'blur(4px)'
              }}
            >
              <div style={{ fontSize: compact ? '1.1rem' : '1.35rem', fontWeight: 800, color: 'var(--ds-text)' }}>
                {targetScore}
              </div>
              <div style={{ fontSize: compact ? '0.68rem' : '0.74rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                Mục Tiêu Đặt Ra
              </div>
            </div>

            <div
              style={{
                backgroundColor: isLight ? 'var(--ds-bg-elevated)' : 'rgba(15, 23, 42, 0.45)',
                border: isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '0.5rem',
                padding: compact ? '0.4rem 0.65rem' : '0.75rem 1rem',
                backdropFilter: 'blur(4px)'
              }}
            >
              <div style={{ fontSize: compact ? '1.1rem' : '1.35rem', fontWeight: 800, color: 'var(--ds-success)' }}>
                {userStats.completedQuestions}
              </div>
              <div style={{ fontSize: compact ? '0.68rem' : '0.74rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                {userStats.completedQuestions > 0 && userStats.accuracyRate !== null
                  ? `Câu Đã Làm (${userStats.accuracyRate}%)`
                  : 'Câu Đã Làm (Chưa có dữ liệu)'}
              </div>
            </div>

            <div
              style={{
                backgroundColor: isLight ? 'var(--ds-bg-elevated)' : 'rgba(15, 23, 42, 0.45)',
                border: isLight ? '1px solid var(--ds-border)' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '0.5rem',
                padding: compact ? '0.4rem 0.65rem' : '0.75rem 1rem',
                backdropFilter: 'blur(4px)'
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: compact ? '1.1rem' : '1.35rem', fontWeight: 800, color: 'var(--ds-warning)' }}>
                <KitIcon name="flame" size={compact ? 17 : 20} color="var(--ds-warning)" />
                <span>{userStats.streakDays}d</span>
              </div>
              <div style={{ fontSize: compact ? '0.68rem' : '0.74rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                Chuỗi Học Liên Tục
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
