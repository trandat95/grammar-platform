import React, { useState } from 'react';
import Link from 'next/link';
import KitIcon from '../ui-2026/KitIcon';
import { playHybridSegment } from '../../lib/toeic/audio-driver';
import { isBlankAnswerMatch } from '../../lib/toeic/dictation-engine';

const EAR_CHECK_ITEMS = [
  {
    id: 'ending_ed',
    blindSpotLabel: 'Âm đuôi -ed (/d/)',
    before: 'The manager ',
    after: ' the final draft before Friday.',
    expected: 'reviewed',
    speakText: 'The manager reviewed the final draft before Friday.',
    tip: 'Đuôi -ed sau nguyên âm /juː/ đọc là /d/ rất nhẹ, dễ bị nuốt ở tốc độ chuẩn.',
    recommendHref: '/nghe-chep-chinh-ta/part-3',
    recommendLabel: 'Luyện Part 3 Hội thoại',
  },
  {
    id: 'cv_linking',
    blindSpotLabel: 'Nối âm C‿V (pick‿up)',
    before: 'Please ',
    after: ' the package at the front desk.',
    expected: 'pick up',
    speakText: 'Please pick up the package at the front desk.',
    tip: 'Âm /k/ cuối từ pick nối thẳng sang /ʌ/ đầu từ up thành "pi-kup".',
    recommendHref: '/nghe-chep-chinh-ta/part-2',
    recommendLabel: 'Luyện Part 2 Phản xạ',
  },
  {
    id: 'minimal_pair',
    blindSpotLabel: 'Nguyên âm dài /iː/ vs ngắn /ɪ/',
    before: 'We need to ',
    after: ' the office before six.',
    expected: 'leave',
    speakText: 'We need to leave the office before six.',
    tip: 'Phân biệt leave /liːv/ (rời đi) với live /lɪv/ (sống) dựa vào ngữ cảnh "office".',
    recommendHref: '/nghe-chep-chinh-ta/cho-nguoi-moi-bat-dau',
    recommendLabel: 'Luyện Bộ Nền tảng A1–A2',
  },
];

export default function ListeningEarCheckWidget({ onApplyRecommendedSpeed }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const curItem = EAR_CHECK_ITEMS[stepIdx];

  const handlePlay = () => {
    setIsPlaying(true);
    playHybridSegment({
      speakText: curItem.speakText,
      speed: 1.0,
      accent: 'en-US',
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const handleNextOrFinish = () => {
    if (stepIdx < EAR_CHECK_ITEMS.length - 1) {
      setStepIdx((i) => i + 1);
      return;
    }
    const evaluated = EAR_CHECK_ITEMS.map((item) => ({
      ...item,
      userVal: answers[item.id] || '',
      correct: isBlankAnswerMatch(answers[item.id] || '', item.expected),
    }));
    setResults(evaluated);
    try {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'dictation_seo_ear_check_done',
          metadata: { score: evaluated.filter((e) => e.correct).length },
        }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore
    }
  };

  const correctTotal = results ? results.filter((r) => r.correct).length : 0;
  const firstMiss = results ? results.find((r) => !r.correct) : null;

  return (
    <div
      style={{
        padding: '1.1rem 1.2rem',
        borderRadius: 'var(--ds-radius-lg, 14px)',
        border: '1px solid var(--ds-border)',
        backgroundColor: 'var(--ds-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.8rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <KitIcon name="target" size={18} color="var(--ds-accent)" />
          <strong style={{ fontSize: '0.96rem', color: 'var(--ds-text-heading)' }}>
            Kiểm Tra Tai Nghe 60 Giây (3 Câu Chẩn Đoán Điểm Mù)
          </strong>
        </div>
        {!results && (
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
            Câu {stepIdx + 1} / {EAR_CHECK_ITEMS.length}
          </span>
        )}
      </div>

      {!results ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handlePlay}
              style={{
                minHeight: '38px',
                padding: '0.35rem 0.9rem',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: 'var(--ds-accent)',
                color: 'var(--ds-text-on-accent)',
                fontSize: '0.8rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                cursor: 'pointer',
              }}
            >
              <KitIcon name={isPlaying ? 'pause' : 'play'} size={14} color="var(--ds-text-on-accent)" />
              <span>{isPlaying ? 'Đang đọc...' : 'Nghe câu thử'}</span>
            </button>
            <span style={{ fontSize: '0.76rem', color: 'var(--ds-text-muted)' }}>
              Mục tiêu kiểm tra: <strong>{curItem.blindSpotLabel}</strong>
            </span>
          </div>

          <div style={{ fontSize: '1rem', lineHeight: 2.1, color: 'var(--ds-text)', padding: '0.75rem 0.9rem', borderRadius: '10px', backgroundColor: 'var(--ds-bg-elevated)' }}>
            <span>{curItem.before}</span>
            <input
              type="text"
              value={answers[curItem.id] || ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [curItem.id]: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleNextOrFinish();
                }
              }}
              placeholder="gõ từ nghe được..."
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="toeic-cloze-input"
              style={{ width: '135px', margin: '0 0.25rem', fontSize: '1rem' }}
            />
            <span>{curItem.after}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={handleNextOrFinish}
              style={{
                minHeight: '38px',
                padding: '0.4rem 1rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'var(--ds-btn-primary)',
                color: 'var(--ds-text-on-accent)',
                fontSize: '0.82rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {stepIdx < EAR_CHECK_ITEMS.length - 1 ? 'Câu tiếp theo →' : 'Xem kết quả Ear DNA'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ padding: '0.8rem 1rem', borderRadius: '10px', backgroundColor: 'var(--ds-bg-elevated)', borderLeft: '4px solid var(--ds-accent)' }}>
            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--ds-text)' }}>
              Kết quả Ear DNA: {correctTotal}/{EAR_CHECK_ITEMS.length} điểm mù vượt qua
            </div>
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--ds-text-secondary)', lineHeight: 1.55 }}>
              {firstMiss
                ? `Tai bạn cần luyện thêm ở: ${firstMiss.blindSpotLabel}. ${firstMiss.tip}`
                : 'Tai nghe của bạn rất nhạy với âm đuôi và nối âm! Bạn có thể luyện ngay tốc độ chuẩn 1.0× hoặc thử thách.'}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {firstMiss && onApplyRecommendedSpeed && (
              <button
                type="button"
                onClick={() => onApplyRecommendedSpeed(0.85)}
                style={{
                  padding: '0.42rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid var(--ds-accent)',
                  backgroundColor: 'var(--ds-accent-bg)',
                  color: 'var(--ds-accent)',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Áp dụng tốc độ 0.85× vào Studio
              </button>
            )}
            <Link
              href={firstMiss ? firstMiss.recommendHref : '/nghe-chep-chinh-ta/part-3'}
              style={{
                padding: '0.42rem 0.85rem',
                borderRadius: '8px',
                backgroundColor: 'var(--ds-btn-primary)',
                color: 'var(--ds-text-on-accent)',
                fontSize: '0.8rem',
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              {firstMiss ? `Vào ${firstMiss.recommendLabel} →` : 'Luyện Part 3 Nâng cao →'}
            </Link>
            <button
              type="button"
              onClick={() => {
                setResults(null);
                setStepIdx(0);
                setAnswers({});
              }}
              style={{
                padding: '0.42rem 0.8rem',
                borderRadius: '8px',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-card)',
                color: 'var(--ds-text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Làm lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
