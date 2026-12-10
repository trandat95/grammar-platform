import React, { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import { KitIcon, StatusDot } from '../../components/ui-2026/KitIcon';
import { SectionCardWatermark } from '../../components/ui-2026/EditorialArtwork';
import { ToeicBadge, ToeicButton } from '../../components/toeic/ui';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';
import useToeicEntitlement from '../../hooks/useToeicEntitlement';
import { isThptExamFree } from '../../lib/thpt/thpt-access-policy';
import examsIndex from '../../data/thpt/exams_index.json';
import drillsIndex from '../../data/thpt/drills_index.json';
import flashcardsMeta from '../../data/thpt/flashcards_modules.json';
import {
  getThptTargetScore,
  saveThptTargetScore,
  getThptUserSummary,
  getThptLatestDiagnostic,
  getThptMistakes,
  getThptDailyGoal,
  getLatestThptDraft,
  getWeeklyFeaturedThptExam,
  getThptCountdownInfo,
  getThptUserProvince,
  saveThptUserProvince,
  VN_PROVINCES_TOP,
  computeThptWeeklyPlan,
  computeThptMilestones,
  syncThptWithCloud,
} from '../../lib/thpt/thpt-client-store';
import { downloadThptParentReportPng } from '../../lib/thpt/share-card-generator';

export default function ThptHubPage() {
  const router = useRouter();
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();
  const userId = globalAuth.currentUser?.id || 'guest';
  const { isVip } = useToeicEntitlement();

  const [targetScore, setTargetScore] = useState(8.0);
  const [summary, setSummary] = useState({
    totalAttempts: 0,
    completedExams: 0,
    bestScore: 0,
    avgScore: 0,
    avgAccuracy: 0,
    weeklyExamCount: 0,
    bySlug: {},
    recentAttempts: [],
  });
  const [latestDiag, setLatestDiag] = useState(null);
  const [allMistakes, setAllMistakes] = useState([]);
  const [dailyGoal, setDailyGoal] = useState({ solvedToday: 0, dailyTarget: 20, streak: 0 });
  const [latestDraft, setLatestDraft] = useState(null);
  const [userProvince, setUserProvince] = useState('Toàn quốc');
  const [lbProvince, setLbProvince] = useState('ALL');
  const [weeklyLb, setWeeklyLb] = useState([]);
  const [cloudNotice, setCloudNotice] = useState('');

  // Streamlined 3-Tab Hub: 'exams' (Kho Đề + 4 Lối Tắt) | 'weekly' (Đua Top Tuần) | 'progress' (Tiến Độ & Lịch Sử)
  const [hubTab, setHubTab] = useState('exams');
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'exclusive' | '2026' | '2025'
  const [provinceFilter, setProvinceFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    setVisibleCount(12);
  }, [sourceFilter, provinceFilter, searchQuery]);

  const weeklyExam = useMemo(() => getWeeklyFeaturedThptExam(examsIndex), []);
  const countdown = useMemo(() => getThptCountdownInfo(), []);

  const refreshLocalState = () => {
    setTargetScore(getThptTargetScore(userId));
    setSummary(getThptUserSummary(userId));
    setLatestDiag(getThptLatestDiagnostic(userId));
    setAllMistakes(getThptMistakes(userId));
    setDailyGoal(getThptDailyGoal(userId));
    setLatestDraft(getLatestThptDraft(userId));
    setUserProvince(getThptUserProvince(userId));
  };

  useEffect(() => {
    refreshLocalState();
  }, [userId]);

  // Seamless Guest -> Cloud Auto-Merge when user signs in
  useEffect(() => {
    if (!globalAuth.activeAuthToken || !userId || userId === 'guest') return;
    let active = true;
    syncThptWithCloud({
      authToken: globalAuth.activeAuthToken,
      userId,
      displayName: globalAuth.currentUser?.name || 'Thí sinh',
      province: getThptUserProvince(userId),
    }).then((res) => {
      if (!active || !res?.synced) return;
      refreshLocalState();
      if (res.mergedGuestCount > 0) {
        setCloudNotice(`Đã đồng bộ an toàn ${res.mergedGuestCount} dữ liệu làm thử vào tài khoản của bạn!`);
        setTimeout(() => setCloudNotice(''), 5000);
      }
    });
    return () => {
      active = false;
    };
  }, [globalAuth.activeAuthToken, userId]);

  // Fetch Weekly National Mock Leaderboard
  useEffect(() => {
    if (!weeklyExam?.weekKey) return;
    let active = true;
    const params = new URLSearchParams({
      week: weeklyExam.weekKey,
      province: lbProvince,
      limit: '10',
    });
    fetch(`/api/thpt/leaderboard?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (active && Array.isArray(d?.leaderboard)) setWeeklyLb(d.leaderboard);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [weeklyExam?.weekKey, lbProvince]);

  const pendingMistakes = useMemo(
    () => allMistakes.filter((m) => !m.resolved).length,
    [allMistakes]
  );

  const weeklyPlan = useMemo(
    () =>
      computeThptWeeklyPlan({
        targetScore,
        summary,
        latestDiag,
        pendingMistakes,
        latestDraft,
        weeklyExam,
      }),
    [targetScore, summary, latestDiag, pendingMistakes, latestDraft, weeklyExam]
  );

  const milestones = useMemo(
    () => computeThptMilestones({ summary, mistakes: allMistakes, latestDiag, dailyGoal }),
    [summary, allMistakes, latestDiag, dailyGoal]
  );

  const handleTargetSelect = (val) => {
    setTargetScore(val);
    saveThptTargetScore(val, userId);
  };

  const handleSelectView = (view) => {
    if (view === 'thpt') return;
    if (view === 'toeic') return router.push('/toeic');
    router.push(`/?view=${view}`);
  };

  const exclusiveCount = useMemo(
    () => examsIndex.filter((e) => e.is_exclusive_original).length,
    []
  );

  const provinces = useMemo(() => {
    const set = new Set();
    for (const e of examsIndex) {
      if (e.province_or_school && !e.is_exclusive_original) set.add(e.province_or_school);
    }
    return ['ALL', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'))];
  }, []);

  const getExamCardView = (exam) => {
    const rawBand = String(exam.target_band || '');
    const scoreMatch = rawBand.match(/(\d\.\d\s*[–-]\s*\d\.\d\+?)/);
    const shortBand = scoreMatch ? `${scoreMatch[1].replace(/\s+/g, '')}đ` : '7.5–8.5đ';

    let bandVariant = 'primary';
    if (shortBand.startsWith('6.')) bandVariant = 'success';
    else if (shortBand.startsWith('8.')) bandVariant = 'warning';

    if (exam.is_exclusive_original) {
      const numMatch = String(exam.slug || '').match(/(\d{2})$/);
      const numStr = numMatch ? numMatch[1] : String(exam.test_num || '01').padStart(2, '0');
      const levelTag = rawBand.includes('Nền tảng')
        ? 'Nền tảng'
        : rawBand.includes('Nâng cao') || rawBand.includes('Vận dụng')
        ? 'Nâng cao'
        : 'Chuẩn 2026';
      return {
        chip: `Đề ${numStr}`,
        title: `Đề Độc Quyền #${numStr} · ${levelTag}`,
        meta: 'Đề độc quyền · 40 câu · 50p',
        shortBand,
        bandVariant,
      };
    }

    const cleanTitle =
      exam.province_or_school ||
      String(exam.title || '')
        .replace(/^Đề thi thử TN THPT Tiếng Anh\s*\d{4}\s*[–-]\s*/i, '')
        .trim();

    return {
      chip: `${exam.year}`,
      title: cleanTitle,
      meta: 'Đề Sở/Trường · 40 câu · 50p',
      shortBand,
      bandVariant,
    };
  };

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return examsIndex.filter((e) => {
      if (sourceFilter === 'exclusive' && !e.is_exclusive_original) return false;
      if (sourceFilter === '2026' && (e.is_exclusive_original || e.year !== 2026)) return false;
      if (sourceFilter === '2025' && (e.is_exclusive_original || e.year !== 2025)) return false;
      if (provinceFilter !== 'ALL' && e.province_or_school !== provinceFilter) return false;
      if (q) {
        const hay = `${e.title} ${e.province_or_school} ${e.slug} ${(e.reading_themes || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sourceFilter, provinceFilter, searchQuery]);

  // 4 Compact Visual Shortcut Cards (matching TOEIC's crisp card aesthetic with SectionCardWatermark)
  const quickShortcuts = [
    {
      id: 'diagnostic',
      title: 'Đo Trình Độ 15p',
      sub: latestDiag ? `Gần nhất: ${Number(latestDiag.score10 || 0).toFixed(1)}đ` : '20 câu · Lộ trình riêng',
      href: '/thpt/diagnostic',
      icon: 'target',
      wm: 'toeic-diag',
      tone: 'var(--ds-accent)',
    },
    {
      id: 'drills',
      title: '6 Dạng Bài 2026',
      sub: '739 câu chọn lọc',
      href: '/thpt/practice/arrangement',
      icon: 'bolt',
      wm: 'toeic-xray',
      tone: 'var(--ds-success)',
    },
    {
      id: 'mistakes',
      title: 'Sổ Tay Câu Sai',
      sub: pendingMistakes > 0 ? `${pendingMistakes} câu cần ôn lại` : 'Tự gom lỗi khi thi',
      href: '/thpt/mistakes',
      icon: 'book',
      wm: 'toeic-tests',
      tone: pendingMistakes > 0 ? 'var(--ds-warning)' : 'var(--ds-accent)',
    },
    {
      id: 'flashcards',
      title: '703 Từ Hay Thi',
      sub: `${flashcardsMeta.modules?.length || 10} chủ đề SGK mới`,
      href: '/thpt/flashcards',
      icon: 'refresh',
      wm: 'toeic-dictation',
      tone: 'var(--ds-accent)',
    },
  ];

  const heroOverlayBg = isLight
    ? 'linear-gradient(115deg, rgba(255,255,255,0.96) 0%, rgba(248,250,252,0.92) 55%, rgba(224,242,254,0.72) 100%)'
    : 'linear-gradient(115deg, rgba(15,23,42,0.96) 0%, rgba(15,23,42,0.9) 55%, rgba(12,74,110,0.72) 100%)';

  const weeklyOverlayBg = isLight
    ? 'linear-gradient(115deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.9) 60%, rgba(254,243,199,0.72) 100%)'
    : 'linear-gradient(115deg, rgba(15,23,42,0.96) 0%, rgba(30,41,59,0.9) 60%, rgba(120,53,15,0.62) 100%)';

  return (
    <>
      <Head>
        <title>Thi THPT Quốc Gia Tiếng Anh 2026–2027 — 81 Đề Chuẩn Mới 2026 | GrammarPro.io.vn</title>
        <meta
          name="description"
          content="Phòng thi thử THPT Quốc Gia tiếng Anh chuẩn cấu trúc mới 2026 (40 câu · 50 phút · thang điểm 10): 20 đề độc quyền 2027, 61 đề Sở/Trường 2025–2026, 6 gói luyện dạng bài và 703 từ vựng hay thi."
        />
        <link rel="canonical" href="https://grammarpro.io.vn/thpt" />
      </Head>

      <AppShell2026
        activeView="thpt"
        thptSubView="hub"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="Trung tâm Thi THPT Quốc Gia"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container">
            {cloudNotice && (
              <div
                className="toeic-card"
                style={{
                  padding: '0.65rem 1rem',
                  marginBottom: '0.85rem',
                  border: '1.5px solid var(--ds-success-border)',
                  backgroundColor: 'var(--ds-success-bg)',
                  color: 'var(--ds-success)',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                }}
              >
                {cloudNotice}
              </div>
            )}

            {/* 1. UNIFIED VISUAL HERO BANNER (Blended Editorial .webp Background + Clean Hierarchy) */}
            <div
              className="toeic-card"
              style={{
                position: 'relative',
                overflow: 'hidden',
                padding: '1.45rem 1.5rem',
                marginBottom: '1.15rem',
                border: '1.5px solid var(--ds-accent-border)',
                backgroundImage: `${heroOverlayBg}, url('/assets/banners/02-diagnostic-roadmap.webp')`,
                backgroundSize: 'cover',
                backgroundPosition: 'right center',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.15rem',
                }}
              >
                <div style={{ maxWidth: '610px', flex: '1 1 300px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
                    <ToeicBadge variant="warning">Còn {countdown.daysLeft} ngày tới Kỳ thi THPT {countdown.targetYear}</ToeicBadge>
                    <ToeicBadge variant="primary">81 Đề Chuẩn 2026 · 40 Câu / 50p</ToeicBadge>
                  </div>

                  <h1
                    style={{
                      fontSize: 'clamp(1.35rem, 3vw, 1.72rem)',
                      fontWeight: 900,
                      margin: '0 0 0.4rem 0',
                      color: 'var(--ds-text-heading)',
                      lineHeight: 1.24,
                    }}
                  >
                    Luyện Thi Tiếng Anh THPT Quốc Gia
                  </h1>

                  <p
                    style={{
                      fontSize: '0.88rem',
                      color: 'var(--ds-text-secondary)',
                      margin: '0 0 1rem 0',
                      lineHeight: 1.55,
                    }}
                  >
                    Phòng thi tập trung 50 phút chuẩn sách in, chấm thang 10.0 tự động, điền đáp án trực tiếp vào bài đọc và giải thích chi tiết từng câu.
                  </p>

                  {/* 2 Clean Primary CTAs (Smart Next Action + Browse Exams) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    {weeklyPlan.nextAction && (
                      <Link href={weeklyPlan.nextAction.href}>
                        <ToeicButton variant="primary">
                          {weeklyPlan.nextAction.cta}
                        </ToeicButton>
                      </Link>
                    )}
                    <ToeicButton
                      variant="secondary"
                      onClick={() => {
                        setHubTab('exams');
                        if (typeof document !== 'undefined') {
                          document.getElementById('kho-de')?.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                    >
                      Chọn từ 81 Đề Thi
                    </ToeicButton>
                  </div>
                </div>

                {/* Compact Right Summary Panel (Target + 3 Live Stats) */}
                <div
                  style={{
                    width: '100%',
                    maxWidth: '330px',
                    padding: '0.9rem 1rem',
                    borderRadius: '14px',
                    backgroundColor: isLight ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.78)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ds-text-muted)' }}>
                      Mục tiêu của bạn
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {[6.5, 8.0, 9.0].map((band) => {
                        const act = targetScore === band;
                        return (
                          <button
                            key={band}
                            type="button"
                            onClick={() => handleTargetSelect(band)}
                            style={{
                              padding: '2px 8px',
                              borderRadius: '999px',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              cursor: 'pointer',
                              border: `1px solid ${act ? 'var(--ds-btn-primary)' : 'var(--ds-border)'}`,
                              backgroundColor: act ? 'var(--ds-btn-primary)' : 'transparent',
                              color: act ? 'var(--ds-text-on-accent)' : 'var(--ds-text-secondary)',
                            }}
                          >
                            {band.toFixed(1)}+
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.45rem' }}>
                    <div style={{ textAlign: 'center', padding: '0.5rem 0.3rem', borderRadius: '9px', backgroundColor: 'var(--ds-bg-elevated)' }}>
                      <div style={{ fontSize: '1.08rem', fontWeight: 900, color: 'var(--ds-accent)' }}>
                        {summary.completedExams}<span style={{ fontSize: '0.68rem', color: 'var(--ds-text-muted)' }}>/81</span>
                      </div>
                      <div style={{ fontSize: '0.67rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Đề đã làm</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.5rem 0.3rem', borderRadius: '9px', backgroundColor: 'var(--ds-bg-elevated)' }}>
                      <div style={{ fontSize: '1.08rem', fontWeight: 900, color: 'var(--ds-success)' }}>
                        {summary.bestScore > 0 ? summary.bestScore.toFixed(1) : '—'}
                      </div>
                      <div style={{ fontSize: '0.67rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Cao nhất</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.5rem 0.3rem', borderRadius: '9px', backgroundColor: 'var(--ds-bg-elevated)' }}>
                      <div style={{ fontSize: '1.08rem', fontWeight: 900, color: 'var(--ds-warning)' }}>
                        {dailyGoal.solvedToday}/{dailyGoal.dailyTarget}
                      </div>
                      <div style={{ fontSize: '0.67rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Hôm nay</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. SLEEK 4-TOOL SHORTCUT STRIP (With Editorial Watermarks — 4-col Desktop / 2x2 Mobile) */}
            <div className="toeic-grid-4" style={{ gap: '0.75rem', marginBottom: '1.25rem' }}>
              {quickShortcuts.map((sc) => (
                <Link key={sc.id} href={sc.href} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div
                    className="toeic-card toeic-card-interactive"
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      padding: '0.9rem 1rem',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.35rem',
                    }}
                  >
                    <SectionCardWatermark kind={sc.wm} />
                    <div style={{ position: 'relative', zIndex: 2 }}>
                      <div style={{ color: sc.tone, marginBottom: '0.35rem' }}>
                        <KitIcon name={sc.icon} size={18} />
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--ds-text-heading)', lineHeight: 1.3 }}>
                        {sc.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)', marginTop: '2px' }}>
                        {sc.sub}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* 3. CLEAN 3-TAB HUB SWITCHER */}
            <div id="kho-de" className="toeic-hub-tabs" role="tablist" aria-label="Phân khu Thi THPT">
              <button
                type="button"
                role="tab"
                aria-selected={hubTab === 'exams'}
                onClick={() => setHubTab('exams')}
                className={`toeic-hub-tab-btn ${hubTab === 'exams' ? 'is-active' : ''}`}
              >
                <KitIcon name="books" size={14} />
                <span>Kho 81 Đề Thi</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={hubTab === 'weekly'}
                onClick={() => setHubTab('weekly')}
                className={`toeic-hub-tab-btn ${hubTab === 'weekly' ? 'is-active' : ''}`}
              >
                <KitIcon name="trophy" size={14} />
                <span>Đua Top Tuần</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={hubTab === 'progress'}
                onClick={() => setHubTab('progress')}
                className={`toeic-hub-tab-btn ${hubTab === 'progress' ? 'is-active' : ''}`}
              >
                <KitIcon name="clock" size={14} />
                <span>Tiến Độ ({summary.totalAttempts})</span>
              </button>
            </div>

            {/* TAB 1: CLEAN 81-EXAM CATALOG */}
            {hubTab === 'exams' && (
              <div>
                <div
                  className="toeic-card"
                  style={{
                    padding: '0.85rem 1rem',
                    marginBottom: '1rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.7rem',
                  }}
                >
                  <div className="thpt-hscroll-strip" style={{ gap: '0.4rem' }}>
                    {[
                      { id: 'all', label: `Tất cả (${examsIndex.length})` },
                      { id: 'exclusive', label: `20 Đề Độc Quyền 2027` },
                      { id: '2026', label: 'Đề Sở 2026' },
                      { id: '2025', label: 'Đề Sở 2025' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSourceFilter(tab.id)}
                        className="ds-focusable"
                        style={{
                          minHeight: '34px',
                          whiteSpace: 'nowrap',
                          padding: '5px 12px',
                          borderRadius: '999px',
                          fontSize: '0.76rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          border: `1px solid ${sourceFilter === tab.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                          backgroundColor: sourceFilter === tab.id ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                          color: sourceFilter === tab.id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="thpt-filter-controls">
                    <select
                      value={provinceFilter}
                      onChange={(e) => setProvinceFilter(e.target.value)}
                      aria-label="Lọc theo tỉnh hoặc trường"
                      style={{
                        height: '36px',
                        padding: '0 10px',
                        borderRadius: '8px',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        color: 'var(--ds-text)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        maxWidth: '210px',
                      }}
                    >
                      <option value="ALL">Tất cả Sở / Trường</option>
                      {provinces
                        .filter((p) => p !== 'ALL')
                        .map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                    </select>

                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm tên đề, tỉnh..."
                      aria-label="Tìm kiếm đề thi THPT"
                      style={{
                        height: '36px',
                        padding: '0 11px',
                        borderRadius: '8px',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        color: 'var(--ds-text)',
                        fontSize: '0.78rem',
                        minWidth: '185px',
                      }}
                    />
                  </div>
                </div>

                {filteredExams.length === 0 ? (
                  <div className="toeic-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                    Không tìm thấy đề thi nào khớp với bộ lọc hiện tại.
                  </div>
                ) : (
                  <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 268px), 1fr))',
                      gap: '0.75rem',
                    }}
                  >
                    {filteredExams.slice(0, visibleCount).map((exam) => {
                      const bestAttempt = summary.bySlug[exam.slug];
                      const cv = getExamCardView(exam);
                      const isLockedVip = !isVip && !isThptExamFree(exam, examsIndex);
                      return (
                        <Link
                          key={exam.slug}
                          href={`/thpt/tests/${exam.slug}`}
                          style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                          <div
                            className="toeic-card toeic-card-interactive"
                            style={{
                              height: '100%',
                              padding: '0.9rem 1rem',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: '0.65rem',
                              border: exam.is_exclusive_original
                                ? '1.5px solid var(--ds-accent-border)'
                                : undefined,
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', marginBottom: '0.5rem' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    padding: '2px 9px',
                                    borderRadius: '7px',
                                    fontSize: '0.74rem',
                                    fontWeight: 900,
                                    backgroundColor: exam.is_exclusive_original ? 'var(--ds-btn-primary)' : 'var(--ds-bg-elevated)',
                                    color: exam.is_exclusive_original ? 'var(--ds-text-on-accent)' : 'var(--ds-text-secondary)',
                                    border: exam.is_exclusive_original ? 'none' : '1px solid var(--ds-border)',
                                  }}
                                >
                                  {cv.chip}
                                </span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  {isLockedVip && <ToeicBadge variant="warning">VIP</ToeicBadge>}
                                  <ToeicBadge variant={cv.bandVariant}>{cv.shortBand}</ToeicBadge>
                                </div>
                              </div>

                              <h3
                                style={{
                                  fontSize: '0.94rem',
                                  fontWeight: 800,
                                  margin: 0,
                                  color: 'var(--ds-text-heading)',
                                  lineHeight: 1.35,
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                }}
                              >
                                {cv.title}
                              </h3>
                            </div>

                            <div
                              style={{
                                paddingTop: '0.55rem',
                                borderTop: '1px solid var(--ds-border-subtle)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.4rem',
                              }}
                            >
                              <span style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--ds-text-muted)' }}>
                                {cv.meta}
                              </span>
                              <span
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 800,
                                  color: bestAttempt ? 'var(--ds-success)' : 'var(--ds-accent)',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {bestAttempt ? `${Number(bestAttempt.score10).toFixed(1)}đ · Thi lại →` : 'Vào thi →'}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {visibleCount < filteredExams.length && (
                    <div style={{ textAlign: 'center', marginTop: '1.15rem' }}>
                      <ToeicButton
                        variant="secondary"
                        onClick={() => setVisibleCount((c) => c + 12)}
                      >
                        Xem thêm đề ({filteredExams.length - visibleCount} đề còn lại)
                      </ToeicButton>
                    </div>
                  )}
                  </>
                )}
              </div>
            )}

            {/* TAB 2: WEEKLY NATIONAL MOCK EVENT + LEADERBOARD (With Visual Background) */}
            {hubTab === 'weekly' && weeklyExam && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div
                  className="toeic-card"
                  style={{
                    padding: '1.35rem 1.45rem',
                    backgroundImage: `${weeklyOverlayBg}, url('/assets/banners/03-gamification-compete.webp')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'right center',
                    border: '1.5px solid var(--ds-warning-border)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
                    <ToeicBadge variant="warning">Đề Thi Thử Toàn Quốc Tuần Này ({weeklyExam.weekKey})</ToeicBadge>
                    <ToeicBadge variant="primary">40 Câu · 50 Phút</ToeicBadge>
                  </div>
                  <h2 style={{ fontSize: '1.22rem', fontWeight: 900, margin: '0 0 0.4rem', color: 'var(--ds-text-heading)' }}>
                    {weeklyExam.title}
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ds-text-secondary)', margin: '0 0 1rem', maxWidth: '580px', lineHeight: 1.55 }}>
                    Toàn bộ học sinh cùng thi chung 1 đề mỗi tuần (làm mới mỗi thứ Hai) để xếp hạng thực tế toàn quốc &amp; theo Tỉnh/Thành phố.
                  </p>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <Link href={`/thpt/tests/${weeklyExam.slug}`}>
                      <ToeicButton variant="primary">
                        Vào Thi Đề Tuần Này (50 Phút) &rarr;
                      </ToeicButton>
                    </Link>
                    <select
                      value={userProvince}
                      onChange={(e) => {
                        setUserProvince(e.target.value);
                        saveThptUserProvince(e.target.value, userId);
                      }}
                      aria-label="Chọn Tỉnh hoặc Thành phố của bạn"
                      style={{
                        height: '40px',
                        padding: '0 10px',
                        borderRadius: '10px',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-card)',
                        color: 'var(--ds-text)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                      }}
                    >
                      {VN_PROVINCES_TOP.map((p) => (
                        <option key={p} value={p}>
                          Tỉnh của bạn: {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="toeic-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                      Bảng Xếp Hạng Tuần Này
                    </h3>
                    <select
                      value={lbProvince}
                      onChange={(e) => setLbProvince(e.target.value)}
                      aria-label="Lọc bảng xếp hạng theo tỉnh"
                      style={{
                        height: '34px',
                        padding: '0 10px',
                        borderRadius: '8px',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        color: 'var(--ds-text)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      <option value="ALL">Toàn quốc</option>
                      {VN_PROVINCES_TOP.filter((p) => p !== 'Toàn quốc').map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {weeklyLb.length === 0 ? (
                    <div style={{ fontSize: '0.84rem', color: 'var(--ds-text-muted)', padding: '1rem 0', textAlign: 'center' }}>
                      Chưa có điểm ghi nhận tuần này. Hãy là thí sinh đầu tiên ghi danh Top 1!
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {weeklyLb.map((row) => (
                        <div
                          key={`${row.rank}_${row.displayName}`}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: '0.84rem',
                            padding: '0.6rem 0.85rem',
                            borderRadius: '10px',
                            backgroundColor: 'var(--ds-bg-elevated)',
                            border: '1px solid var(--ds-border-subtle)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                            <strong style={{ color: row.rank <= 3 ? 'var(--ds-warning)' : 'var(--ds-text-muted)', minWidth: '26px' }}>
                              #{row.rank}
                            </strong>
                            <span style={{ fontWeight: 700, color: 'var(--ds-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {row.displayName}
                            </span>
                            <span style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>({row.province})</span>
                          </div>
                          <strong style={{ color: 'var(--ds-accent)', flexShrink: 0 }}>
                            {Number(row.score10).toFixed(2)}đ
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: PROGRESS TRAJECTORY, WEEKLY PLAN, MILESTONES & PARENT REPORT */}
            {hubTab === 'progress' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="toeic-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem', marginBottom: '0.9rem' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                        Biểu Đồ Tiến Bộ Điểm Số &amp; Kế Hoạch Tuần
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--ds-text-muted)' }}>
                        Tuần này: {weeklyPlan.weeklyDone}/{weeklyPlan.weeklyExamTarget} đề 50p · Mục tiêu: {targetScore.toFixed(1)}đ
                      </span>
                    </div>
                    <ToeicButton
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        downloadThptParentReportPng({
                          userName: globalAuth.currentUser?.name || 'Học sinh GrammarPro',
                          completedExams: summary.completedExams,
                          bestScore: summary.bestScore,
                          avgScore: summary.avgScore,
                          targetScore,
                          streak: dailyGoal.streak || 0,
                          weeklyDone: weeklyPlan.weeklyDone,
                          weeklyTarget: weeklyPlan.weeklyExamTarget,
                          pendingMistakes,
                          daysLeft: countdown.daysLeft,
                        })
                      }
                    >
                      Tải ảnh Báo Cáo Tuần gửi Phụ Huynh
                    </ToeicButton>
                  </div>

                  {summary.recentAttempts.length >= 2 ? (
                    (() => {
                      const pts = [...summary.recentAttempts].reverse().slice(-10);
                      const W = 680;
                      const H = 170;
                      const padX = 36;
                      const padY = 20;
                      const usableW = W - padX * 2;
                      const usableH = H - padY * 2;
                      const targetY = padY + usableH * (1 - targetScore / 10);
                      const coords = pts.map((p, i) => ({
                        x: padX + (usableW * i) / Math.max(1, pts.length - 1),
                        y: padY + usableH * (1 - Math.min(10, Math.max(0, Number(p.score10 || 0))) / 10),
                        score: Number(p.score10 || 0),
                      }));
                      const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
                      return (
                        <div style={{ overflowX: 'auto' }}>
                          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: '190px', display: 'block' }}>
                            <line x1={padX} y1={targetY} x2={W - padX} y2={targetY} stroke="var(--ds-success)" strokeDasharray="5 5" strokeWidth="1.5" />
                            <text x={W - padX - 4} y={targetY - 6} textAnchor="end" fill="var(--ds-success)" fontSize="11" fontWeight="700">
                              Mục tiêu {targetScore.toFixed(1)}đ
                            </text>
                            <polyline fill="none" stroke="var(--ds-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={poly} />
                            {coords.map((c, idx) => (
                              <g key={idx}>
                                <circle cx={c.x} cy={c.y} r="5" fill="var(--ds-accent)" stroke="var(--ds-card)" strokeWidth="2" />
                                <text x={c.x} y={c.y - 9} textAnchor="middle" fill="var(--ds-text-heading)" fontSize="11" fontWeight="800">
                                  {c.score.toFixed(1)}
                                </text>
                              </g>
                            ))}
                          </svg>
                        </div>
                      );
                    })()
                  ) : (
                    <div style={{ fontSize: '0.82rem', color: 'var(--ds-text-muted)', padding: '0.5rem 0' }}>
                      Hoàn thành từ 2 đề thi thử trở lên để mở khóa đường biểu đồ tăng trưởng điểm số!
                    </div>
                  )}
                </div>

                {/* 6 Exam Season Milestones */}
                <div className="toeic-card" style={{ padding: '1.25rem' }}>
                  <h3 style={{ margin: '0 0 0.8rem', fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                    Cột Mốc Mùa Thi 2026 ({milestones.filter((m) => m.unlocked).length}/{milestones.length})
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 210px), 1fr))', gap: '0.65rem' }}>
                    {milestones.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          padding: '0.75rem 0.9rem',
                          borderRadius: '10px',
                          backgroundColor: m.unlocked ? 'var(--ds-success-bg)' : 'var(--ds-bg-elevated)',
                          border: `1.5px solid ${m.unlocked ? 'var(--ds-success-border)' : 'var(--ds-border-subtle)'}`,
                          opacity: m.unlocked ? 1 : 0.72,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
                          <strong style={{ fontSize: '0.84rem', color: m.unlocked ? 'var(--ds-success)' : 'var(--ds-text-heading)' }}>
                            {m.title}
                          </strong>
                          <StatusDot tone={m.unlocked ? 'success' : 'muted'} size={8} />
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--ds-text-secondary)', lineHeight: 1.45 }}>
                          {m.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Attempts List */}
                <div className="toeic-card" style={{ padding: '1.25rem' }}>
                  <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                    Lịch Sử Làm Bài Gần Đây
                  </h3>
                  {summary.recentAttempts.length === 0 ? (
                    <div style={{ padding: '1rem 0', textAlign: 'center', color: 'var(--ds-text-muted)', fontSize: '0.84rem' }}>
                      Bạn chưa hoàn thành đề thi THPT nào. Hãy bắt đầu bằng bài Đo Trình Độ 15p hoặc Đề Độc Quyền 2027!
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      {summary.recentAttempts.map((att, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '0.75rem 0.95rem',
                            borderRadius: '10px',
                            backgroundColor: 'var(--ds-bg-elevated)',
                            border: '1px solid var(--ds-border-subtle)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--ds-text-heading)' }}>
                              {att.title}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>
                              Đúng {att.correct}/{att.total} ({att.accuracyPct}%) · {att.mode === 'exam' ? 'Phòng Thi Tập Trung' : 'Luyện Tập'}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                            <strong style={{ fontSize: '1rem', color: 'var(--ds-accent)' }}>
                              {Number(att.score10).toFixed(2)}đ
                            </strong>
                            <Link
                              href={`/thpt/tests/${att.slug}`}
                              style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ds-accent)', textDecoration: 'none' }}
                            >
                              Thi lại &rarr;
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </AppShell2026>
    </>
  );
}
