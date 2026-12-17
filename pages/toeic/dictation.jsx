import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import { KitIcon } from '../../components/ui-2026/KitIcon';
import DictationStudio from '../../components/toeic/DictationStudio';
import useToeicEntitlement from '../../hooks/useToeicEntitlement';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';
import ToeicSmartPaywallModal from '../../components/toeic/premium/ToeicSmartPaywallModal';

const DICTATION_SERIES_OPTIONS = [
  {
    id: 'bo-de-2026-02',
    label: 'TOEIC 2026 · Bộ 02 — Bám Sát Thực Chiến (540 Tracks)',
    shortLabel: 'TOEIC 2026 · Bộ 02',
  },
  {
    id: 'new-2027-01',
    label: 'New TOEIC 2027 · Bộ 01 — Nâng Cao 750+ (540 Tracks)',
    shortLabel: 'New TOEIC 2027 · Bộ 01',
  },
  {
    id: 'new-2027-02',
    label: 'New TOEIC 2027 · Bộ 02 — Chinh Phục 850+ (540 Tracks)',
    shortLabel: 'New TOEIC 2027 · Bộ 02',
  },
];

const TOPIC_PLAYLIST_OPTIONS = [
  { slug: 'van-phong-hop-hanh', label: 'Văn Phòng & Họp Hành' },
  { slug: 'nhan-su-tuyen-dung', label: 'Nhân Sự & Tuyển Dụng' },
  { slug: 'khach-hang-dich-vu', label: 'Chăm Sóc Khách Hàng & Dịch Vụ' },
  { slug: 'du-lich-san-bay', label: 'Du Lịch, Khách Sạn & Sân Bay' },
  { slug: 'mua-sam-nha-hang', label: 'Mua Sắm, Bán Lẻ & Nhà Hàng' },
  { slug: 'tai-chinh-ngan-sach', label: 'Tài Chính, Kế Toán & Ngân Sách' },
  { slug: 'san-xuat-giao-van', label: 'Sản Xuất, Kho Bãi & Giao Vận' },
  { slug: 'su-kien-hoi-thao', label: 'Sự Kiện, Hội Thảo & Truyền Thông' },
  { slug: 'bat-dong-san-co-so', label: 'Bất Động Sản, Xây Dựng & Bảo Trì' },
  { slug: 'cong-nghe-he-thong', label: 'Công Nghệ, Thiết Bị & Hệ Thống' },
];

export default function DictationPage() {
  const router = useRouter();
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const [browseMode, setBrowseMode] = useState('series'); // 'series' | 'topic'
  const [selectedSeries, setSelectedSeries] = useState('bo-de-2026-02');
  const [selectedTestNum, setSelectedTestNum] = useState(1);
  const [selectedTopic, setSelectedTopic] = useState(TOPIC_PLAYLIST_OPTIONS[0].slug);
  const [topicTracks, setTopicTracks] = useState(null);

  useEffect(() => {
    if (!router.isReady) return;
    const { series, test, topic } = router.query;
    if (topic && TOPIC_PLAYLIST_OPTIONS.some((t) => t.slug === topic)) {
      setBrowseMode('topic');
      setSelectedTopic(String(topic));
      return;
    }
    if (series && DICTATION_SERIES_OPTIONS.some((s) => s.id === series)) {
      setSelectedSeries(String(series));
    }
    const parsedTest = parseInt(String(test || ''), 10);
    if (Number.isInteger(parsedTest) && parsedTest >= 1 && parsedTest <= 10) {
      setSelectedTestNum(parsedTest);
    }
  }, [router.isReady, router.query]);

  useEffect(() => {
    if (browseMode !== 'topic') return undefined;
    let mounted = true;
    fetch(`/api/toeic/dictation/playlist/${selectedTopic}`)
      .then((r) => r.json())
      .then((d) => {
        if (mounted && d.success && Array.isArray(d.tracks)) {
          setTopicTracks(d.tracks);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [browseMode, selectedTopic]);
  const globalAuth = useGlobalAuth();
  const entitlement = useToeicEntitlement(globalAuth.currentUser?.id, globalAuth.currentUser?.role);
  const isVip = entitlement.isVip;

  const activeSeriesMeta =
    DICTATION_SERIES_OPTIONS.find((item) => item.id === selectedSeries) || DICTATION_SERIES_OPTIONS[0];

  const handleSeriesChange = (e) => {
    const nextSeries = e.target.value;
    setSelectedSeries(nextSeries);
    setSelectedTestNum(1);
  };

  const handleTestChange = (e) => {
    const targetVal = parseInt(e.target.value, 10);
    if (!isVip && targetVal > 1) {
      entitlement.openPaywall('TRG_05_DICTATION_PART34', {
        series: selectedSeries,
        requestedTest: targetVal,
      });
      return;
    }
    setSelectedTestNum(targetVal);
  };

  return (
    <>
      <Head>
        <title>Phòng Nghe Chép Chính Tả New TOEIC 2027 | GrammarPro.io.vn</title>
        <meta name="description" content="Luyện nghe chép chính tả 1.620 tracks chuẩn New TOEIC 2027 (Bộ 02, Bộ 03 Nâng Cao 750+ & Bộ 04 Chinh Phục 850+) với cloze inputs và kiểm tra tức thì trên grammarpro.io.vn." />
        <link rel="canonical" href="https://grammarpro.io.vn/toeic/dictation" />
      </Head>

      <AppShell2026
        activeView="toeic"
        toeicSubView="dictation"
        onSelectView={(v) => {
          if (v === 'toeic') {
            if (typeof window !== 'undefined' && window.location.pathname !== '/toeic') {
              window.location.href = '/toeic';
            }
            return;
          }
          if (typeof window !== 'undefined') {
            window.location.href = v === 'dashboard' ? '/' : `/?view=${v}`;
          }
        }}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle={`Dictation Studio — ${activeSeriesMeta.label}`}
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container">
            <div className="toeic-flex-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <a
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
              </a>

              <h1 style={{ width: '100%', margin: '0.1rem 0 0', fontSize: '1.35rem', fontWeight: 900, color: 'var(--ds-text-heading)' }}>
                Phòng Nghe Chép Chính Tả New TOEIC 2027 (1.620 Tracks)
              </h1>

              {/* PLAYLIST MODE SWITCHER + SELECTORS */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', width: '100%' }}>
                <div style={{ display: 'inline-flex', padding: '0.2rem', borderRadius: '0.55rem', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)' }}>
                  <button
                    type="button"
                    onClick={() => setBrowseMode('series')}
                    style={{
                      minHeight: '34px',
                      padding: '0.25rem 0.7rem',
                      borderRadius: '0.4rem',
                      border: 'none',
                      backgroundColor: browseMode === 'series' ? 'var(--ds-card)' : 'transparent',
                      color: browseMode === 'series' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Theo Bộ Đề (30 Test)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrowseMode('topic')}
                    style={{
                      minHeight: '34px',
                      padding: '0.25rem 0.7rem',
                      borderRadius: '0.4rem',
                      border: 'none',
                      backgroundColor: browseMode === 'topic' ? 'var(--ds-card)' : 'transparent',
                      color: browseMode === 'topic' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Theo 10 Chủ Đề
                  </button>
                </div>

                {browseMode === 'series' && !isVip && (
                  <span
                    onClick={() => entitlement.openPaywall('TRG_05_DICTATION_PART34')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--ds-warning)',
                      backgroundColor: 'var(--ds-warning-bg, rgba(234, 88, 12, 0.08))',
                      padding: '0.28rem 0.65rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--ds-warning)',
                      cursor: 'pointer'
                    }}
                  >
                    <span>Free: Chỉ mở Test 01 • Nâng cấp VIP</span>
                    <KitIcon name="lock" size={12} />
                  </span>
                )}

                {browseMode === 'topic' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 260px', minWidth: 0 }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ds-text-muted)', whiteSpace: 'nowrap' }}>Chủ đề:</span>
                    <select
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        maxWidth: '100%',
                        minHeight: '38px',
                        padding: '0.4rem 0.75rem',
                        borderRadius: '0.5rem',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-card)',
                        color: 'var(--ds-text)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {TOPIC_PLAYLIST_OPTIONS.map((tp) => (
                        <option key={tp.slug} value={tp.slug}>
                          {tp.label} (Miễn phí)
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 240px', minWidth: 0 }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ds-text-muted)', whiteSpace: 'nowrap' }}>Bộ đề:</span>
                      <select
                        value={selectedSeries}
                        onChange={handleSeriesChange}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          maxWidth: '100%',
                          minHeight: '38px',
                          padding: '0.4rem 0.75rem',
                          borderRadius: '0.5rem',
                          border: '1px solid var(--ds-border)',
                          backgroundColor: 'var(--ds-card)',
                          color: 'var(--ds-text)',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {DICTATION_SERIES_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 220px', minWidth: 0 }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ds-text-muted)', whiteSpace: 'nowrap' }}>Chọn Test:</span>
                      <select
                        value={selectedTestNum}
                        onChange={handleTestChange}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          maxWidth: '100%',
                          minHeight: '38px',
                          padding: '0.4rem 0.75rem',
                          borderRadius: '0.5rem',
                          border: '1px solid var(--ds-border)',
                          backgroundColor: 'var(--ds-card)',
                          color: 'var(--ds-text)',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {Array.from({ length: 10 }, (_, i) => {
                          const testNum = i + 1;
                          const isLocked = !isVip && testNum > 1;
                          return (
                            <option key={testNum} value={testNum}>
                              {activeSeriesMeta.shortLabel} — Test {String(testNum).padStart(2, '0')}{isLocked ? ' [VIP]' : (testNum === 1 && !isVip ? ' (Miễn phí)' : '')}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </>
                )}
              </div>
            </div>

            <DictationStudio
              series={selectedSeries}
              testNum={selectedTestNum}
              sampleTracks={browseMode === 'topic' ? topicTracks : null}
              studioMode={browseMode === 'topic' ? 'seo' : 'app'}
              sectionSlug={browseMode === 'topic' ? `app_topic_${selectedTopic}` : ''}
              authToken={globalAuth.activeAuthToken}
              userRole={globalAuth.currentUser?.role}
              onRequireVip={() => entitlement.openPaywall('TRG_05_DICTATION_PART34', { series: selectedSeries, requestedTest: selectedTestNum })}
            />
          </div>
        </div>

        {/* PAYWALL TRIGGER MODAL */}
        <ToeicSmartPaywallModal
          isOpen={entitlement.isPaywallOpen}
          onClose={entitlement.closePaywall}
          triggerId={entitlement.activeTriggerId}
          context={entitlement.paywallContext}
        />
      </AppShell2026>
    </>
  );
}
