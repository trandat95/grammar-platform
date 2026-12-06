import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import { KitIcon } from '../../components/ui-2026/KitIcon';
import { HeroBannerVisual } from '../../components/ui-2026/EditorialArtwork';
import { BANNER_PATHS, OBJECT_3D_PATHS } from '../../components/ui-2026/assetMap';
import { ToeicButton, ToeicBadge } from '../../components/toeic/ui';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';
import useToeicEntitlement from '../../hooks/useToeicEntitlement';
import ToeicSmartPaywallModal from '../../components/toeic/premium/ToeicSmartPaywallModal';

const SERIES_META = {
  'new-2027-01': {
    badge: 'New TOEIC 2027 · Bộ 01 (750+)',
    tabLabel: 'Bộ 01 — Nâng Cao 750+ (Test 01–10)',
    difficultyLabel: 'Mục tiêu 750+',
  },
  'new-2027-02': {
    badge: 'New TOEIC 2027 · Bộ 02 (850+)',
    tabLabel: 'Bộ 02 — Chinh Phục 850+ (Test 01–10)',
    difficultyLabel: 'Mục tiêu 850+',
  },
};

export default function NewToeic2027CatalogPage() {
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const [selectedSeries, setSelectedSeries] = useState('new-2027-01'); // 'new-2027-01' | 'new-2027-02'

  const globalAuth = useGlobalAuth();
  const entitlement = useToeicEntitlement(globalAuth.currentUser?.id, globalAuth.currentUser?.role);
  const isVip = entitlement.isVip;

  const tests = Array.from({ length: 10 }, (_, i) => i + 1);
  const currentMeta = SERIES_META[selectedSeries] || SERIES_META['new-2027-01'];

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
        <title>20 Đề New TOEIC 2027 — Nâng Cao 750+ &amp; Chinh Phục 850+ | GrammarPro.io.vn</title>
        <meta
          name="description"
          content="Phân khu luyện thi 20 đề New TOEIC 2027 (4.000 câu hỏi, 1.080 tracks Dictation) chia 2 bộ Nâng Cao 750+ và Chinh Phục 850+ kèm Split-Passage Reader & X-Ray 2.0."
        />
        <link rel="canonical" href="https://grammarpro.io.vn/toeic/new-2027" />
      </Head>

      <AppShell2026
        activeView="toeic"
        toeicSubView="new2027"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="New TOEIC 2027 — 20 Đề Chuyên Sâu"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container">
            {/* BACK LINK + QUICK SWITCH */}
            <div className="toeic-flex-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link
                href="/toeic"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--ds-accent)',
                  textDecoration: 'none',
                }}
              >
                <span>&larr; Quay lại TOEIC Hub</span>
              </Link>

              <Link
                href="/toeic/tests"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--ds-text-secondary)',
                  textDecoration: 'none',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '9999px',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-card)',
                }}
              >
                <KitIcon name="books" size={13} />
                <span>Xem 20 Đề TOEIC 2026 &rarr;</span>
              </Link>
            </div>

            {/* HEADER HERO — Dedicated New TOEIC 2027 Edition */}
            <div className="ge-hero-banner-card pg-hero--mint" style={{ padding: '1.4rem 1.5rem', marginBottom: '1.65rem' }}>
              <HeroBannerVisual kind="toeic" webpSrc={BANNER_PATHS.toeic} object3dSrc={OBJECT_3D_PATHS.toeicExamSheet} />
              <div className="ge-hero-banner-content ge-hero-banner-content--safe">
                <span className="pg-fc-pill pg-fc-pill--mint" style={{ marginBottom: '0.5rem' }}>
                  <KitIcon name="sparkles" size={13} />
                  <span>New TOEIC 2027 • 20 Đề • 4.000 Câu • 1.080 Tracks</span>
                </span>

                <h1 className="toeic-hero-title" style={{ margin: '0.25rem 0 0.4rem' }}>
                  Phòng Luyện Đề New TOEIC 2027
                </h1>

                <p className="toeic-hero-desc" style={{ maxWidth: '580px', margin: '0 0 0.9rem' }}>
                  Phiên bản chuyên sâu bứt phá 750+ và 850+ — chia đôi màn hình bài đọc, tự bôi vàng dẫn chứng, liên kết Flashcard 3D và soi cấu trúc X-Ray 2.0.
                </p>

                {/* SERIES SWITCHER TABS (2 Dedicated New TOEIC 2027 Sets) */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                  <ToeicButton
                    variant={selectedSeries === 'new-2027-01' ? 'primary' : 'secondary'}
                    icon="target"
                    onClick={() => setSelectedSeries('new-2027-01')}
                  >
                    Bộ 01 — Nâng Cao 750+ (Test 01–10)
                  </ToeicButton>

                  <ToeicButton
                    variant={selectedSeries === 'new-2027-02' ? 'primary' : 'secondary'}
                    icon="trophy"
                    onClick={() => setSelectedSeries('new-2027-02')}
                  >
                    Bộ 02 — Chinh Phục 850+ (Test 01–10)
                  </ToeicButton>
                </div>
              </div>
            </div>

            {/* TESTS BENTO GRID */}
            <div className="toeic-grid-3">
              {tests.map((num) => {
                const isFreeTest = num === 1;
                const canAccess = isVip || isFreeTest;
                const difficultyBadge = selectedSeries === 'new-2027-02' ? 'warning' : 'primary';

                return (
                  <div
                    key={num}
                    className="toeic-card toeic-card-interactive"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                      border: !canAccess ? '1px dashed var(--ds-warning)' : '1px solid var(--ds-border)',
                    }}
                  >
                    <div>
                      <div className="toeic-flex-between" style={{ marginBottom: '0.75rem', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <ToeicBadge variant="primary">{currentMeta.badge}</ToeicBadge>
                          {canAccess ? (
                            <ToeicBadge variant={isFreeTest && !isVip ? 'success' : difficultyBadge}>
                              {isFreeTest && !isVip ? 'Miễn phí (Free)' : currentMeta.difficultyLabel}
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
                        Nghe (Part 1–4: 100 câu) &amp; Đọc hiểu (Part 5–7: 100 câu) chuẩn New TOEIC 2027, tích hợp dẫn chứng tự động &amp; X-Ray 2.0.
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
                                textDecoration: 'none',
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
                                textDecoration: 'none',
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
                                textDecoration: 'none',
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
                                onClick={() =>
                                  entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', {
                                    testNumber: num,
                                    series: selectedSeries,
                                    mode: `part${pIdx + 5}`,
                                  })
                                }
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
                                  cursor: 'pointer',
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
                            onClick={() =>
                              entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', {
                                testNumber: num,
                                series: selectedSeries,
                                mode: 'full',
                              })
                            }
                            style={{
                              width: '100%',
                              border: '1px solid var(--ds-warning)',
                              color: 'var(--ds-warning)',
                              fontWeight: 800,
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
                              padding: '0.25rem 0',
                            }}
                          >
                            Làm thử Đề 01 Part 5 (Miễn phí) &rarr;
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
