import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { KitIcon } from '../../ui-2026/KitIcon';
import { ToeicBadge } from '../ui';
import { pickPreferredVoice } from '../../../lib/toeic/dictation-engine';
import { incrementDailyGoal } from '../../../lib/toeic/daily-goal-store';

/**
 * Phase 24 (M24.2): Flashcard Audio Speed Quiz (US / UK / AU) + Custom Saved Vocab Bank
 * - Plays English word audio in chosen accent (US / UK / AU), learner picks 1 of 4 Vietnamese meanings
 * - Instant feedback + streak + accuracy + auto-advances + increments Daily Flashcard Goal
 * - Dedicated view for Custom Saved Words from Reading Double-Click & Dictation Mistake Bank
 */
export default function FlashcardAudioQuizPanel({
  mode = 'audio_quiz', // 'audio_quiz' | 'saved_words'
  deckCards = [],
  savedWords = [],
  onRemoveSavedWord = null,
}) {
  const [accent, setAccent] = useState('en-US');
  const [voices, setVoices] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedMeaning, setSelectedMeaning] = useState(null);
  const [streak, setStreak] = useState(0);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const load = () => {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) setVoices(list);
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speakWord = useCallback(
    (word) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !word) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(word));
      u.lang = accent;
      u.rate = 0.95;
      const v = pickPreferredVoice(voices, accent, 0);
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    },
    [accent, voices]
  );

  // Build normalized pool with Vietnamese meaning
  const quizPool = useMemo(() => {
    const combined = [...savedWords, ...deckCards];
    const seen = new Set();
    const out = [];
    for (const c of combined) {
      const word = String(c?.word || '').trim();
      const meaning = String(c?.meaning_vi || c?.meaning || '').trim();
      if (!word || !meaning) continue;
      const key = word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        word,
        meaning,
        ipa: c?.ipa_us || c?.phonetic || '',
        pos: c?.part_of_speech || '',
      });
    }
    return out;
  }, [savedWords, deckCards]);

  const currentItem = quizPool.length > 0 ? quizPool[qIndex % quizPool.length] : null;

  const choices = useMemo(() => {
    if (!currentItem || quizPool.length < 2) return [];
    const distractors = quizPool
      .filter((x) => x.word !== currentItem.word && x.meaning !== currentItem.meaning)
      .slice(0, 12);
    // Deterministic shuffle by qIndex so SSR/client never flickers
    const picked = [];
    for (let i = 0; i < distractors.length && picked.length < 3; i++) {
      picked.push(distractors[(qIndex * 3 + i * 5) % distractors.length]);
    }
    const unique = [currentItem, ...picked.filter((p, i, arr) => arr.findIndex((a) => a.word === p.word) === i)].slice(0, 4);
    // Rotate order deterministically
    const shift = qIndex % unique.length;
    return [...unique.slice(shift), ...unique.slice(0, shift)];
  }, [currentItem, quizPool, qIndex]);

  const handleChoose = (choice) => {
    if (selectedMeaning !== null || !currentItem) return;
    const isRight = choice.word === currentItem.word;
    setSelectedMeaning(choice.meaning);
    setStats((prev) => ({ correct: prev.correct + (isRight ? 1 : 0), total: prev.total + 1 }));
    setStreak((prev) => (isRight ? prev + 1 : 0));
    incrementDailyGoal('flashcardsReviewed', 1);

    setTimeout(() => {
      setSelectedMeaning(null);
      setQIndex((prev) => prev + 1);
    }, 950);
  };

  // MODE A: SAVED WORDS BANK
  if (mode === 'saved_words') {
    return (
      <div className="toeic-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--ds-text)' }}>
              Từ Vựng Tôi Vừa Lưu ({savedWords.length})
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: 'var(--ds-text-muted)' }}>
              Tự động gom từ khi bạn nhấp đúp tra từ trong Part 6–7 hoặc lưu từ nghe nhầm trong Dictation Studio.
            </p>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Giọng:</span>
            {[
              { code: 'en-US', label: 'US' },
              { code: 'en-GB', label: 'UK' },
              { code: 'en-AU', label: 'AU' },
            ].map((ac) => (
              <button
                key={ac.code}
                type="button"
                onClick={() => setAccent(ac.code)}
                style={{
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  border: `1px solid ${accent === ac.code ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                  backgroundColor: accent === ac.code ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                  color: accent === ac.code ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {ac.label}
              </button>
            ))}
          </div>
        </div>

        {savedWords.length === 0 ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', borderRadius: 'var(--ds-radius-md)', backgroundColor: 'var(--ds-bg-elevated)', border: '1px dashed var(--ds-border)' }}>
            <p style={{ margin: '0 0 0.4rem', fontWeight: 700, fontSize: '0.9rem', color: 'var(--ds-text)' }}>
              Chưa có từ nào được lưu từ bài đọc hoặc Dictation.
            </p>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ds-text-muted)' }}>
              Hãy nhấp đúp bất kỳ từ tiếng Anh nào khi luyện Part 6–7 hoặc bấm &ldquo;+ Lưu tất cả vào Flashcard&rdquo; trong Dictation Studio!
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.65rem' }}>
            {savedWords.map((item) => (
              <div
                key={item.word}
                style={{
                  padding: '0.8rem 0.9rem',
                  borderRadius: 'var(--ds-radius-md)',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => speakWord(item.word)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      color: 'var(--ds-accent)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                    title="Bấm để nghe phát âm"
                  >
                    🔊 {item.word}
                  </button>
                  {onRemoveSavedWord && (
                    <button
                      type="button"
                      onClick={() => onRemoveSavedWord(item.word)}
                      aria-label={`Xóa từ ${item.word}`}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--ds-text-muted)',
                        fontSize: '0.76rem',
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
                {item.ipa_us && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--ds-text-muted)', fontFamily: 'monospace' }}>
                    {item.ipa_us} {item.part_of_speech ? `(${item.part_of_speech})` : ''}
                  </div>
                )}
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ds-text)', lineHeight: 1.45 }}>
                  {item.meaning_vi || 'Đã lưu để ôn phát âm'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // MODE B: AUDIO SPEED QUIZ (Listen -> Pick Vietnamese Meaning)
  return (
    <div className="toeic-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <ToeicBadge variant="primary" icon="headphones">
            Ôn Nhanh Audio → Nghĩa
          </ToeicBadge>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
            Chuỗi đúng: <strong style={{ color: 'var(--ds-success)' }}>{streak}</strong>
            {stats.total > 0 ? ` • Chính xác: ${Math.round((stats.correct / stats.total) * 100)}% (${stats.correct}/${stats.total})` : ''}
          </span>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Giọng:</span>
          {[
            { code: 'en-US', label: 'US' },
            { code: 'en-GB', label: 'UK' },
            { code: 'en-AU', label: 'AU' },
          ].map((ac) => (
            <button
              key={ac.code}
              type="button"
              onClick={() => setAccent(ac.code)}
              style={{
                padding: '0.2rem 0.5rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 800,
                border: `1px solid ${accent === ac.code ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                backgroundColor: accent === ac.code ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                color: accent === ac.code ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                cursor: 'pointer',
              }}
            >
              {ac.label}
            </button>
          ))}
        </div>
      </div>

      {!currentItem || choices.length < 2 ? (
        <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--ds-text-muted)', fontSize: '0.88rem' }}>
          Đang nạp kho từ vựng cho chế độ Ôn Nhanh Audio...
        </div>
      ) : (
        <>
          <div
            style={{
              padding: '1.5rem 1rem',
              borderRadius: 'var(--ds-radius-lg)',
              backgroundColor: 'var(--ds-bg-elevated)',
              border: '1px solid var(--ds-border)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <button
              type="button"
              onClick={() => speakWord(currentItem.word)}
              style={{
                padding: '0.65rem 1.35rem',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: 'var(--ds-accent)',
                color: 'var(--ds-text-on-accent)',
                fontWeight: 800,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <KitIcon name="headphones" size={16} style={{ color: 'var(--ds-text-on-accent)' }} />
              <span>Nghe Phát Âm ({accent.replace('en-', '')})</span>
            </button>
            <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--ds-text)' }}>
              {currentItem.word}
            </div>
            {currentItem.ipa && (
              <div style={{ fontSize: '0.84rem', color: 'var(--ds-text-muted)', fontFamily: 'monospace' }}>
                {currentItem.ipa} {currentItem.pos ? `• ${currentItem.pos}` : ''}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.65rem' }}>
            {choices.map((ch, idx) => {
              const isSelected = selectedMeaning === ch.meaning;
              const isCorrectChoice = ch.word === currentItem.word;
              let bg = 'var(--ds-card)';
              let border = 'var(--ds-border)';
              if (selectedMeaning !== null) {
                if (isCorrectChoice) {
                  bg = 'var(--ds-success-bg)';
                  border = 'var(--ds-success)';
                } else if (isSelected) {
                  bg = 'var(--ds-danger-bg)';
                  border = 'var(--ds-danger)';
                }
              }
              return (
                <button
                  key={`${ch.word}_${idx}`}
                  type="button"
                  onClick={() => handleChoose(ch)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--ds-radius-md)',
                    border: `1.5px solid ${border}`,
                    backgroundColor: bg,
                    color: 'var(--ds-text)',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    textAlign: 'left',
                    cursor: selectedMeaning !== null ? 'default' : 'pointer',
                    lineHeight: 1.45,
                  }}
                >
                  {ch.meaning}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
