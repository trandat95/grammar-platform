import React, { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../../components/ui-2026/AppShell2026';
import { KitIcon, StatusDot } from '../../../components/ui-2026/KitIcon';
import { ToeicBadge, ToeicButton } from '../../../components/toeic/ui';
import usePersistentTheme from '../../../hooks/usePersistentTheme';
import drillsIndex from '../../../data/thpt/drills_index.json';

const SPRINT_SIZE = 10;

export default function ThptMicroDrillPage() {
  const router = useRouter();
  const { drillId } = router.query;
  const { isLight, toggleTheme } = usePersistentTheme(true);

  const [pack, setPack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sprintOffset, setSprintOffset] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});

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
        <title>{activeMeta?.title_vi || 'Luyện 6 Dạng Bài GDPT 2018'} | Thi THPT — GrammarPro.io.vn</title>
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
        currentChapterTitle="Luyện 6 Dạng Bài GDPT 2018"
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
                      border: `1px solid ${isAct ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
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
              <div className="toeic-card" style={{ padding: '1.35rem' }}>
                {/* Header & Sprint Progress */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', paddingBottom: '0.85rem', marginBottom: '1rem', borderBottom: '1px solid var(--ds-border-subtle)' }}>
                  <div>
                    <ToeicBadge variant="primary">
                      Chặng {Math.floor(sprintOffset / SPRINT_SIZE) + 1} · Câu {qIdx + 1}/{sprintQuestions.length}
                    </ToeicBadge>
                    <h1 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0.35rem 0 0', color: 'var(--ds-text-heading)' }}>
                      {pack.title_vi}
                    </h1>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ToeicBadge variant="success">
                      Đúng {sprintStats.correct}/{sprintStats.answered}
                    </ToeicBadge>
                    <ToeicButton variant="secondary" size="sm" onClick={handleNextSprint}>
                      Đổi 10 câu mới
                    </ToeicButton>
                  </div>
                </div>

                {/* Passage Excerpt / Context if present */}
                {currentQ.passage_excerpt && (
                  <div
                    style={{
                      padding: '0.9rem 1rem',
                      borderRadius: '10px',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      border: '1px solid var(--ds-border-subtle)',
                      fontSize: '0.88rem',
                      lineHeight: 1.65,
                      color: 'var(--ds-text)',
                      marginBottom: '1rem',
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {currentQ.passage_excerpt}
                  </div>
                )}

                {/* Arrangement Utterances */}
                {Array.isArray(currentQ.utterances) && currentQ.utterances.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      border: '1px solid var(--ds-border-subtle)',
                      marginBottom: '1rem',
                    }}
                  >
                    {currentQ.utterances.map((u, i) => (
                      <div key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.88rem', lineHeight: 1.55 }}>
                        <strong style={{ color: 'var(--ds-accent)', minWidth: '20px' }}>{u.label}.</strong>
                        <div>
                          {u.speaker && <strong>{u.speaker}: </strong>}
                          <span>{u.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Question Stem */}
                {currentQ.stem && (
                  <p style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--ds-text-heading)', margin: '0 0 0.9rem 0', lineHeight: 1.55 }}>
                    {currentQ.stem}
                  </p>
                )}

                {/* Options A–D */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '1rem' }}>
                  {['A', 'B', 'C', 'D'].map((letter) => {
                    const text = currentQ.options?.[letter];
                    if (!text) return null;
                    const isSel = selected === letter;
                    const isAns = letter === currentQ.correct_answer;

                    let border = 'var(--ds-border)';
                    let bg = 'var(--ds-card)';
                    if (isRevealed) {
                      if (isAns) {
                        border = 'var(--ds-success)';
                        bg = 'var(--ds-success-bg)';
                      } else if (isSel) {
                        border = 'var(--ds-danger)';
                        bg = 'var(--ds-danger-bg)';
                      }
                    }

                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => {
                          if (!isRevealed) setAnswers((prev) => ({ ...prev, [currentQ.id]: letter }));
                        }}
                        className="ds-focusable gp-keycap-btn"
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.7rem',
                          textAlign: 'left',
                          padding: '0.75rem 0.9rem',
                          borderRadius: '10px',
                          border: `1.5px solid ${border}`,
                          backgroundColor: bg,
                          color: 'var(--ds-text)',
                          cursor: isRevealed ? 'default' : 'pointer',
                        }}
                      >
                        <strong style={{ color: 'var(--ds-accent)', minWidth: '22px' }}>{letter}.</strong>
                        <span style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>{text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Instant 5-Field Explanation */}
                {isRevealed && (
                  <div
                    style={{
                      padding: '0.95rem',
                      borderRadius: '10px',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      border: `1.5px solid ${isRight ? 'var(--ds-success-border)' : 'var(--ds-accent-border)'}`,
                      marginBottom: '1rem',
                      fontSize: '0.84rem',
                      lineHeight: 1.58,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: isRight ? 'var(--ds-success)' : 'var(--ds-danger)', marginBottom: '0.5rem' }}>
                      <StatusDot tone={isRight ? 'success' : 'danger'} size={8} />
                      <span>
                        {isRight
                          ? `Chính xác! Đáp án ${currentQ.correct_answer}`
                          : `Đáp án đúng là ${currentQ.correct_answer} (bạn chọn ${selected})`}
                      </span>
                    </div>
                    {currentQ.structured_explanation ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        {currentQ.structured_explanation.signal && (
                          <div><strong>Dấu hiệu:</strong> {currentQ.structured_explanation.signal}</div>
                        )}
                        {currentQ.structured_explanation.rule && (
                          <div><strong>Quy tắc:</strong> {currentQ.structured_explanation.rule}</div>
                        )}
                        {currentQ.structured_explanation.translation && (
                          <div><strong>Dịch nghĩa:</strong> {currentQ.structured_explanation.translation}</div>
                        )}
                        {currentQ.structured_explanation.common_mistakes && (
                          <div><strong>Bẫy thường gặp:</strong> {currentQ.structured_explanation.common_mistakes}</div>
                        )}
                        {currentQ.structured_explanation.exam_tips && (
                          <div><strong>Mẹo thi:</strong> {currentQ.structured_explanation.exam_tips}</div>
                        )}
                      </div>
                    ) : (
                      <div>{currentQ.explanation_vi}</div>
                    )}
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
