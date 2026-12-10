import React, { useState, useEffect, useMemo } from 'react';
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

export default function ThptFlashcardsPage() {
  const router = useRouter();
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();
  const userId = globalAuth.currentUser?.id || 'guest';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState('ALL');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progressMap, setProgressMap] = useState({});
  const [studyMode, setStudyMode] = useState('flip'); // 'flip' | 'listen'
  const [typedWord, setTypedWord] = useState('');
  const [listenChecked, setListenChecked] = useState(null); // null | 'correct' | 'wrong'

  useEffect(() => {
    setProgressMap(getThptFlashcardProgress(userId));
  }, [userId]);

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

  const cards = useMemo(() => {
    const all = data?.items || [];
    if (selectedModule === 'ALL') return all;
    return all.filter((c) => c.module_id === selectedModule);
  }, [data, selectedModule]);

  const currentCard = cards[cardIndex] || null;
  const masteredCount = useMemo(
    () => Object.values(progressMap).filter((p) => p?.mastered).length,
    [progressMap]
  );

  const handleRate = (rating) => {
    if (!currentCard) return;
    const next = reviewThptFlashcard(currentCard.code, rating, userId);
    setProgressMap({ ...next });
    setFlipped(false);
    setTypedWord('');
    setListenChecked(null);
    setCardIndex((prev) => (prev + 1 >= cards.length ? 0 : prev + 1));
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
  };

  const handleSelectView = (view) => {
    if (view === 'thpt') return router.push('/thpt');
    if (view === 'toeic') return router.push('/toeic');
    router.push(`/?view=${view}`);
  };

  return (
    <>
      <Head>
        <title>703 Từ Vựng Hay Thi THPT Quốc Gia — Nhắc Ôn Nhớ Lâu | GrammarPro.io.vn</title>
        <meta
          name="description"
          content="Học 703 từ vựng tiếng Anh hay gặp nhất trong đề thi THPT Quốc Gia chia theo 10 chủ đề SGK mới, tự động nhắc ôn đúng lúc sắp quên để nhớ chắc tới ngày thi."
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
            <div className="toeic-card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
                <div>
                  <ToeicBadge variant="primary">Nhắc Ôn Đúng Lúc Sắp Quên · Thẻ Lật Nhớ Lâu</ToeicBadge>
                  <h1 style={{ fontSize: '1.28rem', fontWeight: 900, margin: '0.35rem 0 0', color: 'var(--ds-text-heading)' }}>
                    Từ Vựng Trọng Tâm Thi THPT Quốc Gia
                  </h1>
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ display: 'inline-flex', padding: '3px', borderRadius: '999px', backgroundColor: 'var(--ds-bg-elevated)', border: '1px solid var(--ds-border)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setStudyMode('flip');
                        setFlipped(false);
                        setListenChecked(null);
                      }}
                      style={{
                        padding: '4px 11px',
                        borderRadius: '999px',
                        border: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        backgroundColor: studyMode === 'flip' ? 'var(--ds-btn-primary)' : 'transparent',
                        color: studyMode === 'flip' ? 'var(--ds-text-on-accent)' : 'var(--ds-text-secondary)',
                      }}
                    >
                      Thẻ Lật
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStudyMode('listen');
                        setFlipped(false);
                        setTypedWord('');
                        setListenChecked(null);
                      }}
                      style={{
                        padding: '4px 11px',
                        borderRadius: '999px',
                        border: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        backgroundColor: studyMode === 'listen' ? 'var(--ds-btn-primary)' : 'transparent',
                        color: studyMode === 'listen' ? 'var(--ds-text-on-accent)' : 'var(--ds-text-secondary)',
                      }}
                    >
                      Nghe – Điền Từ
                    </button>
                  </div>
                  <ToeicBadge variant="success">Đã thuộc: {masteredCount}</ToeicBadge>
                </div>
              </div>

              {/* 10 Thematic Module Chips (Horizontal touch scroll on mobile) */}
              <div className="thpt-hscroll-strip" style={{ gap: '0.4rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedModule('ALL');
                    setCardIndex(0);
                    setFlipped(false);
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
                      setFlipped(false);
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
            </div>

            {loading ? (
              <div className="toeic-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                Đang tải bộ 703 thẻ từ vựng THPT...
              </div>
            ) : !currentCard ? (
              <div className="toeic-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                Không có thẻ nào trong chủ đề này.
              </div>
            ) : (
              <div className="toeic-card" style={{ padding: '1.65rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <ToeicBadge variant="neutral">
                    Thẻ {cardIndex + 1} / {cards.length} · {currentCard.module_name_vi}
                  </ToeicBadge>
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

                {/* Front / Listen-and-Type Card */}
                <div
                  onClick={() => {
                    if (studyMode === 'flip') {
                      const nextFlip = !flipped;
                      setFlipped(nextFlip);
                      if (nextFlip) speakEnglish(currentCard.word, { accent: 'en-US', rate: 0.96 });
                    }
                  }}
                  style={{
                    cursor: studyMode === 'flip' ? 'pointer' : 'default',
                    padding: '1.65rem 1.2rem',
                    borderRadius: '14px',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    border: `1.5px solid ${listenChecked === 'correct' ? 'var(--ds-success)' : listenChecked === 'wrong' ? 'var(--ds-danger)' : 'var(--ds-border)'}`,
                    marginBottom: '1.2rem',
                    minHeight: '205px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.7rem',
                  }}
                >
                  {!flipped ? (
                    <>
                      <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ds-accent)', textTransform: 'uppercase' }}>
                        {studyMode === 'listen'
                          ? `Nghe phát âm & gõ từ cần điền (${currentCard.part_of_speech || 'từ vựng'})`
                          : `Điền từ vào ngữ cảnh (${currentCard.part_of_speech || 'từ vựng'})`}
                      </span>
                      <p style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--ds-text-heading)', lineHeight: 1.55, margin: 0, maxWidth: '640px' }}>
                        {currentCard.cloze_sentence_en || currentCard.word}
                      </p>
                      {studyMode === 'listen' ? (
                        <form onSubmit={handleCheckListen} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: '400px', marginTop: '0.35rem' }}>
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
                        </form>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--ds-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <KitIcon name="refresh" size={14} />
                          <span>Chạm vào thẻ để lật xem từ vựng &amp; nghe phát âm</span>
                        </span>
                      )}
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
                      <p style={{ fontSize: '0.86rem', color: 'var(--ds-text-secondary)', lineHeight: 1.55, margin: '0.35rem 0 0', maxWidth: '640px' }}>
                        {currentCard.example_en}
                      </p>
                    </>
                  )}
                </div>

                {/* Controls */}
                {!flipped ? (
                  <ToeicButton
                    variant="primary"
                    onClick={() => {
                      setFlipped(true);
                      speakEnglish(currentCard.word, { accent: 'en-US', rate: 0.96 });
                    }}
                  >
                    Lật thẻ xem đáp án
                  </ToeicButton>
                ) : (
                  <div className="thpt-fc-rating-grid">
                    <button
                      type="button"
                      onClick={() => handleRate(1)}
                      style={{
                        minHeight: '54px',
                        padding: '0.55rem 0.5rem',
                        borderRadius: '11px',
                        border: '1.5px solid var(--ds-danger-border)',
                        backgroundColor: 'var(--ds-danger-bg)',
                        color: 'var(--ds-danger)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '2px',
                      }}
                    >
                      <strong style={{ fontSize: '0.86rem' }}>Quên rồi</strong>
                      <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Ôn lại 15 phút</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(2)}
                      style={{
                        minHeight: '54px',
                        padding: '0.55rem 0.5rem',
                        borderRadius: '11px',
                        border: '1.5px solid var(--ds-warning-border)',
                        backgroundColor: 'var(--ds-warning-bg)',
                        color: 'var(--ds-warning)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '2px',
                      }}
                    >
                      <strong style={{ fontSize: '0.86rem' }}>Hơi khó</strong>
                      <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Nhắc sau 1 ngày</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(3)}
                      style={{
                        minHeight: '54px',
                        padding: '0.55rem 0.5rem',
                        borderRadius: '11px',
                        border: '1.5px solid var(--ds-accent-border)',
                        backgroundColor: 'var(--ds-accent-bg)',
                        color: 'var(--ds-accent)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '2px',
                      }}
                    >
                      <strong style={{ fontSize: '0.86rem' }}>Nhớ tốt</strong>
                      <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Nhắc sau 3 ngày</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(4)}
                      style={{
                        minHeight: '54px',
                        padding: '0.55rem 0.5rem',
                        borderRadius: '11px',
                        border: '1.5px solid var(--ds-success-border)',
                        backgroundColor: 'var(--ds-success-bg)',
                        color: 'var(--ds-success)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '2px',
                      }}
                    >
                      <strong style={{ fontSize: '0.86rem' }}>Rất dễ</strong>
                      <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Nhắc sau 4+ ngày</span>
                    </button>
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
