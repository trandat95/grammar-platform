import React, { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../../components/ui-2026/AppShell2026';
import { ToeicBadge, ToeicButton, ToeicChoiceCard } from '../../../components/toeic/ui';
import ThptStructuredExplanation from '../../../components/thpt/ThptStructuredExplanation';
import useGlobalAuth from '../../../hooks/useGlobalAuth';
import usePersistentTheme from '../../../hooks/usePersistentTheme';
import { recordThptMistakes, recordThptDailyActivity } from '../../../lib/thpt/thpt-client-store';
import { recordQuestionAttemptOutcome } from '../../../lib/learning/question-mistake-tracker';
import drillsIndex from '../../../data/thpt/drills_index.json';

const SPRINT_SIZE = 10;

export default function ThptMicroDrillPage() {
  const router = useRouter();
  const { drillId } = router.query;
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();
  const userId = globalAuth.currentUser?.id || 'guest';

  const [pack, setPack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sprintOffset, setSprintOffset] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [fontSize, setFontSize] = useState(16);

  const activeMeta = drillsIndex.find((d) => d.id === drillId) || drillsIndex[0];

  useEffect(() => {
    if (!router.isReady || !drillId) return;
    let active = true;
    setLoading(true);
    setSprintOffset(0);
    setQIdx(0);
    setAnswers({});

    fetch(`/data/thpt/drills/${encodeURIComponent(String(drillId))}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('Không tìm thấy gói luyện tập này.');
        return res.json();
      })
      .then((data) => {
        if (active) setPack(data);
      })
      .catch(() => {
        if (active) setPack(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router.isReady, drillId]);

  const sprintQuestions = useMemo(() => {
    const all = pack?.questions || [];
    return all.slice(sprintOffset, sprintOffset + SPRINT_SIZE);
  }, [pack, sprintOffset]);

  const currentQ = sprintQuestions[qIdx] || null;
  const selected = currentQ ? answers[currentQ.id] : null;
  const isRevealed = Boolean(selected);
  const isRight = selected && selected === currentQ?.correct_answer;

  const sprintStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of sprintQuestions) {
      if (answers[q.id]) {
        answered += 1;
        if (answers[q.id] === q.correct_answer) correct += 1;
      }
    }
    return { answered, correct, total: sprintQuestions.length };
  }, [sprintQuestions, answers]);

  const handleSelectView = (view) => {
    if (view === 'thpt') return router.push('/thpt');
    if (view === 'toeic') return router.push('/toeic');
    router.push(`/?view=${view}`);
  };

  const handleNextSprint = () => {
    const total = pack?.questions?.length || 0;
    const nextOffset = sprintOffset + SPRINT_SIZE >= total ? 0 : sprintOffset + SPRINT_SIZE;
    setSprintOffset(nextOffset);
    setQIdx(0);
    setAnswers({});
  };

  return (
    <>
      <Head>
        <title>{activeMeta?.title_vi || 'Luyện 6 Dạng Bài Chuẩn 2026'} | Thi THPT — GrammarPro.io.vn</title>
        <meta
          name="description"
          content={`Luyện tập chuyên sâu ${activeMeta?.title_vi || 'dạng bài THPT Quốc Gia'} theo từng chặng 10 câu, chấm điểm tức thì và lời giải chi tiết 5 tầng.`}
        />
      </Head>

      <AppShell2026
        activeView="thpt"
        thptSubView="practice"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="Luyện 6 Dạng Bài Chuẩn 2026"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container" style={{ maxWidth: '980px' }}>
            {/* 6-Pack Switcher Strip */}
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {drillsIndex.map((d) => {
                const isAct = d.id === drillId;
                return (
                  <Link
                    key={d.id}
                    href={`/thpt/practice/${d.id}`}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      textDecoration: 'none',
                      border: `1.5px solid ${isAct ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                      backgroundColor: isAct ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                      color: isAct ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                    }}
                  >
                    {d.title_vi.replace(/^Luyện\s+/i, '')} ({d.total_questions})
                  </Link>
                );
              })}
            </div>

            {loading ? (
              <div className="toeic-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ds-text-muted)' }}>
                Đang tải gói luyện tập chuyên sâu...
              </div>
            ) : !pack || !currentQ ? (
              <div className="toeic-card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--ds-danger)', fontWeight: 700 }}>Không tìm thấy câu hỏi cho gói này.</p>
                <Link href="/thpt" style={{ color: 'var(--ds-accent)', fontWeight: 800 }}>
                  &larr; Quay về Trung tâm THPT
                </Link>
              </div>
            ) : (
              <div className="toeic-card" style={{ padding: '1.4rem' }}>
                {/* Header & Sprint Progress + A-/A+ Font Controls */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', paddingBottom: '0.85rem', marginBottom: '1rem', borderBottom: '1px solid var(--ds-border)' }}>
                  <div>
                    <ToeicBadge variant="primary">
                      Chặng {Math.floor(sprintOffset / SPRINT_SIZE) + 1} · Câu {qIdx + 1}/{sprintQuestions.length}
                    </ToeicBadge>
                    <h1 style={{ fontSize: '1.18rem', fontWeight: 800, margin: '0.35rem 0 0', color: 'var(--ds-text-heading)' }}>
                      {pack.title_vi}
                    </h1>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.max(13, s - 1))}
                      style={{ padding: '3px 8px', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-text)', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                      style={{ padding: '3px 8px', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-text)', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      A+
                    </button>
                    <ToeicBadge variant="success">
                      Đúng {sprintStats.correct}/{sprintStats.answered}
                    </ToeicBadge>
                    <ToeicButton variant="secondary" size="sm" onClick={handleNextSprint}>
                      Đổi 10 câu mới
                    </ToeicButton>
                  </div>
                </div>

                {/* Passage Excerpt — Editorial Merriweather Paper Frame (Auto-fills answer on reveal) */}
                {currentQ.passage_excerpt && (
                  <div
                    style={{
                      padding: '1rem 1.15rem',
                      borderRadius: '11px',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      border: '1px solid var(--ds-border)',
                      borderLeft: '3.5px solid var(--ds-accent)',
                      fontFamily: "'Merriweather', Georgia, serif",
                      fontSize: `${fontSize}px`,
                      lineHeight: 1.8,
                      color: 'var(--ds-text)',
                      marginBottom: '1rem',
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {(() => {
                      const raw = String(currentQ.passage_excerpt);
                      const ansText = currentQ.options?.[currentQ.correct_answer];
                      if (!isRevealed || !ansText) return raw;
                      const numPattern = new RegExp(`(\\(${currentQ.number}\\)\\s*_{2,}|_{3,})`, 'g');
                      const chunks = raw.split(numPattern);
                      if (chunks.length === 1) return raw;
                      let filledOnce = false;
                      return chunks.map((ch, idx) => {
                        if (idx % 2 === 1 && !filledOnce) {
                          filledOnce = true;
                          return (
                            <span
                              key={idx}
                              style={{
                                display: 'inline',
                                padding: '1px 7px',
                                margin: '0 2px',
                                borderRadius: '6px',
                                fontWeight: 800,
                                backgroundColor: 'var(--ds-success-bg)',
                                color: 'var(--ds-success)',
                                border: '1.5px solid var(--ds-success)',
                              }}
                            >
                              ({currentQ.number}) {ansText}
                            </span>
                          );
                        }
                        return <React.Fragment key={idx}>{ch}</React.Fragment>;
                      });
                    })()}
                  </div>
                )}

                {/* Arrangement Utterances */}
                {Array.isArray(currentQ.utterances) && currentQ.utterances.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      padding: '0.95rem',
                      borderRadius: '11px',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      border: '1px solid var(--ds-border)',
                      marginBottom: '1rem',
                      fontFamily: "'Merriweather', Georgia, serif",
                      fontSize: `${fontSize}px`,
                      lineHeight: 1.72,
                    }}
                  >
                    {currentQ.utterances.map((u, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          gap: '0.6rem',
                          padding: '0.5rem 0.7rem',
                          borderRadius: '8px',
                          backgroundColor: 'var(--ds-card)',
                          border: '1px solid var(--ds-border-subtle)',
                        }}
                      >
                        <strong style={{ fontFamily: "'Google Sans Text', sans-serif", color: 'var(--ds-accent)', minWidth: '22px' }}>
                          {u.label}.
                        </strong>
                        <div>
                          {u.speaker && (
                            <strong style={{ fontFamily: "'Google Sans Text', sans-serif", marginRight: '4px' }}>
                              {u.speaker}:
                            </strong>
                          )}
                          <span>{u.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Question Stem */}
                {currentQ.stem && (
                  <p style={{ fontSize: `${Math.max(15, fontSize)}px`, fontWeight: 700, color: 'var(--ds-text-heading)', margin: '0 0 0.95rem 0', lineHeight: 1.6 }}>
                    {currentQ.stem}
                  </p>
                )}

                {/* Native ToeicChoiceCard Options A–D */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
                  {['A', 'B', 'C', 'D'].map((letter) => {
                    const text = currentQ.options?.[letter];
                    if (!text) return null;
                    const isSel = selected === letter;
                    const isAns = letter === currentQ.correct_answer;

                    return (
                      <ToeicChoiceCard
                        key={letter}
                        choiceKey={letter}
                        text={text}
                        shortcut={letter}
                        selected={!isRevealed && isSel}
                        correct={isRevealed && isAns}
                        wrong={isRevealed && isSel && !isAns}
                        disabled={isRevealed}
                        onSelect={(k) => {
                          if (!isRevealed) {
                            setAnswers((prev) => ({ ...prev, [currentQ.id]: k }));
                            recordThptDailyActivity(1, userId);
                            if (k !== currentQ.correct_answer) {
                              recordThptMistakes(
                                [{ ...currentQ, sourceTitle: pack?.title_vi || 'Luyện dạng bài THPT', userChoice: k }],
                                userId
                              );
                            } else {
                              recordQuestionAttemptOutcome({
                                questionId: currentQ.id,
                                isCorrect: true,
                                selectedChoice: k,
                                userId,
                              });
                            }
                          }
                        }}
                      />
                    );
                  })}
                </div>

                {/* Scannable 5-Field Explanation */}
                {isRevealed && (
                  <div style={{ marginBottom: '1rem' }}>
                    <ThptStructuredExplanation question={currentQ} selectedOption={selected} />
                    <div style={{ marginTop: '0.5rem', fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>
                      Nguồn: {currentQ.exam_title} · Câu {currentQ.number}
                    </div>
                  </div>
                )}

                {/* Sprint Footer Controls */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--ds-border-subtle)' }}>
                  <ToeicButton
                    variant="secondary"
                    size="sm"
                    disabled={qIdx === 0}
                    onClick={() => setQIdx((i) => Math.max(0, i - 1))}
                  >
                    &larr; Câu trước
                  </ToeicButton>

                  {qIdx < sprintQuestions.length - 1 ? (
                    <ToeicButton
                      variant="primary"
                      size="sm"
                      onClick={() => setQIdx((i) => Math.min(sprintQuestions.length - 1, i + 1))}
                    >
                      Câu tiếp &rarr;
                    </ToeicButton>
                  ) : (
                    <ToeicButton variant="primary" size="sm" onClick={handleNextSprint}>
                      Làm tiếp 10 câu mới &rarr;
                    </ToeicButton>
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
