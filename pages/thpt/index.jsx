import React, { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import { KitIcon, StatusDot } from '../../components/ui-2026/KitIcon';
import { ToeicBadge, ToeicButton } from '../../components/toeic/ui';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';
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

  const [targetScore, setTargetScore] = useState(8.0);
  const [summary, setSummary] = useState({
    totalAttempts: 0,
    completedExams: 0,
    bestScore: 0,
    avgAccuracy: 0,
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

  // Catalog filter state
  const [hubTab, setHubTab] = useState('exams'); // 'exams' | 'drills' | 'history'
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'exclusive' | '2026' | '2025'
  const [provinceFilter, setProvinceFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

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
      limit: '8',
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
  const corpusCount = examsIndex.length - exclusiveCount;

  const provinces = useMemo(() => {
    const set = new Set();
    for (const e of examsIndex) {
      if (e.province_or_school) set.add(e.province_or_school);
    }
    return ['ALL', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'))];
  }, []);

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

  const featureCards = [
    {
      id: 'diagnostic',
      title: 'Đo Trình Độ THPT Trong 15 Phút',
      desc: 'Làm nhanh 20 câu phủ đủ 6 dạng bài mới nhất, biết ngay điểm dự kiến thang 10.0 và nhận lộ trình ôn tập cá nhân hóa.',
      badge: latestDiag ? `Gần nhất: ${Number(latestDiag.score10 || 0).toFixed(2)}đ` : 'Miễn phí · 20 Câu · 15p',
      badgeVariant: 'primary',
      cta: latestDiag ? 'Xem Lộ Trình / Đo Lại' : 'Đo Trình Độ Ngay',
      href: '/thpt/diagnostic',
      icon: 'target',
    },
    {
      id: 'exclusive',
      title: '20 Đề Độc Quyền 2027 (Song Ngữ)',
      desc: 'Biên soạn mới 100% chuẩn cấu trúc mới 2026 (40 câu · 50 phút), tích hợp dịch song ngữ 100/100 bài đọc và lời giải chi tiết 5 bước.',
      badge: `${exclusiveCount} Đề · 800 Câu · Song ngữ`,
      badgeVariant: 'primary',
      cta: 'Thi Đề Độc Quyền',
      onClick: () => {
        setHubTab('exams');
        setSourceFilter('exclusive');
        if (typeof document !== 'undefined') {
          document.getElementById('kho-de')?.scrollIntoView({ behavior: 'smooth' });
        }
      },
      icon: 'sparkles',
    },
    {
      id: 'drills',
      title: 'Luyện 6 Dạng Bài Chuẩn 2026',
      desc: 'Đánh trúng từng phần hay mất điểm: Sắp xếp hội thoại/đoạn văn, Chèn câu [I–IV], Đọc điền ngữ pháp, Cụm từ, Điền mệnh đề & Đọc hiểu.',
      badge: '6 Gói · 739 Câu Chọn Lọc',
      badgeVariant: 'success',
      cta: 'Vào Luyện Dạng Bài',
      href: '/thpt/practice/arrangement',
      icon: 'bolt',
    },
    {
      id: 'mistakes',
      title: 'Sổ Tay Câu Sai & 703 Từ Hay Thi',
      desc: pendingMistakes > 0
        ? `Đang có ${pendingMistakes} câu từng làm sai chờ bạn ôn lại. Tự động lưu câu sai khi làm đề & kết hợp 703 từ vựng nhắc ôn đúng lúc sắp quên.`
        : 'Tự động gom toàn bộ câu bạn từng làm sai để ôn lại cho tới khi thành thạo, kết hợp 703 từ vựng hay thi chia 10 chủ đề SGK.',
      badge: pendingMistakes > 0 ? `${pendingMistakes} Câu Cần Ôn` : `${flashcardsMeta.total_words || 703} Từ Hay Thi`,
      badgeVariant: pendingMistakes > 0 ? 'warning' : 'success',
      cta: pendingMistakes > 0 ? 'Ôn Câu Sai Ngay' : 'Học Từ Vựng Nhớ Lâu',
      href: pendingMistakes > 0 ? '/thpt/mistakes' : '/thpt/flashcards',
      icon: 'refresh',
    },
  ];

  return (
    <>
      <Head>
        <title>Thi THPT Quốc Gia Tiếng Anh 2026–2027 — 81 Đề Chuẩn Mới 2026 | GrammarPro.io.vn</title>
        <meta
          name="description"
          content="Phòng thi thử THPT Quốc Gia tiếng Anh chuẩn cấu trúc mới 2026 (40 câu · 50 phút · thang điểm 10): 20 đề độc quyền song ngữ 2027, 61 đề Sở/Trường 2025–2026, 6 gói luyện dạng bài và 703 từ vựng hay thi nhắc ôn đúng lúc sắp quên."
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
            {/* HERO BANNER WITH TARGET SCORE SELECTOR & LIVE STATS */}
            <div
              className="toeic-card"
              style={{
                padding: '1.35rem 1.5rem',
                marginBottom: '1.15rem',
                border: '1.5px solid var(--ds-accent-border)',
                background:
                  'linear-gradient(135deg, var(--ds-card) 0%, var(--ds-accent-bg) 100%)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <div style={{ maxWidth: '640px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
                    <ToeicBadge variant="primary">Chuẩn Cấu Trúc Mới 2026 · 40 Câu / 50 Phút</ToeicBadge>
                    <ToeicBadge variant="success">81 Đề Sẵn Sàng · 3.240 Câu Hỏi</ToeicBadge>
                  </div>
                  <h1
                    style={{
                      fontSize: '1.55rem',
                      fontWeight: 900,
                      margin: '0 0 0.4rem 0',
                      color: 'var(--ds-text-heading)',
                      lineHeight: 1.25,
                    }}
                  >
                    Trung Tâm Luyện Thi THPT Quốc Gia Tiếng Anh
                  </h1>
                  <p
                    style={{
                      fontSize: '0.88rem',
                      color: 'var(--ds-text-secondary)',
                      margin: '0 0 0.9rem 0',
                      lineHeight: 1.55,
                    }}
                  >
                    Trải nghiệm phòng thi Focus 50 phút chuẩn Bộ GD&amp;ĐT, chấm điểm tự động thang 10.0, dịch song ngữ từng đoạn văn và lời giải 5 tầng liên kết trực tiếp 53 bài Ngữ pháp.
                  </p>

                  {/* Target Band Selector */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--ds-text-muted)' }}>
                      Mục tiêu của bạn:
                    </span>
                    {[6.5, 8.0, 9.0, 9.5].map((band) => {
                      const active = targetScore === band;
                      return (
                        <button
                          key={band}
                          type="button"
                          onClick={() => handleTargetSelect(band)}
                          className="ds-focusable"
                          style={{
                            padding: '4px 11px',
                            borderRadius: '999px',
                            fontSize: '0.76rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            border: `1.5px solid ${active ? 'var(--ds-btn-primary)' : 'var(--ds-border)'}`,
                            backgroundColor: active ? 'var(--ds-btn-primary)' : 'var(--ds-card)',
                            color: active ? 'var(--ds-text-on-accent)' : 'var(--ds-text-secondary)',
                          }}
                        >
                          {band.toFixed(1)}+ điểm
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Compact Metrics Card */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(84px, 1fr))',
                    gap: '0.6rem',
                    minWidth: '270px',
                  }}
                >
                  <div
                    style={{
                      padding: '0.75rem 0.65rem',
                      borderRadius: '11px',
                      backgroundColor: 'var(--ds-card)',
                      border: '1px solid var(--ds-border)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--ds-accent)' }}>
                      {summary.completedExams}
                      <span style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>/81</span>
                    </div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                      Đề đã làm
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '0.75rem 0.65rem',
                      borderRadius: '11px',
                      backgroundColor: 'var(--ds-card)',
                      border: '1px solid var(--ds-border)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--ds-success)' }}>
                      {summary.bestScore > 0 ? summary.bestScore.toFixed(2) : '—'}
                    </div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                      Điểm cao nhất
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '0.75rem 0.65rem',
                      borderRadius: '11px',
                      backgroundColor: 'var(--ds-card)',
                      border: '1px solid var(--ds-border)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--ds-warning)' }}>
                      {summary.avgAccuracy > 0 ? `${summary.avgAccuracy}%` : `${targetScore.toFixed(1)}`}
                    </div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                      {summary.avgAccuracy > 0 ? 'Độ chính xác' : 'Mục tiêu'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CLOUD MERGE NOTICE */}
            {cloudNotice && (
              <div
                className="toeic-card"
                style={{
                  padding: '0.7rem 1rem',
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

            {/* EXAM COUNTDOWN + DYNAMIC WEEKLY PLAN + NEXT BEST ACTION */}
            <div
              className="toeic-card"
              style={{
                padding: '1rem 1.2rem',
                marginBottom: '1.1rem',
                border: '1.5px solid var(--ds-accent-border)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '1rem',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                  <ToeicBadge variant="warning">Còn {countdown.daysLeft} ngày tới Kỳ thi THPT {countdown.targetYear}</ToeicBadge>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                    ({countdown.weeksLeft} tuần · dự kiến {countdown.examDateLabel})
                  </span>
                </div>
                <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-text-heading)', marginBottom: '4px' }}>
                  Kế hoạch tuần: {weeklyPlan.weeklyDone}/{weeklyPlan.weeklyExamTarget} đề 50p · Hôm nay: {dailyGoal.solvedToday}/{dailyGoal.dailyTarget} câu
                  {dailyGoal.streak > 0 ? ` · Chuỗi ${dailyGoal.streak} ngày` : ''}
                </div>
                <div style={{ width: '100%', maxWidth: '300px', height: '7px', borderRadius: '999px', backgroundColor: 'var(--ds-border-subtle)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.min(100, Math.round((dailyGoal.solvedToday / Math.max(1, dailyGoal.dailyTarget)) * 100))}%`,
                      height: '100%',
                      borderRadius: '999px',
                      backgroundColor: dailyGoal.solvedToday >= dailyGoal.dailyTarget ? 'var(--ds-success)' : 'var(--ds-accent)',
                    }}
                  />
                </div>
              </div>

              {weeklyPlan.nextAction && (
                <div
                  style={{
                    padding: '0.75rem 0.95rem',
                    borderRadius: '11px',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    border: '1px solid var(--ds-border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.65rem',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--ds-accent)', textTransform: 'uppercase' }}>
                      Việc cần làm ngay · {weeklyPlan.nextAction.tag}
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-text-heading)', marginTop: '2px' }}>
                      {weeklyPlan.nextAction.title}
                    </div>
                  </div>
                  <Link href={weeklyPlan.nextAction.href}>
                    <ToeicButton variant="primary" size="sm">
                      {weeklyPlan.nextAction.cta}
                    </ToeicButton>
                  </Link>
                </div>
              )}
            </div>

            {/* WEEKLY NATIONAL MOCK EVENT + LIVE WEEKLY LEADERBOARD */}
            {weeklyExam && (
              <div
                className="toeic-card"
                style={{
                  padding: '1.15rem 1.25rem',
                  marginBottom: '1.25rem',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                  gap: '1.1rem',
                  alignItems: 'start',
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <ToeicBadge variant="primary">Đề Thi Thử Toàn Quốc Tuần Này ({weeklyExam.weekKey})</ToeicBadge>
                    <ToeicBadge variant="success">Song ngữ Anh–Việt</ToeicBadge>
                  </div>
                  <h2 style={{ fontSize: '1.08rem', fontWeight: 900, margin: '0 0 0.35rem', color: 'var(--ds-text-heading)' }}>
                    {weeklyExam.title}
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)', margin: '0 0 0.85rem', lineHeight: 1.55 }}>
                    Toàn bộ học sinh cùng thi chung 1 đề mỗi tuần (làm mới mỗi thứ Hai) để xếp hạng thực tế toàn quốc &amp; theo Tỉnh/Thành phố.
                  </p>
                  <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <Link href={`/thpt/tests/${weeklyExam.slug}`}>
                      <ToeicButton variant="primary" size="sm">
                        Vào Thi Đề Tuần Này (50p) &rarr;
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
                        height: '34px',
                        padding: '0 9px',
                        borderRadius: '8px',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        color: 'var(--ds-text)',
                        fontSize: '0.76rem',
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

                <div
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '11px',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    border: '1px solid var(--ds-border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--ds-text-heading)' }}>
                      Bảng Xếp Hạng Tuần Này
                    </strong>
                    <select
                      value={lbProvince}
                      onChange={(e) => setLbProvince(e.target.value)}
                      aria-label="Lọc bảng xếp hạng theo tỉnh"
                      style={{
                        height: '28px',
                        padding: '0 8px',
                        borderRadius: '7px',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-card)',
                        color: 'var(--ds-text-secondary)',
                        fontSize: '0.72rem',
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
                    <div style={{ fontSize: '0.78rem', color: 'var(--ds-text-muted)', padding: '0.5rem 0' }}>
                      Chưa có điểm ghi nhận tuần này. Hãy là người đầu tiên lên Top 1!
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {weeklyLb.slice(0, 5).map((row) => (
                        <div
                          key={`${row.rank}_${row.displayName}`}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: '0.78rem',
                            padding: '0.35rem 0.55rem',
                            borderRadius: '7px',
                            backgroundColor: 'var(--ds-card)',
                            border: '1px solid var(--ds-border-subtle)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                            <strong style={{ color: row.rank <= 3 ? 'var(--ds-warning)' : 'var(--ds-text-muted)', minWidth: '22px' }}>
                              #{row.rank}
                            </strong>
                            <span style={{ fontWeight: 700, color: 'var(--ds-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {row.displayName}
                            </span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--ds-text-muted)' }}>({row.province})</span>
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

            {/* 4 CORE MODULE CARDS (Mirroring TOEIC 2x2 Grid) */}
            <div className="toeic-grid-2" style={{ gap: '0.9rem', marginBottom: '1.35rem' }}>
              {featureCards.map((fc) => {
                const cardInner = (
                  <div
                    className="toeic-card toeic-card-interactive"
                    style={{
                      height: '100%',
                      padding: '1.1rem 1.2rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.7rem',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.55rem' }}>
                        <span style={{ color: 'var(--ds-accent)' }}>
                          <KitIcon name={fc.icon} size={20} />
                        </span>
                        <ToeicBadge variant={fc.badgeVariant}>{fc.badge}</ToeicBadge>
                      </div>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: '0 0 0.3rem 0', color: 'var(--ds-text-heading)' }}>
                        {fc.title}
                      </h2>
                      <p style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)', lineHeight: 1.48, margin: 0 }}>
                        {fc.desc}
                      </p>
                    </div>
                    <div
                      style={{
                        paddingTop: '0.6rem',
                        borderTop: '1px solid var(--ds-border-subtle)',
                        display: 'flex',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
                        {fc.cta} &rarr;
                      </span>
                    </div>
                  </div>
                );

                if (fc.href) {
                  return (
                    <Link key={fc.id} href={fc.href} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {cardInner}
                    </Link>
                  );
                }
                return (
                  <div key={fc.id} onClick={fc.onClick} style={{ cursor: 'pointer' }}>
                    {cardInner}
                  </div>
                );
              })}
            </div>

            {/* 3-TAB HUB SWITCHER */}
            <div id="kho-de" className="toeic-hub-tabs" role="tablist" aria-label="Phân khu Thi THPT">
              <button
                type="button"
                role="tab"
                aria-selected={hubTab === 'exams'}
                onClick={() => setHubTab('exams')}
                className={`toeic-hub-tab-btn ${hubTab === 'exams' ? 'is-active' : ''}`}
              >
                <KitIcon name="books" size={14} />
                <span>Kho 81 Đề Thi Thử</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={hubTab === 'drills'}
                onClick={() => setHubTab('drills')}
                className={`toeic-hub-tab-btn ${hubTab === 'drills' ? 'is-active' : ''}`}
              >
                <KitIcon name="target" size={14} />
                <span>6 Dạng Bài Chuẩn 2026</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={hubTab === 'history'}
                onClick={() => setHubTab('history')}
                className={`toeic-hub-tab-btn ${hubTab === 'history' ? 'is-active' : ''}`}
              >
                <KitIcon name="clock" size={14} />
                <span>Lịch Sử Làm Bài ({summary.totalAttempts})</span>
              </button>
            </div>

            {/* TAB 1: FILTERABLE 81-EXAM CATALOG */}
            {hubTab === 'exams' && (
              <div>
                {/* Filter Toolbar */}
                <div
                  className="toeic-card"
                  style={{
                    padding: '0.9rem 1rem',
                    marginBottom: '1rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: `Tất cả (${examsIndex.length})` },
                      { id: 'exclusive', label: `Đề Độc Quyền 2027 (${exclusiveCount})` },
                      { id: '2026', label: 'Đề Sở/Trường 2026' },
                      { id: '2025', label: 'Đề Sở/Trường 2025' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSourceFilter(tab.id)}
                        className="ds-focusable"
                        style={{
                          padding: '5px 11px',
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

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      value={provinceFilter}
                      onChange={(e) => setProvinceFilter(e.target.value)}
                      aria-label="Lọc theo tỉnh hoặc trường"
                      style={{
                        height: '34px',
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
                      placeholder="Tìm tên đề, tỉnh, chủ đề..."
                      aria-label="Tìm kiếm đề thi THPT"
                      style={{
                        height: '34px',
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

                {/* Exam Cards Grid */}
                {filteredExams.length === 0 ? (
                  <div className="toeic-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                    Không tìm thấy đề thi nào khớp với bộ lọc hiện tại.
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))',
                      gap: '0.85rem',
                    }}
                  >
                    {filteredExams.map((exam) => {
                      const bestAttempt = summary.bySlug[exam.slug];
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
                              padding: '1rem 1.1rem',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: '0.7rem',
                              border: exam.is_exclusive_original
                                ? '1.5px solid var(--ds-accent-border)'
                                : undefined,
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                                <ToeicBadge variant={exam.is_exclusive_original ? 'primary' : 'neutral'}>
                                  {exam.is_exclusive_original ? 'Độc Quyền 2027' : `Năm ${exam.year}`}
                                </ToeicBadge>
                                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                  {exam.has_bilingual && (
                                    <ToeicBadge variant="success">Song ngữ</ToeicBadge>
                                  )}
                                  {bestAttempt && (
                                    <ToeicBadge variant="warning">
                                      {Number(bestAttempt.score10).toFixed(2)}đ
                                    </ToeicBadge>
                                  )}
                                </div>
                              </div>

                              <h3
                                style={{
                                  fontSize: '0.92rem',
                                  fontWeight: 800,
                                  margin: '0 0 0.35rem 0',
                                  color: 'var(--ds-text-heading)',
                                  lineHeight: 1.38,
                                }}
                              >
                                {exam.title}
                              </h3>

                              <div style={{ fontSize: '0.76rem', color: 'var(--ds-text-muted)', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                <span>40 câu · 50 phút</span>
                                <span>•</span>
                                <span>Mục tiêu {exam.target_band}đ</span>
                                <span>•</span>
                                <span>{exam.reading_words} từ</span>
                              </div>
                            </div>

                            <div
                              style={{
                                paddingTop: '0.6rem',
                                borderTop: '1px solid var(--ds-border-subtle)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                              }}
                            >
                              <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--ds-text-muted)' }}>
                                {exam.province_or_school}
                              </span>
                              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
                                {bestAttempt ? 'Thi lại →' : 'Vào thi →'}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: 6 MICRO-DRILL PACKS (2026) */}
            {hubTab === 'drills' && (
              <div className="toeic-grid-2" style={{ gap: '0.9rem' }}>
                {drillsIndex.map((drill) => (
                  <Link
                    key={drill.id}
                    href={`/thpt/practice/${drill.id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <div
                      className="toeic-card toeic-card-interactive"
                      style={{
                        height: '100%',
                        padding: '1.15rem 1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
                          <ToeicBadge variant="success">{drill.total_questions} Câu Chọn Lọc</ToeicBadge>
                          <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                            ~{drill.target_time_min} phút / lượt
                          </span>
                        </div>
                        <h3 style={{ fontSize: '0.98rem', fontWeight: 800, margin: '0 0 0.35rem 0', color: 'var(--ds-text-heading)' }}>
                          {drill.title_vi}
                        </h3>
                        <p style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                          {drill.subtitle_vi}
                        </p>
                      </div>
                      <div style={{ paddingTop: '0.6rem', borderTop: '1px solid var(--ds-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                          Chấm tức thì + Lời giải 5 tầng
                        </span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
                          Luyện ngay &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* TAB 3: PROGRESS TRAJECTORY, MILESTONES, PARENT REPORT & RECENT HISTORY */}
            {hubTab === 'history' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Score Trajectory SVG + Parent Report Export */}
                <div className="toeic-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem', marginBottom: '0.9rem' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                        Biểu Đồ Tiến Bộ Điểm Số (Thang 10.0)
                      </h3>
                      <span style={{ fontSize: '0.76rem', color: 'var(--ds-text-muted)' }}>
                        So sánh điểm các đề gần nhất với mục tiêu {targetScore.toFixed(1)}đ của bạn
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
                            {/* Target dashed line */}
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
                    <div style={{ fontSize: '0.82rem', color: 'var(--ds-text-muted)', padding: '0.75rem 0' }}>
                      Hoàn thành từ 2 đề thi thử trở lên để mở khóa đường biểu đồ tăng trưởng điểm số!
                    </div>
                  )}
                </div>

                {/* 6 Exam Season Milestones */}
                <div className="toeic-card" style={{ padding: '1.25rem' }}>
                  <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                    Cột Mốc Chinh Phục Mùa Thi 2026 ({milestones.filter((m) => m.unlocked).length}/{milestones.length})
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '0.65rem' }}>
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                      Lịch Sử Làm Bài Gần Đây
                    </h3>
                    <Link href="/thpt/flashcards" style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-accent)', textDecoration: 'none' }}>
                      Ôn 703 Từ Vựng Hay Thi &rarr;
                    </Link>
                  </div>

                  {summary.recentAttempts.length === 0 ? (
                    <div style={{ padding: '1.5rem 0', textAlign: 'center', color: 'var(--ds-text-muted)', fontSize: '0.86rem' }}>
                      Bạn chưa hoàn thành đề thi THPT nào. Hãy chọn một đề Độc Quyền 2027 để bắt đầu!
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {summary.recentAttempts.map((att, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '0.8rem 1rem',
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
                            <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--ds-text-heading)' }}>
                              {att.title}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <StatusDot tone={att.score10 >= 8 ? 'success' : att.score10 >= 6 ? 'warning' : 'danger'} size={7} />
                              <span>
                                Đúng {att.correct}/{att.total} ({att.accuracyPct}%) · {att.mode === 'exam' ? 'Phòng Thi Tập Trung' : 'Luyện Tập'}
                              </span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--ds-accent)' }}>
                              {Number(att.score10).toFixed(2)}đ
                            </span>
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
