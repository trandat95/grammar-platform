import React from 'react';
import { KitIcon } from '../ui-2026/KitIcon';

/**
 * Crisp Pedagogical Repeat-Mistake & Redemption Badge
 * - Zero OS Emojis (strictly `<KitIcon />` vector icons)
 * - Semantic `--ds-*` design tokens across Light & Dark themes
 * - Displays:
 *   1. Wrong 1st time (optional when `showFirstWrong` is true): "Sai lần 1"
 *   2. Wrong 2nd time: "Sai lần thứ 2" (+ trap alert if same distractor selected again)
 *   3. Wrong 3rd/4th+ time: "Cảnh báo bẫy quen: Sai lần thứ N" (+ same distractor alert)
 *   4. Correct after prior mistakes (`redeemedFromWrongCount >= 1`):
 *      "Đã phá bẫy câu từng sai N lần!"
 */
export default function QuestionMistakeStreakBadge({
  outcome,
  isCorrect = false,
  showFirstWrong = true,
  compact = false,
  style = {},
}) {
  if (!outcome) return null;

  const wrongCount = Number(outcome.wrongCount || 0);
  const redeemedFrom = Number(outcome.redeemedFromWrongCount || 0);
  const repeatedSameTrap = Boolean(outcome.repeatedSameTrap);
  const sameTrapStreak = Number(outcome.sameTrapStreak || 0);
  const trapChoice = outcome.lastSelectedChoice || outcome.lastWrongChoice || '';
  const shortChoice =
    trapChoice && String(trapChoice).length <= 18 ? String(trapChoice) : '';

  // Case 1: Answered RIGHT on a question previously missed!
  if (isCorrect) {
    if (redeemedFrom <= 0) return null;
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.32rem',
          padding: compact ? '0.16rem 0.5rem' : '0.22rem 0.62rem',
          borderRadius: '999px',
          backgroundColor: 'var(--ds-card)',
          border: '1.5px solid var(--ds-success)',
          color: 'var(--ds-success)',
          fontSize: compact ? '0.71rem' : '0.75rem',
          fontWeight: 800,
          lineHeight: 1.35,
          ...style,
        }}
      >
        <KitIcon name="celebrate" size={13} />
        <span>
          {redeemedFrom >= 2
            ? `Phá bẫy thành công! Đã đúng câu từng sai ${redeemedFrom} lần`
            : 'Đã khắc phục câu từng làm sai'}
        </span>
      </span>
    );
  }

  // Case 2: Answered WRONG
  if (wrongCount <= 0) return null;
  if (wrongCount === 1 && !showFirstWrong) return null;

  // 1st time wrong: calm, informative counter pill
  if (wrongCount === 1) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.28rem',
          padding: compact ? '0.14rem 0.46rem' : '0.18rem 0.55rem',
          borderRadius: '999px',
          backgroundColor: 'var(--ds-card)',
          border: '1px solid var(--ds-danger-border)',
          color: 'var(--ds-danger)',
          fontSize: compact ? '0.7rem' : '0.73rem',
          fontWeight: 700,
          lineHeight: 1.35,
          ...style,
        }}
      >
        <KitIcon name="pin" size={11} />
        <span>Sai lần 1</span>
      </span>
    );
  }

  // 2nd time wrong: amber repeat-mistake alert
  if (wrongCount === 2) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.32rem',
          padding: compact ? '0.16rem 0.52rem' : '0.22rem 0.65rem',
          borderRadius: '999px',
          backgroundColor: 'var(--ds-warning-bg)',
          border: '1.5px solid var(--ds-warning)',
          color: 'var(--ds-warning)',
          fontSize: compact ? '0.71rem' : '0.75rem',
          fontWeight: 800,
          lineHeight: 1.35,
          ...style,
        }}
      >
        <KitIcon name="refresh" size={12} />
        <span>
          Sai câu này lần thứ 2
          {repeatedSameTrap && shortChoice && !compact
            ? ` • Lại chọn nhầm (${shortChoice}) như lần trước`
            : ''}
        </span>
      </span>
    );
  }

  // 3rd, 4th, 5th+ time wrong: high-priority repeat-trap alert!
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.34rem',
        padding: compact ? '0.18rem 0.55rem' : '0.24rem 0.68rem',
        borderRadius: '999px',
        backgroundColor: 'var(--ds-card)',
        border: '1.5px solid var(--ds-danger)',
        color: 'var(--ds-danger)',
        fontSize: compact ? '0.72rem' : '0.76rem',
        fontWeight: 900,
        lineHeight: 1.35,
        ...style,
      }}
    >
      <KitIcon name="flame" size={13} />
      <span>
        Cảnh báo hay nhầm: Sai lần thứ {wrongCount}
        {repeatedSameTrap && shortChoice && !compact
          ? ` • Lại chọn (${shortChoice}) ${sameTrapStreak >= 3 ? `${sameTrapStreak} lần liên tiếp` : 'giống lần trước'}!`
          : ''}
      </span>
    </span>
  );
}
