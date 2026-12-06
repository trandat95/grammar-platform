import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import AppShell2026 from '../../../components/ui-2026/AppShell2026';
import { KitIcon } from '../../../components/ui-2026/KitIcon';
import { HeroBannerVisual } from '../../../components/ui-2026/EditorialArtwork';
import { BANNER_PATHS, OBJECT_3D_PATHS } from '../../../components/ui-2026/assetMap';
import { ToeicCard, ToeicButton, ToeicBadge } from '../../../components/toeic/ui';
import useGlobalAuth from '../../../hooks/useGlobalAuth';
import usePersistentTheme from '../../../hooks/usePersistentTheme';
import useToeicEntitlement from '../../../hooks/useToeicEntitlement';
import ToeicSmartPaywallModal from '../../../components/toeic/premium/ToeicSmartPaywallModal';

export default function TestsCatalogPage() {
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const [selectedSeries, setSelectedSeries] = useState('ETS2024'); // 'ETS2024' | 'ETS2026' | 'HACKER_2' | 'HACKER_3'

  const globalAuth = useGlobalAuth();
  const entitlement = useToeicEntitlement(globalAuth.currentUser?.id, globalAuth.currentUser?.role);
  const isVip = entitlement.isVip;

  const tests = Array.from({ length: 10 }, (_, i) => i + 1);
  const SERIES_LABELS = {
    ETS2024: 'New TOEIC 2027 · Bộ 01 — Chuẩn Nền Tảng',
    ETS2026: 'New TOEIC 2027 · Bộ 02 — Bám Sát Thực Chiến',
    HACKER_2: 'New TOEIC 2027 · Bộ 03 — Nâng Cao 750+',
    HACKER_3: 'New TOEIC 2027 · Bộ 04 — Chinh Phục 850+',
  };
  const formatSeriesLabel = (s) => SERIES_LABELS[s] || 'New TOEIC 2027';

  const handleSelectView = (v) => {
    if (v === 'toeic') {
      if (typeof window !== 'undefined' && window.location.pathname !== '/toeic') {
        window.location.href = '/toeic';
      }
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.href = v === 'dashboard' ? '/' : `/?view=${v}`;
    }
  };

  return (
    <>
      <Head>
        <title>Ngân Hàng 40 Đề Thi New TOEIC 2027 (8.000 Câu) | GrammarPro.io.vn</title>
        <meta name="description" content="Luyện trọn vẹn 40 đề thi New TOEIC 2027 (8.000 câu hỏi chia 4 bộ từ Chuẩn Nền Tảng đến Chinh Phục 850+) kèm chia đôi màn hình Split-Passage Reader." />
        <link rel="canonical" href="https://grammarpro.io.vn/toeic/tests" />
      </Head>

      <AppShell2026
        activeView="toeic"
        toeicSubView="tests"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="40 Đề Thi New TOEIC 2027"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container">
            {/* BACK LINK */}
            <div style={{ marginBottom: '1.25rem' }}>
              <Link
                href="/toeic"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--ds-accent)',
                  textDecoration: 'none'
                }}
              >
                <span>&larr; Quay lại TOEIC Hub</span>
              </Link>
            </div>

            {/* HEADER HERO — Pastel Glass Mint + 3D Exam Sheet */}
            <div className="ge-hero-banner-card pg-hero--mint" style={{ padding: '1.4rem 1.5rem', marginBottom: '1.65rem' }}>
              <HeroBannerVisual kind="toeic" webpSrc={BANNER_PATHS.toeic} object3dSrc={OBJECT_3D_PATHS.toeicExamSheet} />
              <div className="ge-hero-banner-content ge-hero-banner-content--safe">
                <span className="pg-fc-pill pg-fc-pill--mint" style={{ marginBottom: '0.5rem' }}>
                  <KitIcon name="book" size={13} />
                  <span>New TOEIC 2027 • 40 Đề • 8.000 Câu</span>
                </span>

                <h1 className="toeic-hero-title" style={{ margin: '0.25rem 0 0.4rem' }}>
                  Ngân Hàng 40 Đề Thi New TOEIC 2027
                </h1>

                <p className="toeic-hero-desc" style={{ maxWidth: '580px', margin: '0 0 0.9rem' }}>
                  4 bộ đề New TOEIC 2027 chuẩn hóa theo lộ trình từ Nền Tảng đến 850+ — chia đôi màn hình đọc hiểu, tự bôi vàng dẫn chứng &amp; soi cấu trúc X-Ray 2.0.
                </p>

                {/* SERIES SWITCHER TABS */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                  <ToeicButton
                    variant={selectedSeries === 'ETS2024' ? 'primary' : 'secondary'}
                    icon="book"
                    onClick={() => setSelectedSeries('ETS2024')}
                  >
                    Bộ 01 — Chuẩn Nền Tảng (Test 01–10)
                  </ToeicButton>

                  <ToeicButton
                    variant={selectedSeries === 'ETS2026' ? 'primary' : 'secondary'}
                    icon="headphones"
                    onClick={() => setSelectedSeries('ETS2026')}
                  >
                    Bộ 02 — Bám Sát Thực Chiến (Test 01–10)
                  </ToeicButton>

                  <ToeicButton
                    variant={selectedSeries === 'HACKER_2' ? 'primary' : 'secondary'}
                    icon="target"
                    onClick={() => setSelectedSeries('HACKER_2')}
                  >
                    Bộ 03 — Nâng Cao 750+ (Test 01–10)
                  </ToeicButton>

                  <ToeicButton
                    variant={selectedSeries === 'HACKER_3' ? 'primary' : 'secondary'}
                    icon="trophy"
                    onClick={() => setSelectedSeries('HACKER_3')}
                  >
                    Bộ 04 — Chinh Phục 850+ (Test 01–10)
                  </ToeicButton>
                </div>
              </div>
            </div>

            {/* TESTS BENTO GRID (Milestone U5.4 / AC-U5.4 & E7.2 Locked Progression) */}
            <div className="toeic-grid-3">
              {tests.map(num => {
                const isFreeTest =
                  (selectedSeries === 'ETS2024' && num <= 2) ||
                  (selectedSeries === 'HACKER_2' && num === 1) ||
                  (selectedSeries === 'HACKER_3' && num === 1);
                const canAccess = isVip || isFreeTest;
                const difficultyText = num <= 3 ? 'Độ khó: Tiêu chuẩn' : num <= 7 ? 'Độ khó: Nâng cao' : 'Độ khó: Chinh phục 850+';
                const difficultyBadge = num <= 3 ? 'success' : num <= 7 ? 'primary' : 'warning';

                return (
                  <div
                    key={num}
                    className="toeic-card toeic-card-interactive"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                      border: !canAccess ? '1px dashed var(--ds-warning)' : '1px solid var(--ds-border)'
                    }}
                  >
                    <div>
                      <div className="toeic-flex-between" style={{ marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                          <ToeicBadge variant="primary">
                            {formatSeriesLabel(selectedSeries)}
                          </ToeicBadge>
                          {canAccess ? (
                            <ToeicBadge variant={isFreeTest && !isVip ? 'success' : difficultyBadge}>
                              {isFreeTest && !isVip ? 'Miễn phí (Free)' : difficultyText}
                            </ToeicBadge>
                          ) : (
                            <ToeicBadge variant="warning" icon="lock">
                              VIP Premium
                            </ToeicBadge>
                          )}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                          200 câu • 120p
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--ds-text)' }}>
                        Đề Thi Số {String(num).padStart(2, '0')}
                      </h3>

                      <p style={{ fontSize: '0.85rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                        Nghe (Part 1–4: 100 câu) &amp; Đọc hiểu (Part 5–7: 100 câu) chia đôi màn hình bài đọc &amp; tự bôi vàng câu chứa đáp án.
                      </p>
                    </div>

                    <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--ds-border-subtle)' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ds-text-muted)', marginBottom: '0.5rem' }}>
                        Luyện theo từng phần:
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        {canAccess ? (
                          <>
                            <Link
                              href={`/toeic/tests/${selectedSeries}/${num}?mode=part5`}
                              style={{
                                flex: 1,
                                padding: '0.45rem',
                                textAlign: 'center',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                borderRadius: '0.5rem',
                                border: '1px solid var(--ds-border)',
                                backgroundColor: 'var(--ds-card)',
                                color: 'var(--ds-text)',
                                textDecoration: 'none'
                              }}
                            >
                              Part 5 (30c)
                            </Link>

                            <Link
                              href={`/toeic/tests/${selectedSeries}/${num}?mode=part6`}
                              style={{
                                flex: 1,
                                padding: '0.45rem',
                                textAlign: 'center',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                borderRadius: '0.5rem',
                                border: '1px solid var(--ds-border)',
                                backgroundColor: 'var(--ds-card)',
                                color: 'var(--ds-text)',
                                textDecoration: 'none'
                              }}
                            >
                              Part 6 (16c)
                            </Link>

                            <Link
                              href={`/toeic/tests/${selectedSeries}/${num}?mode=part7`}
                              style={{
                                flex: 1,
                                padding: '0.45rem',
                                textAlign: 'center',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                borderRadius: '0.5rem',
                                border: '1px solid var(--ds-border)',
                                backgroundColor: 'var(--ds-card)',
                                color: 'var(--ds-text)',
                                textDecoration: 'none'
                              }}
                            >
                              Part 7 (54c)
                            </Link>
                          </>
                        ) : (
                          <>
                            {['Part 5 (30c)', 'Part 6 (16c)', 'Part 7 (54c)'].map((pLabel, pIdx) => (
                              <button
                                key={pIdx}
                                type="button"
                                onClick={() => entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', { testNumber: num, series: selectedSeries, mode: `part${pIdx + 5}` })}
                                style={{
                                  flex: 1,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '0.25rem',
                                  padding: '0.45rem',
                                  textAlign: 'center',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  borderRadius: '0.5rem',
                                  border: '1px solid var(--ds-border)',
                                  backgroundColor: 'var(--ds-bg-elevated)',
                                  color: 'var(--ds-text-muted)',
                                  cursor: 'pointer'
                                }}
                              >
                                <KitIcon name="lock" size={11} />
                                <span>{pLabel}</span>
                              </button>
                            ))}
                          </>
                        )}
                      </div>

                      {canAccess ? (
                        <Link
                          href={`/toeic/tests/${selectedSeries}/${num}?mode=full`}
                          style={{ textDecoration: 'none', display: 'block' }}
                        >
                          <ToeicButton
                            variant="primary"
                            style={{ width: '100%' }}
                            icon={
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="5 3 19 12 5 21 5 3" />
                              </svg>
                            }
                          >
                            Luyện Full Reading 100 Câu (Part 5–7)
                          </ToeicButton>
                        </Link>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <ToeicButton
                            variant="secondary"
                            onClick={() => entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', { testNumber: num, series: selectedSeries, mode: 'full' })}
                            style={{
                              width: '100%',
                              border: '1px solid var(--ds-warning)',
                              color: 'var(--ds-warning)',
                              fontWeight: 800
                            }}
                            icon={
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            }
                          >
                            Mở Khóa Đề VIP Này
                          </ToeicButton>
                          <Link
                            href={`/toeic/tests/${selectedSeries}/1?mode=part5`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              color: 'var(--ds-accent)',
                              textDecoration: 'none',
                              padding: '0.25rem 0'
                            }}
                          >
                            Làm thử Mini-Test Part 5 (Miễn phí) &rarr;
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* TOEIC Smart Paywall Modal */}
        <ToeicSmartPaywallModal
          isOpen={entitlement.paywallState.isOpen}
          onClose={entitlement.closePaywall}
          triggerId={entitlement.paywallState.triggerId}
          context={entitlement.paywallState.context}
        />
      </AppShell2026>
    </>
  );
}
