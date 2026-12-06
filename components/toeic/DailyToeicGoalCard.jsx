import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { KitIcon } from '../ui-2026/KitIcon';
import { loadDailyToeicGoal, loadCustomSavedVocab } from '../../lib/toeic/daily-goal-store';

/**
 * Phase 24 (M24.1): Compact Daily TOEIC Goal Widget on TOEIC Hub (/toeic)
 * Tracks today's live Reading (20 Qs), Dictation (5 tracks), and Flashcard (10 cards) progress.
 * Zero horizontal scroll — responsive 3-col desktop / 1-col mobile grid.
 */
export default function DailyToeicGoalCard() {
  const [goal, setGoal] = useState(null);
  const [savedVocabCount, setSavedVocabCount] = useState(0);

  useEffect(() => {
    setGoal(loadDailyToeicGoal());
    setSavedVocabCount(loadCustomSavedVocab().length);
  }, []);

  if (!goal) return null;

  const items = [
    {
      key: 'reading',
      label: 'Đọc hiểu Part 5–7',
      current: goal.readingQuestions || 0,
      target: goal.targets?.readingQuestions || 20,
      unit: 'câu',
      href: '/toeic/tests',
      cta: 'Luyện Đọc',
      color: 'var(--ds-accent)',
    },
    {
      key: 'dictation',
      label: 'Nghe chép Dictation',
      current: goal.dictationTracks || 0,
      target: goal.targets?.dictationTracks || 5,
      unit: 'track',
      href: '/toeic/dictation',
      cta: 'Nghe Chép',
      color: 'var(--ds-success)',
    },
    {
      key: 'flashcards',
      label: 'Ôn Flashcard SRS',
      current: goal.flashcardsReviewed || 0,
      target: goal.targets?.flashcardsReviewed || 10,
      unit: 'thẻ',
      href: '/toeic/flashcards',
      cta: savedVocabCount > 0 ? `Ôn (${savedVocabCount} từ lưu)` : 'Ôn Thẻ',
      color: 'var(--ds-warning)',
    },
  ];

  const overallPct = Math.round(
    items.reduce((acc, it) => acc + Math.min(1, it.current / Math.max(1, it.target)), 0) / items.length * 100
  );

  return (
    <section
      aria-label="Mục tiêu học TOEIC hôm nay"
      className="toeic-card"
      style={{
        padding: '0.95rem 1.1rem',
        marginBottom: '1.15rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <KitIcon name="target" size={16} color="var(--ds-accent)" />
          <h2 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: 'var(--ds-text)' }}>
            Mục Tiêu TOEIC Hôm Nay
          </h2>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '0.14rem 0.5rem',
              borderRadius: '999px',
              backgroundColor: overallPct >= 100 ? 'var(--ds-success-bg)' : 'var(--ds-accent-bg)',
              color: overallPct >= 100 ? 'var(--ds-success)' : 'var(--ds-accent)',
            }}
          >
            {overallPct >= 100 ? '✓ Hoàn thành 100%' : `${overallPct}%`}
          </span>
        </div>
        <span style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
          Tự động cập nhật khi bạn làm bài, nghe chép &amp; ôn thẻ
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '0.7rem',
        }}
      >
        {items.map((it) => {
          const pct = Math.min(100, Math.round((it.current / Math.max(1, it.target)) * 100));
          const isDone = it.current >= it.target;
          return (
            <div
              key={it.key}
              style={{
                padding: '0.7rem 0.85rem',
                borderRadius: 'var(--ds-radius-md)',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-bg-elevated)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.42rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ds-text)' }}>
                  {it.label}
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: isDone ? 'var(--ds-success)' : it.color }}>
                  {it.current}/{it.target} {it.unit}
                </span>
              </div>

              <div style={{ height: '6px', borderRadius: '999px', backgroundColor: 'var(--ds-border-subtle)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    borderRadius: '999px',
                    backgroundColor: isDone ? 'var(--ds-success)' : it.color,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.1rem' }}>
                <Link
                  href={it.href}
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: 800,
                    color: 'var(--ds-accent)',
                    textDecoration: 'none',
                  }}
                >
                  {it.cta} &rarr;
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
