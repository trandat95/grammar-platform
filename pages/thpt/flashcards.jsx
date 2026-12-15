import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import { KitIcon } from '../../components/ui-2026/KitIcon';
import { ToeicBadge, ToeicButton } from '../../components/toeic/ui';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';
import {
  getThptFlashcardProgress,
  reviewThptFlashcard,
} from '../../lib/thpt/thpt-client-store';
import { speakEnglish } from '../../lib/thpt/speech-audio';

function getCardStatusMeta(progressEntry, nowMs) {
  if (!progressEntry || !progressEntry.lastReviewedAt) {
    return { key: 'new', label: 'Từ mới', variant: 'neutral' };
  }
  if (progressEntry.mastered) {
    return { key: 'mastered', label: 'Đã thuộc vững', variant: 'success' };
  }
  if (progressEntry.dueAt && progressEntry.dueAt <= nowMs) {
    return { key: 'due', label: 'Cần ôn ngay', variant: 'warning' };
  }
  return {
    key: 'learning',
    label: `Đang học (Lần ${Math.max(1, Number(progressEntry.reps || 1))})`,
    variant: 'primary',
  };
}

function hashString(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildQuizOptions(card, allItems = []) {
  if (!card || !Array.isArray(allItems) || allItems.length < 4) return [];
  const targetWord = String(card.word || '').trim().toLowerCase();
  const samePosSameMod = [];
  const sameMod = [];
  const others = [];

  for (const item of allItems) {
    const w = String(item.word || '').trim();
    if (!w || w.toLowerCase() === targetWord) continue;
    if (item.module_id === card.module_id && item.part_of_speech === card.part_of_speech) {
      samePosSameMod.push(item);
    } else if (item.module_id === card.module_id) {
      sameMod.push(item);
    } else if (item.part_of_speech === card.part_of_speech) {
      others.push(item);
    }
  }

  const pool = [...samePosSameMod, ...sameMod, ...others, ...allItems];
  const distractors = [];
  const seen = new Set([targetWord]);
  const seed = hashString(card.code || card.word);

  // Deterministic stride selection across pool so options don't jump on re-render
  for (let i = 0; i < pool.length && distractors.length < 3; i += 1) {
    const pick = pool[(seed + i * 7) % pool.length];
    const w = String(pick?.word || '').trim();
    if (!w || seen.has(w.toLowerCase())) continue;
    seen.add(w.toLowerCase());
    distractors.push({
      word: w,
      meaning_vi: pick.meaning_vi || '',
      isCorrect: false,
    });
  }

  const combined = [
    { word: card.word, meaning_vi: card.meaning_vi || '', isCorrect: true },
    ...distractors,
  ];
  // Deterministic shuffle of 4 options
  for (let i = combined.length - 1; i > 0; i -= 1) {
    const j = (seed + i * 13) % (i + 1);
    const tmp = combined[i];
    combined[i] = combined[j];
    combined[j] = tmp;
  }
  return combined;
}

function buildMaskedHint(word = '', level = 0) {
  const clean = String(word || '').trim();
  if (!clean) return '';
  if (level <= 0) return '';
  const chars = clean.split('');
  return chars
    .map((ch, idx) => {
      if (ch === ' ' || ch === '-') return ch;
      if (idx === 0) return ch;
      if (level >= 2 && idx === chars.length - 1) return ch;
      if (level >= 3 && idx % 3 === 0) return ch;
      return '_';
    })
    .join(' ');
}

export default function ThptFlashcardsPage() {
  const router = useRouter();
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();
  const userId = globalAuth.currentUser?.id || 'guest';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | new | due | learned | mastered
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progressMap, setProgressMap] = useState({});
  const [studyMode, setStudyMode] = useState('learn'); // 'learn' | 'quiz' | 'listen'
  const [quizSelected, setQuizSelected] = useState(null); // null | { word, isCorrect }
  const [typedWord, setTypedWord] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [listenChecked, setListenChecked] = useState(null); // null | 'correct' | 'wrong'
  const [showWordList, setShowWordList] = useState(false);

  const resumeKey = `gp_thpt_fc_resume_${userId}`;

  useEffect(() => {
    setProgressMap(getThptFlashcardProgress(userId));
    try {
      const saved = JSON.parse(localStorage.getItem(resumeKey) || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.selectedModule) setSelectedModule(saved.selectedModule);
        if (Number.isInteger(saved.cardIndex) && saved.cardIndex >= 0) {
          setCardIndex(saved.cardIndex);
        }
        if (['learn', 'quiz', 'listen'].includes(saved.studyMode)) {
          setStudyMode(saved.studyMode);
        }
      }
    } catch {}
  }, [userId, resumeKey]);

  useEffect(() => {
    try {
      localStorage.setItem(
        resumeKey,
        JSON.stringify({ selectedModule, cardIndex, studyMode })
      );
    } catch {}
  }, [resumeKey, selectedModule, cardIndex, studyMode]);

  useEffect(() => {
    let active = true;
    fetch('/data/thpt/thpt_flashcards_lite.json')
      .then((res) => res.json())
      .then((json) => {
        if (active) setData(json);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const moduleCards = useMemo(() => {
    const all = data?.items || [];
    if (selectedModule === 'ALL') return all;
    return all.filter((c) => c.module_id === selectedModule);
  }, [data, selectedModule]);

  const nowMs = Date.now();

  const stats = useMemo(() => {
    const total = moduleCards.length;
    let learned = 0;
    let mastered = 0;
    let due = 0;
    let unlearned = 0;
    for (const c of moduleCards) {
      const p = progressMap[c.code];
      if (!p || !p.lastReviewedAt) {
        unlearned += 1;
      } else {
        learned += 1;
        if (p.mastered) mastered += 1;
        if (p.dueAt && p.dueAt <= nowMs) due += 1;
      }
    }
    const pct = total > 0 ? Math.round((learned / total) * 100) : 0;
    return { total, learned, mastered, due, unlearned, pct };
  }, [moduleCards, progressMap, nowMs]);

  const cards = useMemo(() => {
    if (statusFilter === 'ALL') return moduleCards;
    return moduleCards.filter((c) => {
      const meta = getCardStatusMeta(progressMap[c.code], nowMs);
      if (statusFilter === 'learned') return meta.key !== 'new';
      return meta.key === statusFilter;
    });
  }, [moduleCards, statusFilter, progressMap, nowMs]);

  useEffect(() => {
    if (cards.length > 0 && cardIndex >= cards.length) {
      setCardIndex(0);
    }
  }, [cards.length, cardIndex]);

  const currentCard = cards[cardIndex] || null;
  const currentCardMeta = currentCard
    ? getCardStatusMeta(progressMap[currentCard.code], nowMs)
    : null;

  const quizOptions = useMemo(
    () => buildQuizOptions(currentCard, data?.items || []),
    [currentCard, data?.items]
  );

  const resetCardInteractiveState = useCallback(() => {
    setFlipped(false);
    setQuizSelected(null);
    setTypedWord('');
    setHintLevel(0);
    setListenChecked(null);
  }, []);

  const goPrevCard = useCallback(() => {
    if (cards.length === 0) return;
    resetCardInteractiveState();
    setCardIndex((prev) => (prev - 1 < 0 ? cards.length - 1 : prev - 1));
  }, [cards.length, resetCardInteractiveState]);

  const goNextCard = useCallback(() => {
    if (cards.length === 0) return;
    resetCardInteractiveState();
    setCardIndex((prev) => (prev + 1 >= cards.length ? 0 : prev + 1));
  }, [cards.length, resetCardInteractiveState]);

  const handleFlipToggle = useCallback(() => {
    if (!currentCard) return;
    setFlipped((prev) => {
      const next = !prev;
      if (next) speakEnglish(currentCard.word, { accent: 'en-US', rate: 0.96 });
      return next;
    });
  }, [currentCard]);

  // Keyboard shortcuts: Left / Right arrow to navigate, Space to flip in 'learn' mode
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextCard();
      } else if (e.key === ' ' && studyMode === 'learn') {
        e.preventDefault();
        handleFlipToggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrevCard, goNextCard, handleFlipToggle, studyMode]);

  const handleRate = (rating) => {
    if (!currentCard) return;
    const next = reviewThptFlashcard(currentCard.code, rating, userId);
    setProgressMap({ ...next });
    resetCardInteractiveState();
    setCardIndex((prev) => (prev + 1 >= cards.length ? 0 : prev + 1));
  };

  const handleSelectQuizOption = (opt) => {
    if (!currentCard || quizSelected) return;
    setQuizSelected(opt);
    speakEnglish(currentCard.word, { accent: 'en-US', rate: 0.96 });
    const next = reviewThptFlashcard(currentCard.code, opt.isCorrect ? 3 : 1, userId);
    setProgressMap({ ...next });
  };

  const handleCheckListen = (e) => {
    if (e) e.preventDefault();
    if (!currentCard || !typedWord.trim()) return;
    const normUser = typedWord.trim().toLowerCase();
    const normTarget = String(currentCard.word || '').trim().toLowerCase();
    const ok = normUser === normTarget;
    setListenChecked(ok ? 'correct' : 'wrong');
    setFlipped(true);
    speakEnglish(currentCard.word, { accent: 'en-US', rate: 0.95 });
    const next = reviewThptFlashcard(currentCard.code, ok ? 3 : 1, userId);
    setProgressMap({ ...next });
  };

  const handleSelectView = (view) => {
    if (view === 'thpt') return router.push('/thpt');
    if (view === 'toeic') return router.push('/toeic');
    router.push(`/?view=${view}`);
  };

  const maskedHint = useMemo(
    () => buildMaskedHint(currentCard?.word || '', hintLevel),
    [currentCard?.word, hintLevel]
  );

  return (
    <>
      <Head>
        <title>703 Từ Vựng Hay Thi THPT Quốc Gia — Học Từ Mới &amp; Nhắc Ôn | GrammarPro.io.vn</title>
        <meta
          name="description"
          content="Học 703 từ vựng tiếng Anh hay gặp nhất trong đề thi THPT Quốc Gia với 3 chế độ: Học từ mới, Trắc nghiệm 4 đáp án ngữ cảnh và Nghe – Gõ từ có gợi ý."
        />
      </Head>

      <AppShell2026
        activeView="thpt"
        thptSubView="flashcards"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="Từ Vựng Hay Thi THPT"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container" style={{ maxWidth: '880px' }}>
            {/* Top Deck Header, 3 Learning Modes & Progress Tracker */}
            <div className="toeic-card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.7rem', marginBottom: '0.85rem' }}>
                <div>
                  <ToeicBadge variant="primary">3 Chế Độ Học · Nhắc Ôn Đúng Lúc Sắp Quên</ToeicBadge>
                  <h1 style={{ fontSize: '1.28rem', fontWeight: 900, margin: '0.35rem 0 0', color: 'var(--ds-text-heading)' }}>
                    Từ Vựng Trọng Tâm Thi THPT Quốc Gia
                  </h1>
                </div>

                {/* 3 Pedagogical Modes Switcher */}
                <div style={{ display: 'inline-flex', padding: '3px', borderRadius: '999px', backgroundColor: 'var(--ds-bg-elevated)', border: '1px solid var(--ds-border)', flexWrap: 'wrap', gap: '2px' }}>
                  {[
                    { id: 'learn', label: '1. Học từ mới' },
                    { id: 'quiz', label: '2. Trắc nghiệm A/B/C/D' },
                    { id: 'listen', label: '3. Nghe – Gõ từ' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setStudyMode(mode.id);
                        resetCardInteractiveState();
                      }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '999px',
                        border: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        backgroundColor: studyMode === mode.id ? 'var(--ds-btn-primary)' : 'transparent',
                        color: studyMode === mode.id ? 'var(--ds-text-on-accent)' : 'var(--ds-text-secondary)',
                      }}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Real Progress Bar + 4 Metrics */}
              <div style={{ padding: '0.8rem 0.95rem', borderRadius: '12px', backgroundColor: 'var(--ds-bg-elevated)', border: '1px solid var(--ds-border)', marginBottom: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                  <span>
                    Tiến độ học {selectedModule === 'ALL' ? 'toàn bộ kho' : 'chủ đề đang chọn'}: {stats.learned} / {stats.total} từ ({stats.pct}%)
                  </span>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    <ToeicBadge variant="primary">Đã học: {stats.learned}</ToeicBadge>
                    <ToeicBadge variant="warning">Cần ôn: {stats.due}</ToeicBadge>
                    <ToeicBadge variant="success">Thuộc vững: {stats.mastered}</ToeicBadge>
                  </div>
                </div>
                <div style={{ height: '8px', borderRadius: '999px', backgroundColor: 'var(--ds-border)', marginTop: '0.5rem', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${stats.pct}%`,
                      height: '100%',
                      backgroundColor: 'var(--ds-accent)',
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>
              </div>

              {/* 10 Thematic Module Chips */}
              <div className="thpt-hscroll-strip" style={{ gap: '0.4rem', marginBottom: '0.6rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedModule('ALL');
                    setCardIndex(0);
                    resetCardInteractiveState();
                  }}
                  style={{
                    minHeight: '34px',
                    whiteSpace: 'nowrap',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    border: `1px solid ${selectedModule === 'ALL' ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                    backgroundColor: selectedModule === 'ALL' ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                    color: selectedModule === 'ALL' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                  }}
                >
                  Tất cả ({data?.total_words || 703})
                </button>
                {(data?.modules || []).map((m) => (
                  <button
                    key={m.module_id}
                    type="button"
                    onClick={() => {
                      setSelectedModule(m.module_id);
                      setCardIndex(0);
                      resetCardInteractiveState();
                    }}
                    style={{
                      minHeight: '34px',
                      whiteSpace: 'nowrap',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: `1px solid ${selectedModule === m.module_id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                      backgroundColor: selectedModule === m.module_id ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                      color: selectedModule === m.module_id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                    }}
                  >
                    {m.name_vi} ({m.word_count})
                  </button>
                ))}
              </div>

              {/* Progress Status Filter Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {[
                    { id: 'ALL', label: `Tất cả (${stats.total})` },
                    { id: 'new', label: `Chưa học (${stats.unlearned})` },
                    { id: 'due', label: `Cần ôn ngay (${stats.due})` },
                    { id: 'learned', label: `Đã học (${stats.learned})` },
                    { id: 'mastered', label: `Thuộc vững (${stats.mastered})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setStatusFilter(f.id);
                        setCardIndex(0);
                        resetCardInteractiveState();
                      }}
                      style={{
                        minHeight: '30px',
                        padding: '3px 10px',
                        borderRadius: '8px',
                        fontSize: '0.73rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: `1px solid ${statusFilter === f.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                        backgroundColor: statusFilter === f.id ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                        color: statusFilter === f.id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowWordList((v) => !v)}
                  style={{
                    minHeight: '30px',
                    padding: '3px 10px',
                    borderRadius: '8px',
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text-heading)',
                  }}
                >
                  {showWordList ? 'Ẩn danh sách từ' : `Xem danh sách từ (${cards.length})`}
                </button>
              </div>
            </div>

            {loading ? (
              <div className="toeic-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                Đang tải bộ 703 thẻ từ vựng THPT...
              </div>
            ) : !currentCard ? (
              <div className="toeic-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                Không có từ nào trong bộ lọc này. Hãy chọn <strong>Tất cả</strong> để tiếp tục học!
              </div>
            ) : (
              <div className="toeic-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <ToeicBadge variant="neutral">
                      Thẻ {cardIndex + 1} / {cards.length} · {currentCard.module_name_vi}
                    </ToeicBadge>
                    {currentCardMeta && (
                      <ToeicBadge variant={currentCardMeta.variant}>{currentCardMeta.label}</ToeicBadge>
                    )}
                    {Number(currentCard.corpus_freq || 0) > 0 && (
                      <ToeicBadge variant="primary">Gặp trong {currentCard.corpus_freq} đề thi thật</ToeicBadge>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {currentCard.cefr_level && <ToeicBadge variant="primary">Mức {currentCard.cefr_level}</ToeicBadge>}
                    {currentCard.thpt_score_band && <ToeicBadge variant="warning">Mục tiêu {currentCard.thpt_score_band}đ</ToeicBadge>}
                  </div>
                </div>

                {/* Audio Pronunciation Toolbar (US / UK / 0.75x) */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentCard.word, { accent: 'en-US', rate: 0.98 })}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      minHeight: '36px',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      border: '1px solid var(--ds-accent-border)',
                      backgroundColor: 'var(--ds-accent-bg)',
                      color: 'var(--ds-accent)',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    <KitIcon name="tool-audio" size={14} />
                    <span>Nghe Mỹ (US)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentCard.word, { accent: 'en-GB', rate: 0.98 })}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      minHeight: '36px',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      color: 'var(--ds-text)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <KitIcon name="tool-audio" size={14} />
                    <span>Nghe Anh (UK)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentCard.word, { accent: 'en-US', rate: 0.72 })}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      minHeight: '36px',
                      padding: '4px 11px',
                      borderRadius: '999px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      color: 'var(--ds-text-secondary)',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <span>Đọc chậm 0.75x</span>
                  </button>
                </div>

                {/* =========================================================
                    MODE 1: HỌC TỪ MỚI (Word + IPA + Example -> Flip for Meaning)
                   ========================================================= */}
                {studyMode === 'learn' && (
                  <>
                    <div
                      onClick={handleFlipToggle}
                      style={{
                        cursor: 'pointer',
                        padding: '1.65rem 1.2rem',
                        borderRadius: '14px',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        border: `1.5px solid ${flipped ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                        marginBottom: '1.1rem',
                        minHeight: '215px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.65rem',
                      }}
                    >
                      {!flipped ? (
                        <>
                          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ds-accent)', textTransform: 'uppercase' }}>
                            Học từ mới · Nhìn từ &amp; đoán nghĩa tiếng Việt
                          </span>
                          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--ds-accent)', lineHeight: 1.2 }}>
                            {currentCard.word}
                          </div>
                          <div style={{ fontSize: '0.9rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                            ({currentCard.part_of_speech || 'từ vựng'}) {currentCard.ipa_us}
                          </div>
                          {currentCard.example_en && (
                            <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--ds-text-heading)', lineHeight: 1.55, margin: '0.2rem 0 0', maxWidth: '640px' }}>
                              &ldquo;{currentCard.example_en}&rdquo;
                            </p>
                          )}
                          <span style={{ fontSize: '0.76rem', color: 'var(--ds-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '0.2rem' }}>
                            <KitIcon name="refresh" size={14} />
                            <span>Chạm vào thẻ (hoặc phím Space) để lật xem nghĩa tiếng Việt</span>
                          </span>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--ds-accent)' }}>
                            {currentCard.word}
                          </div>
                          <div style={{ fontSize: '0.88rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                            ({currentCard.part_of_speech}) {currentCard.ipa_us}
                          </div>
                          <div style={{ fontSize: '1.18rem', fontWeight: 900, color: 'var(--ds-success)' }}>
                            {currentCard.meaning_vi}
                          </div>
                          {currentCard.example_en && (
                            <p style={{ fontSize: '0.88rem', color: 'var(--ds-text-heading)', lineHeight: 1.55, margin: '0.3rem 0 0', maxWidth: '640px' }}>
                              {currentCard.example_en}
                            </p>
                          )}
                          {currentCard.example_vi && (
                            <p style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5, margin: 0, maxWidth: '640px', fontStyle: 'italic' }}>
                              {currentCard.example_vi}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    {!flipped ? (
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <ToeicButton variant="secondary" onClick={goPrevCard}>
                          ← Thẻ trước
                        </ToeicButton>
                        <ToeicButton variant="primary" onClick={handleFlipToggle}>
                          Lật xem nghĩa tiếng Việt
                        </ToeicButton>
                        <ToeicButton variant="secondary" onClick={goNextCard}>
                          Thẻ tiếp →
                        </ToeicButton>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div className="thpt-fc-rating-grid">
                          <button
                            type="button"
                            onClick={() => handleRate(1)}
                            style={{ minHeight: '54px', padding: '0.55rem 0.5rem', borderRadius: '11px', border: '1.5px solid var(--ds-danger-border)', backgroundColor: 'var(--ds-danger-bg)', color: 'var(--ds-danger)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
                          >
                            <strong style={{ fontSize: '0.86rem' }}>Quên rồi</strong>
                            <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Ôn lại 15 phút</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRate(2)}
                            style={{ minHeight: '54px', padding: '0.55rem 0.5rem', borderRadius: '11px', border: '1.5px solid var(--ds-warning-border)', backgroundColor: 'var(--ds-warning-bg)', color: 'var(--ds-warning)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
                          >
                            <strong style={{ fontSize: '0.86rem' }}>Hơi khó</strong>
                            <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Nhắc sau 1 ngày</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRate(3)}
                            style={{ minHeight: '54px', padding: '0.55rem 0.5rem', borderRadius: '11px', border: '1.5px solid var(--ds-accent-border)', backgroundColor: 'var(--ds-accent-bg)', color: 'var(--ds-accent)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
                          >
                            <strong style={{ fontSize: '0.86rem' }}>Nhớ tốt</strong>
                            <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Nhắc sau 3 ngày</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRate(4)}
                            style={{ minHeight: '54px', padding: '0.55rem 0.5rem', borderRadius: '11px', border: '1.5px solid var(--ds-success-border)', backgroundColor: 'var(--ds-success-bg)', color: 'var(--ds-success)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
                          >
                            <strong style={{ fontSize: '0.86rem' }}>Rất dễ</strong>
                            <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Nhắc sau 4+ ngày</span>
                          </button>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                          <ToeicButton variant="secondary" size="sm" onClick={goPrevCard}>
                            ← Thẻ trước
                          </ToeicButton>
                          <ToeicButton variant="secondary" size="sm" onClick={handleFlipToggle}>
                            Úp lại
                          </ToeicButton>
                          <ToeicButton variant="secondary" size="sm" onClick={goNextCard}>
                            Bỏ qua / Thẻ tiếp →
                          </ToeicButton>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* =========================================================
                    MODE 2: TRẮC NGHIỆM 4 ĐÁP ÁN A / B / C / D (WITH MEANING HINT!)
                   ========================================================= */}
                {studyMode === 'quiz' && (
                  <>
                    <div
                      style={{
                        padding: '1.5rem 1.2rem',
                        borderRadius: '14px',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        border: `1.5px solid ${quizSelected ? (quizSelected.isCorrect ? 'var(--ds-success)' : 'var(--ds-danger)') : 'var(--ds-border)'}`,
                        marginBottom: '1.1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.8rem',
                      }}
                    >
                      <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ds-accent)', textTransform: 'uppercase' }}>
                        Chọn từ đúng điền vào chỗ trống ({currentCard.part_of_speech || 'từ vựng'})
                      </span>
                      <p style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--ds-text-heading)', lineHeight: 1.55, margin: 0, maxWidth: '640px' }}>
                        {currentCard.cloze_sentence_en || currentCard.word}
                      </p>
                      <div style={{ padding: '0.4rem 0.9rem', borderRadius: '999px', backgroundColor: 'var(--ds-card)', border: '1px solid var(--ds-border)', fontSize: '0.84rem', fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
                        Gợi ý nghĩa tiếng Việt: <strong style={{ color: 'var(--ds-accent)' }}>{currentCard.meaning_vi}</strong>
                      </div>

                      {/* 4 Options Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.6rem', width: '100%', maxWidth: '640px', marginTop: '0.25rem' }}>
                        {quizOptions.map((opt, idx) => {
                          const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
                          const isChosen = quizSelected?.word === opt.word;
                          const showRight = Boolean(quizSelected) && opt.isCorrect;
                          const showWrong = isChosen && !opt.isCorrect;
                          return (
                            <button
                              key={opt.word}
                              type="button"
                              disabled={Boolean(quizSelected)}
                              onClick={() => handleSelectQuizOption(opt)}
                              style={{
                                textAlign: 'left',
                                padding: '0.75rem 0.95rem',
                                borderRadius: '11px',
                                cursor: quizSelected ? 'default' : 'pointer',
                                border: `1.5px solid ${
                                  showRight
                                    ? 'var(--ds-success)'
                                    : showWrong
                                    ? 'var(--ds-danger)'
                                    : 'var(--ds-border)'
                                }`,
                                backgroundColor: showRight
                                  ? 'var(--ds-success-bg)'
                                  : showWrong
                                  ? 'var(--ds-danger-bg)'
                                  : 'var(--ds-card)',
                                color: 'var(--ds-text-heading)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                              }}
                            >
                              <span style={{ fontSize: '0.92rem', fontWeight: 800 }}>
                                {letter}. {opt.word}
                              </span>
                              {quizSelected && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--ds-text-secondary)' }}>
                                  {opt.meaning_vi}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSelected && (
                        <div style={{ marginTop: '0.35rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'center' }}>
                          <ToeicBadge variant={quizSelected.isCorrect ? 'success' : 'warning'}>
                            {quizSelected.isCorrect
                              ? 'Chính xác! Đã cộng vào tiến độ Đã học.'
                              : `Chưa đúng — Đáp án đúng là "${currentCard.word}" (${currentCard.ipa_us})`}
                          </ToeicBadge>
                          {currentCard.example_vi && (
                            <span style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', fontStyle: 'italic' }}>
                              {currentCard.example_vi}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <ToeicButton variant="secondary" onClick={goPrevCard}>
                        ← Câu trước
                      </ToeicButton>
                      <ToeicButton variant={quizSelected ? 'primary' : 'secondary'} onClick={goNextCard}>
                        {quizSelected ? 'Câu tiếp theo →' : 'Bỏ qua →'}
                      </ToeicButton>
                    </div>
                  </>
                )}

                {/* =========================================================
                    MODE 3: NGHE – GÕ TỪ (WITH VIETNAMESE MEANING + LETTER HINTS!)
                   ========================================================= */}
                {studyMode === 'listen' && (
                  <>
                    <div
                      style={{
                        padding: '1.55rem 1.2rem',
                        borderRadius: '14px',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        border: `1.5px solid ${listenChecked === 'correct' ? 'var(--ds-success)' : listenChecked === 'wrong' ? 'var(--ds-danger)' : 'var(--ds-border)'}`,
                        marginBottom: '1.1rem',
                        minHeight: '215px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.65rem',
                      }}
                    >
                      {!flipped ? (
                        <>
                          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ds-accent)', textTransform: 'uppercase' }}>
                            Nghe phát âm &amp; gõ từ ({currentCard.part_of_speech || 'từ vựng'})
                          </span>
                          <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--ds-text-heading)', lineHeight: 1.55, margin: 0, maxWidth: '640px' }}>
                            {currentCard.cloze_sentence_en || currentCard.word}
                          </p>
                          <div style={{ padding: '0.38rem 0.85rem', borderRadius: '999px', backgroundColor: 'var(--ds-card)', border: '1px solid var(--ds-border)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
                            Nghĩa: <strong style={{ color: 'var(--ds-accent)' }}>{currentCard.meaning_vi}</strong>
                            {maskedHint ? (
                              <>
                                {' '}· Gợi ý: <code style={{ fontWeight: 900, letterSpacing: '0.06em' }}>{maskedHint}</code> ({currentCard.word.length} chữ cái)
                              </>
                            ) : null}
                          </div>

                          <form onSubmit={handleCheckListen} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: '460px', marginTop: '0.25rem' }}>
                            <input
                              type="text"
                              value={typedWord}
                              onChange={(e) => setTypedWord(e.target.value)}
                              placeholder="Gõ từ tiếng Anh..."
                              autoComplete="off"
                              style={{
                                flex: '1 1 200px',
                                height: '42px',
                                padding: '0 12px',
                                borderRadius: '10px',
                                border: '1.5px solid var(--ds-border)',
                                backgroundColor: 'var(--ds-card)',
                                color: 'var(--ds-text)',
                                fontSize: '0.94rem',
                                fontWeight: 700,
                                textAlign: 'center',
                              }}
                            />
                            <ToeicButton variant="primary" size="sm" type="submit">
                              Kiểm tra
                            </ToeicButton>
                            <ToeicButton
                              variant="secondary"
                              size="sm"
                              type="button"
                              onClick={() => setHintLevel((l) => Math.min(3, l + 1))}
                            >
                              Gợi ý chữ cái
                            </ToeicButton>
                          </form>
                        </>
                      ) : (
                        <>
                          {listenChecked && (
                            <ToeicBadge variant={listenChecked === 'correct' ? 'success' : 'warning'}>
                              {listenChecked === 'correct' ? 'Chính xác tuyệt đối!' : `Bạn gõ "${typedWord}" · Đáp án đúng:`}
                            </ToeicBadge>
                          )}
                          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--ds-accent)' }}>
                            {currentCard.word}
                          </div>
                          <div style={{ fontSize: '0.88rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                            ({currentCard.part_of_speech}) {currentCard.ipa_us}
                          </div>
                          <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--ds-success)' }}>
                            {currentCard.meaning_vi}
                          </div>
                          <p style={{ fontSize: '0.86rem', color: 'var(--ds-text-secondary)', lineHeight: 1.55, margin: '0.25rem 0 0', maxWidth: '640px' }}>
                            {currentCard.example_en}
                          </p>
                          {currentCard.example_vi && (
                            <p style={{ fontSize: '0.8rem', color: 'var(--ds-text-muted)', margin: 0, maxWidth: '640px', fontStyle: 'italic' }}>
                              {currentCard.example_vi}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <ToeicButton variant="secondary" onClick={goPrevCard}>
                        ← Thẻ trước
                      </ToeicButton>
                      {!flipped && (
                        <ToeicButton variant="secondary" onClick={handleFlipToggle}>
                          Xem đáp án
                        </ToeicButton>
                      )}
                      <ToeicButton variant={flipped ? 'primary' : 'secondary'} onClick={goNextCard}>
                        {flipped ? 'Từ tiếp theo →' : 'Bỏ qua →'}
                      </ToeicButton>
                    </div>
                  </>
                )}

                <div style={{ marginTop: '0.85rem', fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>
                  Mẹo: Dùng phím mũi tên <strong>←</strong> / <strong>→</strong> để chuyển thẻ nhanh, hoặc đổi giữa 3 chế độ học ở góc trên.
                </div>
              </div>
            )}

            {/* Toggleable Word List Drawer */}
            {showWordList && cards.length > 0 && (
              <div className="toeic-card" style={{ padding: '1.2rem', marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                    Danh sách Từ vựng &amp; Trạng thái ({cards.length} từ)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowWordList(false)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      color: 'var(--ds-text-secondary)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Đóng
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '0.5rem', maxHeight: '360px', overflowY: 'auto' }}>
                  {cards.slice(0, 150).map((c, idx) => {
                    const meta = getCardStatusMeta(progressMap[c.code], nowMs);
                    const isActive = idx === cardIndex;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCardIndex(idx);
                          resetCardInteractiveState();
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '0.55rem 0.7rem',
                          borderRadius: '10px',
                          border: `1.5px solid ${isActive ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                          backgroundColor: isActive ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.35rem' }}>
                          <strong style={{ fontSize: '0.86rem', color: 'var(--ds-text-heading)' }}>{c.word}</strong>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              color:
                                meta.variant === 'success'
                                  ? 'var(--ds-success)'
                                  : meta.variant === 'warning'
                                  ? 'var(--ds-warning)'
                                  : meta.variant === 'primary'
                                  ? 'var(--ds-accent)'
                                  : 'var(--ds-text-muted)',
                            }}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.74rem', color: 'var(--ds-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.meaning_vi}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {cards.length > 150 && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>
                    Đang hiển thị 150/{cards.length} từ đầu tiên. Chọn từng chủ đề ở trên để xem trọn từng nhóm!
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </AppShell2026>
    </>
  );
}
