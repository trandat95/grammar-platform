import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import { KitIcon, StatusDot } from '../../components/ui-2026/KitIcon';
import { ToeicBadge, ToeicButton, ToeicChoiceCard } from '../../components/toeic/ui';
import ThptStructuredExplanation from '../../components/thpt/ThptStructuredExplanation';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';
import {
  getThptLatestDiagnostic,
  saveThptDiagnosticResult,
  classifyThptLevel,
  recordThptMistakes,
  getThptUserProvince,
  syncThptWithCloud,
  THPT_RADAR_META,
} from '../../lib/thpt/thpt-client-store';

function formatTimer(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function ThptDiagnosticPage() {
  const router = useRouter();
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();
  const userId = globalAuth.currentUser?.id || 'guest';

  const [diagData, setDiagData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState('intro'); // 'intro' | 'testing' | 'result'
  const [latestSaved, setLatestSaved] = useState(null);

  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeftSec, setTimeLeftSec] = useState(900);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [resultObj, setResultObj] = useState(null);
  const [showReview, setShowReview] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [mobileTab, setMobileTab] = useState('split'); // 'passage' | 'questions' | 'split'

  useEffect(() => {
    setLatestSaved(getThptLatestDiagnostic(userId));
  }, [userId]);

  useEffect(() => {
    let active = true;
    fetch('/data/thpt/thpt_diagnostic_20q.json')
      .then((res) => res.json())
      .then((json) => {
        if (active) setDiagData(json);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const questions = diagData?.questions || [];
  const passages = diagData?.passages || [];
  const currentQ = questions[qIdx] || null;
  const currentPassage = useMemo(() => {
    if (!currentQ?.passage_id) return null;
    return passages.find((p) => p.id === currentQ.passage_id) || null;
  }, [currentQ, passages]);

  const answeredCount = useMemo(
    () => questions.filter((q) => Boolean(answers[q.diag_number])).length,
    [questions, answers]
  );

  const handleSubmit = useCallback(() => {
    if (questions.length === 0) return;
    let correct = 0;
    const radarMap = {};
    for (const r of THPT_RADAR_META) {
      radarMap[r.key] = { ...r, total: 0, correct: 0 };
    }

    const wrongItems = [];
    for (const q of questions) {
      const choice = answers[q.diag_number];
      const right = choice && choice === q.correct_answer;
      if (right) {
        correct += 1;
      } else {
        const p = passages.find((item) => item.id === q.passage_id);
        wrongItems.push({
          ...q,
          sourceTitle: 'Bài Đo Trình Độ THPT 15 Phút',
          userChoice: choice || '',
          passage_excerpt: p?.text ? String(p.text).slice(0, 750) : '',
        });
      }
      const rk = q.radar_group || 'T1_CLOZE_GRAMMAR';
      if (radarMap[rk]) {
        radarMap[rk].total += 1;
        if (right) radarMap[rk].correct += 1;
      }
    }

    const total = questions.length;
    const score10 = Number(((correct / total) * 10).toFixed(2));
    const accuracyPct = Math.round((correct / total) * 100);
    const radarList = Object.values(radarMap).map((r) => ({
      ...r,
      pct: r.total > 0 ? Math.round((r.correct / r.total) * 100) : 0,
    }));

    const sortedByWeak = [...radarList].sort((a, b) => a.pct - b.pct);
    const levelInfo = classifyThptLevel(score10);

    const finalResult = {
      score10,
      correct,
      total,
      accuracyPct,
      elapsedSec,
      level: levelInfo,
      radar: radarList,
      weakestTwo: sortedByWeak.slice(0, 2),
      strongest: sortedByWeak[sortedByWeak.length - 1],
    };

    const saved = saveThptDiagnosticResult(finalResult, userId);
    if (wrongItems.length > 0) {
      recordThptMistakes(wrongItems, userId);
    }

    if (globalAuth.activeAuthToken && userId && userId !== 'guest') {
      syncThptWithCloud({
        authToken: globalAuth.activeAuthToken,
        userId,
        displayName: globalAuth.currentUser?.name || 'Thí sinh',
        province: getThptUserProvince(userId),
        awardXpDelta: 30,
      });
    }

    setResultObj(saved);
    setLatestSaved(saved);
    setPhase('result');
    setShowReview(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [questions, passages, answers, elapsedSec, userId]);

  // 15-minute countdown
  useEffect(() => {
    if (phase !== 'testing') return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'testing' && timeLeftSec === 0) {
      handleSubmit();
    }
  }, [phase, timeLeftSec, handleSubmit]);

  const handleStartTest = () => {
    setAnswers({});
    setQIdx(0);
    setTimeLeftSec(diagData?.time_limit_sec || 900);
    setElapsedSec(0);
    setResultObj(null);
    setShowReview(false);
    setPhase('testing');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectView = (view) => {
    if (view === 'thpt') return router.push('/thpt');
    if (view === 'toeic') return router.push('/toeic');
    router.push(`/?view=${view}`);
  };

  return (
    <>
      <Head>
        <title>Đo Trình Độ Tiếng Anh THPT 15 Phút — Chấm Điểm Thang 10 | GrammarPro.io.vn</title>
        <meta
          name="description"
          content="Làm bài kiểm tra nhanh 20 câu trong 15 phút phủ đủ 6 dạng bài thi THPT Quốc Gia chuẩn 2026. Nhận ngay điểm dự kiến thang 10.0 và lộ trình ôn thi cá nhân hóa."
        />
        <link rel="canonical" href="https://grammarpro.io.vn/thpt/diagnostic" />
      </Head>

      <AppShell2026
        activeView="thpt"
        thptSubView="diagnostic"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="Đo Trình Độ THPT 15 Phút"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container" style={{ maxWidth: phase === 'testing' ? '1220px' : '920px' }}>
            {loading ? (
              <div className="toeic-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                Đang chuẩn bị đề đo trình độ 20 câu...
              </div>
            ) : phase === 'intro' ? (
              <div>
                <div
                  className="toeic-card"
                  style={{
                    padding: '1.65rem',
                    marginBottom: '1.15rem',
                    border: '1.5px solid var(--ds-accent-border)',
                    background: 'linear-gradient(135deg, var(--ds-card) 0%, var(--ds-accent-bg) 100%)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                    <ToeicBadge variant="primary">Miễn phí · Không cần đăng nhập</ToeicBadge>
                    <ToeicBadge variant="success">20 Câu · 15 Phút · Đủ 6 Dạng Bài</ToeicBadge>
                  </div>
                  <h1 style={{ fontSize: '1.55rem', fontWeight: 900, margin: '0 0 0.5rem', color: 'var(--ds-text-heading)', lineHeight: 1.25 }}>
                    Kiểm Tra Nhanh Trình Độ Tiếng Anh THPT Quốc Gia
                  </h1>
                  <p style={{ fontSize: '0.92rem', color: 'var(--ds-text-secondary)', margin: '0 0 1.15rem', lineHeight: 1.6 }}>
                    Chỉ cần <strong>15 phút</strong> làm 20 câu chọn lọc phủ đủ 6 dạng bài mới nhất của Bộ GD&amp;ĐT (Đọc điền tờ rơi, Thông báo, Sắp xếp hội thoại/đoạn văn, Điền mệnh đề, Đọc hiểu 8 câu &amp; 10 câu). Hệ thống chấm ngay điểm dự kiến thang 10.0 và chỉ rõ 2 phần bạn đang mất điểm nhiều nhất.
                  </p>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <ToeicButton variant="primary" onClick={handleStartTest}>
                      Bắt đầu Đo Trình Độ Ngay (15 Phút) &rarr;
                    </ToeicButton>
                    <Link href="/thpt" style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ds-text-secondary)', textDecoration: 'none' }}>
                      &larr; Quay lại Trung tâm THPT
                    </Link>
                  </div>
                </div>

                {/* 3 Benefits Grid */}
                <div className="toeic-grid-3" style={{ gap: '0.85rem', marginBottom: '1.15rem' }}>
                  {[
                    {
                      icon: 'target',
                      title: 'Biết ngay điểm dự kiến',
                      desc: 'Chấm tự động thang 10.00 và xếp loại chính xác lực học hiện tại của bạn.',
                    },
                    {
                      icon: 'bolt',
                      title: 'Soi đúng 2 phần hay mất điểm',
                      desc: 'Biểu đồ 6 kỹ năng chỉ rõ bạn đang yếu Đọc điền, Sắp xếp hay Đọc hiểu.',
                    },
                    {
                      icon: 'books',
                      title: 'Lộ trình ôn 3 bước rõ ràng',
                      desc: 'Tự động gợi ý gói luyện dạng bài, đề thi thử phù hợp và tự lưu câu sai để ôn lại.',
                    },
                  ].map((b, i) => (
                    <div key={i} className="toeic-card" style={{ padding: '1.1rem' }}>
                      <div style={{ color: 'var(--ds-accent)', marginBottom: '0.45rem' }}>
                        <KitIcon name={b.icon} size={20} />
                      </div>
                      <h3 style={{ fontSize: '0.92rem', fontWeight: 800, margin: '0 0 0.25rem', color: 'var(--ds-text-heading)' }}>
                        {b.title}
                      </h3>
                      <p style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                        {b.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Previous Diagnostic Result Card if exists */}
                {latestSaved && (
                  <div className="toeic-card" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                      <div>
                        <ToeicBadge variant="warning">Kết quả lần đo gần nhất</ToeicBadge>
                        <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--ds-text-heading)', marginTop: '0.35rem' }}>
                          {Number(latestSaved.score10 || 0).toFixed(2)} / 10.00 điểm · {latestSaved.level?.label}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--ds-text-muted)' }}>
                          Đúng {latestSaved.correct}/{latestSaved.total} câu ({latestSaved.accuracyPct}%)
                        </div>
                      </div>
                      <ToeicButton
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setResultObj(latestSaved);
                          setPhase('result');
                        }}
                      >
                        Xem lại lộ trình &rarr;
                      </ToeicButton>
                    </div>
                  </div>
                )}
              </div>
            ) : phase === 'testing' && currentQ ? (
              <div>
                {/* Top Bar */}
                <div
                  className="toeic-card"
                  style={{
                    padding: '0.7rem 1rem',
                    marginBottom: '0.9rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.6rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <ToeicBadge variant="primary">Đo Trình Độ THPT</ToeicBadge>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--ds-text-heading)' }}>
                      Câu {qIdx + 1} / {questions.length}
                    </strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--ds-text-muted)' }}>
                      (Đã chọn {answeredCount}/{questions.length})
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.max(13, s - 1))}
                      style={{ padding: '3px 7px', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-text)', fontSize: '0.73rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                      style={{ padding: '3px 7px', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-text)', fontSize: '0.73rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      A+
                    </button>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        fontVariantNumeric: 'tabular-nums',
                        backgroundColor: timeLeftSec <= 180 ? 'var(--ds-danger-bg)' : 'var(--ds-accent-bg)',
                        color: timeLeftSec <= 180 ? 'var(--ds-danger)' : 'var(--ds-accent)',
                        border: `1px solid ${timeLeftSec <= 180 ? 'var(--ds-danger-border)' : 'var(--ds-accent-border)'}`,
                      }}
                    >
                      <KitIcon name="clock" size={13} />
                      <span>{formatTimer(timeLeftSec)}</span>
                    </span>
                    <ToeicButton variant="primary" size="sm" onClick={handleSubmit}>
                      Nộp bài ({answeredCount}/20)
                    </ToeicButton>
                  </div>
                </div>

                {/* Quick 20-Question Strip (Horizontal momentum scroll + 38px touch targets) */}
                <div className="thpt-hscroll-strip" style={{ marginBottom: '0.85rem' }}>
                  {questions.map((q, idx) => {
                    const isCur = idx === qIdx;
                    const hasAns = Boolean(answers[q.diag_number]);
                    return (
                      <button
                        key={q.diag_number}
                        type="button"
                        onClick={() => setQIdx(idx)}
                        style={{
                          minWidth: '38px',
                          height: '38px',
                          flexShrink: 0,
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          border: `${isCur ? '2px' : '1px'} solid ${isCur ? 'var(--ds-btn-primary)' : hasAns ? 'var(--ds-accent-border)' : 'var(--ds-border)'}`,
                          backgroundColor: hasAns ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                          color: hasAns ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                        }}
                      >
                        {q.diag_number}
                      </button>
                    );
                  })}
                </div>

                {/* Mobile 3-Tab Switcher for Diagnostic Passage Questions */}
                {currentPassage && (
                  <div className="toeic-mobile-tabs-bar" style={{ marginBottom: '0.75rem', width: '100%' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.35rem', padding: '0.25rem', backgroundColor: 'var(--ds-bg-elevated)', borderRadius: '10px', border: '1px solid var(--ds-border)' }}>
                      {[
                        { id: 'passage', label: 'Bài Đọc' },
                        { id: 'questions', label: `Câu ${currentQ.diag_number}` },
                        { id: 'split', label: 'Chia Đôi' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setMobileTab(t.id)}
                          className={`toeic-target-chip ${mobileTab === t.id ? 'active' : ''}`}
                          style={{ minHeight: '36px', fontSize: '0.76rem', fontWeight: 800 }}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Split Passage + Question */}
                <div className={currentPassage ? 'gp-toeic-split-reader-grid' : ''}>
                  {currentPassage && (
                    <div
                      className={`toeic-card toeic-passage-pane thpt-passage-card ${mobileTab === 'questions' ? 'toeic-pane-hidden-mobile' : ''} ${mobileTab === 'split' ? 'is-split-mobile' : ''}`}
                      style={{ padding: '1.2rem 1.3rem', borderTop: '3px solid var(--ds-accent)' }}
                    >
                      {currentPassage.title && (
                        <h3 style={{ margin: '0 0 0.75rem', fontSize: `${fontSize + 2}px`, fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                          {currentPassage.title}
                        </h3>
                      )}
                      <div
                        className="gp-passage-scroll-container"
                        style={{
                          fontFamily: "'Merriweather', Georgia, serif",
                          fontSize: `${fontSize}px`,
                          lineHeight: 1.82,
                          color: 'var(--ds-text)',
                          whiteSpace: 'pre-line',
                        }}
                      >
                        {currentPassage.text}
                      </div>
                    </div>
                  )}

                  <div
                    className={`toeic-card ${currentPassage && mobileTab === 'passage' ? 'toeic-pane-hidden-mobile' : ''}`}
                    style={{ padding: '1.3rem' }}
                  >
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                      <ToeicBadge variant="primary">Câu {currentQ.diag_number} / 20</ToeicBadge>
                      {currentQ.question_subtype && <ToeicBadge variant="neutral">{currentQ.question_subtype}</ToeicBadge>}
                    </div>

                    {Array.isArray(currentQ.utterances) && currentQ.utterances.length > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem',
                          padding: '0.9rem',
                          borderRadius: '10px',
                          backgroundColor: 'var(--ds-bg-elevated)',
                          border: '1px solid var(--ds-border)',
                          marginBottom: '1rem',
                          fontFamily: "'Merriweather', Georgia, serif",
                          fontSize: `${fontSize}px`,
                          lineHeight: 1.72,
                        }}
                      >
                        {currentQ.utterances.map((u, i) => (
                          <div key={i} style={{ display: 'flex', gap: '0.55rem' }}>
                            <strong style={{ fontFamily: "'Google Sans Text', sans-serif", color: 'var(--ds-accent)' }}>{u.label}.</strong>
                            <div>
                              {u.speaker && <strong style={{ fontFamily: "'Google Sans Text', sans-serif" }}>{u.speaker}: </strong>}
                              <span>{u.text}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {currentQ.stem && (
                      <p style={{ fontSize: `${Math.max(15, fontSize)}px`, fontWeight: 700, color: 'var(--ds-text-heading)', margin: '0 0 1rem', lineHeight: 1.6 }}>
                        {currentQ.stem}
                      </p>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.1rem' }}>
                      {['A', 'B', 'C', 'D'].map((letter) => {
                        const txt = currentQ.options?.[letter];
                        if (!txt) return null;
                        return (
                          <ToeicChoiceCard
                            key={letter}
                            choiceKey={letter}
                            text={txt}
                            shortcut={letter}
                            selected={answers[currentQ.diag_number] === letter}
                            onSelect={(k) => setAnswers((prev) => ({ ...prev, [currentQ.diag_number]: k }))}
                          />
                        );
                      })}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--ds-border-subtle)' }}>
                      <ToeicButton
                        variant="secondary"
                        size="sm"
                        disabled={qIdx === 0}
                        onClick={() => setQIdx((i) => Math.max(0, i - 1))}
                      >
                        &larr; Câu trước
                      </ToeicButton>
                      {qIdx < questions.length - 1 ? (
                        <ToeicButton
                          variant="primary"
                          size="sm"
                          onClick={() => setQIdx((i) => Math.min(questions.length - 1, i + 1))}
                        >
                          Câu tiếp &rarr;
                        </ToeicButton>
                      ) : (
                        <ToeicButton variant="primary" size="sm" onClick={handleSubmit}>
                          Hoàn thành &amp; Xem Điểm &rarr;
                        </ToeicButton>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* RESULT & PERSONALIZED ROADMAP DASHBOARD */
              resultObj && (
                <div>
                  <div
                    className="toeic-card"
                    style={{
                      padding: '1.5rem',
                      marginBottom: '1.15rem',
                      border: '1.5px solid var(--ds-accent-border)',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.15rem' }}>
                      <div>
                        <ToeicBadge variant="primary">Kết Quả Đo Trình Độ THPT Quốc Gia</ToeicBadge>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginTop: '0.45rem' }}>
                          <span style={{ fontSize: '2.6rem', fontWeight: 900, color: 'var(--ds-accent)', lineHeight: 1 }}>
                            {Number(resultObj.score10 || 0).toFixed(2)}
                          </span>
                          <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>/ 10.00 điểm dự kiến</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                          <StatusDot tone={resultObj.level?.tone || 'accent'} size={8} />
                          <strong style={{ fontSize: '0.92rem', color: 'var(--ds-text-heading)' }}>{resultObj.level?.label}</strong>
                          <span style={{ fontSize: '0.84rem', color: 'var(--ds-text-muted)' }}>
                            · Đúng {resultObj.correct}/{resultObj.total} câu ({resultObj.accuracyPct}%) · {formatTimer(resultObj.elapsedSec)}
                          </span>
                        </div>
                        <p style={{ margin: '0.55rem 0 0', fontSize: '0.88rem', color: 'var(--ds-text-secondary)', maxWidth: '620px', lineHeight: 1.58 }}>
                          {resultObj.level?.summary}
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <ToeicButton variant="secondary" size="sm" onClick={() => setShowReview((v) => !v)}>
                          {showReview ? 'Ẩn lời giải 20 câu' : 'Xem lời giải chi tiết'}
                        </ToeicButton>
                        <ToeicButton variant="primary" size="sm" onClick={handleStartTest}>
                          Đo lại lần nữa
                        </ToeicButton>
                      </div>
                    </div>

                    {/* 6-Axis 2026 Breakdown */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {(resultObj.radar || []).map((axis) => (
                        <div
                          key={axis.key}
                          style={{
                            padding: '0.8rem',
                            borderRadius: '10px',
                            backgroundColor: 'var(--ds-bg-elevated)',
                            border: '1px solid var(--ds-border-subtle)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 800, marginBottom: '5px', color: 'var(--ds-text-heading)' }}>
                            <span>{axis.short}</span>
                            <span style={{ color: axis.pct >= 75 ? 'var(--ds-success)' : axis.pct >= 50 ? 'var(--ds-warning)' : 'var(--ds-danger)' }}>
                              {axis.correct}/{axis.total} ({axis.pct}%)
                            </span>
                          </div>
                          <div style={{ height: '7px', borderRadius: '999px', backgroundColor: 'var(--ds-border-subtle)', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${axis.pct}%`,
                                height: '100%',
                                borderRadius: '999px',
                                backgroundColor: axis.pct >= 75 ? 'var(--ds-success)' : axis.pct >= 50 ? 'var(--ds-warning)' : 'var(--ds-danger)',
                              }}
                            />
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--ds-text-muted)', marginTop: '4px' }}>
                            {axis.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PERSONALIZED 3-STEP ROADMAP */}
                  <div className="toeic-card" style={{ padding: '1.35rem', marginBottom: '1.15rem' }}>
                    <h2 style={{ fontSize: '1.08rem', fontWeight: 900, margin: '0 0 0.85rem', color: 'var(--ds-text-heading)' }}>
                      Lộ Trình Tăng Điểm Cá Nhân Hóa Cho Bạn
                    </h2>
                    <div className="toeic-grid-3" style={{ gap: '0.85rem' }}>
                      {resultObj.weakestTwo?.[0] && (
                        <Link
                          href={`/thpt/practice/${resultObj.weakestTwo[0].drillId || 'arrangement'}`}
                          style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                          <div className="toeic-card toeic-card-interactive" style={{ padding: '1rem', height: '100%', border: '1.5px solid var(--ds-danger-border)' }}>
                            <ToeicBadge variant="warning">Bước 1 · Vá lỗ hổng lớn nhất</ToeicBadge>
                            <h3 style={{ fontSize: '0.94rem', fontWeight: 800, margin: '0.5rem 0 0.3rem', color: 'var(--ds-text-heading)' }}>
                              Luyện ngay: {resultObj.weakestTwo[0].short}
                            </h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', margin: '0 0 0.65rem', lineHeight: 1.5 }}>
                              Bạn mới đạt {resultObj.weakestTwo[0].pct}% ở dạng này. Luyện 10 câu tập trung kèm lời giải 5 bước để lấy lại điểm ngay.
                            </p>
                            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-accent)' }}>Vào luyện ngay &rarr;</span>
                          </div>
                        </Link>
                      )}

                      <Link
                        href={`/thpt/tests/${resultObj.level?.recommendedExam || 'gp-thpt-2027-01'}`}
                        style={{ textDecoration: 'none', color: 'inherit' }}
                      >
                        <div className="toeic-card toeic-card-interactive" style={{ padding: '1rem', height: '100%' }}>
                          <ToeicBadge variant="primary">Bước 2 · Thực chiến 50 phút</ToeicBadge>
                          <h3 style={{ fontSize: '0.94rem', fontWeight: 800, margin: '0.5rem 0 0.3rem', color: 'var(--ds-text-heading)' }}>
                            Thi thử Đề Độc Quyền 2027
                          </h3>
                          <p style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', margin: '0 0 0.65rem', lineHeight: 1.5 }}>
                            Đề vừa sức với lực học {Number(resultObj.score10 || 0).toFixed(1)}đ, có đầy đủ giải thích chi tiết và dịch nghĩa bài đọc sau khi nộp bài.
                          </p>
                          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-accent)' }}>Vào phòng thi &rarr;</span>
                        </div>
                      </Link>

                      <Link href="/thpt/mistakes" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div className="toeic-card toeic-card-interactive" style={{ padding: '1rem', height: '100%' }}>
                          <ToeicBadge variant="success">Bước 3 · Không sai lại lỗi cũ</ToeicBadge>
                          <h3 style={{ fontSize: '0.94rem', fontWeight: 800, margin: '0.5rem 0 0.3rem', color: 'var(--ds-text-heading)' }}>
                            Mở Sổ Tay Câu Sai ({resultObj.total - resultObj.correct} câu mới)
                          </h3>
                          <p style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', margin: '0 0 0.65rem', lineHeight: 1.5 }}>
                            Toàn bộ câu bạn vừa làm sai đã được lưu tự động vào Sổ Tay Câu Sai để bạn làm lại cho tới khi thành thạo.
                          </p>
                          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-accent)' }}>Ôn câu vừa sai &rarr;</span>
                        </div>
                      </Link>
                    </div>
                  </div>

                  {/* Full 20-Question Review List */}
                  {showReview && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                      {questions.map((q) => (
                        <div key={q.id} className="toeic-card" style={{ padding: '1.15rem' }}>
                          <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--ds-text-heading)', marginBottom: '0.45rem' }}>
                            Câu {q.diag_number}: {q.stem || '(Sắp xếp câu / Đọc điền)'}
                          </div>
                          <ThptStructuredExplanation question={q} selectedOption={answers[q.diag_number]} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      </AppShell2026>
    </>
  );
}
