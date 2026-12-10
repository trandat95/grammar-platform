import React, { useState, useEffect, useMemo } from 'react';
import { KitIcon, StatusDot } from '../ui-2026/KitIcon';
import { ToeicBadge, ToeicButton, ToeicChoiceCard } from '../toeic/ui';

let cachedTwinBundle = null;
let twinBundlePromise = null;

function loadTwinBundle() {
  if (cachedTwinBundle) return Promise.resolve(cachedTwinBundle);
  if (!twinBundlePromise) {
    twinBundlePromise = fetch('/data/thpt/thpt_twins_lite.json')
      .then((res) => {
        if (!res.ok) throw new Error('Không tải được dữ liệu câu tương tự.');
        return res.json();
      })
      .then((json) => {
        cachedTwinBundle = json;
        return json;
      })
      .catch((err) => {
        twinBundlePromise = null;
        throw err;
      });
  }
  return twinBundlePromise;
}

function pickThreeTwins(bundle, sourceQuestion) {
  if (!bundle || !sourceQuestion) return [];
  const { bySubtype = {}, byRadar = {}, pool = {} } = bundle;
  const excludeId = sourceQuestion.id;
  const st = String(sourceQuestion.question_subtype || '').trim().toUpperCase();
  const rg = sourceQuestion.radar_group || 'T1_CLOZE_GRAMMAR';

  const candidates = [];
  const addFrom = (arr) => {
    if (!Array.isArray(arr)) return;
    const offset = arr.length > 0 ? Math.abs(String(excludeId || '').length * 7) % arr.length : 0;
    for (let i = 0; i < arr.length; i++) {
      const id = arr[(offset + i) % arr.length];
      if (id !== excludeId && pool[id] && !candidates.includes(id)) {
        candidates.push(id);
      }
      if (candidates.length >= 3) break;
    }
  };

  addFrom(bySubtype[st]);
  if (candidates.length < 3) addFrom(byRadar[rg]);
  if (candidates.length < 3) addFrom(Object.keys(pool));

  return candidates.slice(0, 3).map((id) => pool[id]);
}

export default function ThptTwinDrillModal({ isOpen, onClose, sourceQuestion }) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [twins, setTwins] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplain, setShowExplain] = useState(false);

  useEffect(() => {
    if (!isOpen || !sourceQuestion) return;
    let active = true;
    setLoading(true);
    setErrorMsg('');
    setIdx(0);
    setAnswers({});
    setShowExplain(false);

    loadTwinBundle()
      .then((bundle) => {
        if (!active) return;
        setTwins(pickThreeTwins(bundle, sourceQuestion));
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Lỗi tải câu tương tự.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, sourceQuestion]);

  const currentQ = twins[idx] || null;
  const chosen = currentQ ? answers[currentQ.id] : null;
  const isRevealed = Boolean(chosen);
  const isRight = chosen && chosen === currentQ?.correct_answer;

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of twins) {
      if (answers[q.id]) {
        answered += 1;
        if (answers[q.id] === q.correct_answer) correct += 1;
      }
    }
    return { answered, correct, total: twins.length };
  }, [twins, answers]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1300,
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0.75rem',
      }}
      onClick={onClose}
    >
      <div
        className="toeic-card"
        style={{
          width: '100%',
          maxWidth: '680px',
          maxHeight: '88vh',
          overflowY: 'auto',
          padding: '1.25rem',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem', paddingBottom: '0.65rem', borderBottom: '1px solid var(--ds-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <ToeicBadge variant="primary">Luyện 3 Câu Cùng Dạng</ToeicBadge>
            {twins.length > 0 && (
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                Câu {idx + 1}/{twins.length} · Đúng {stats.correct}/{stats.answered}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              minHeight: '34px',
              padding: '4px 10px',
              borderRadius: '8px',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-bg-elevated)',
              color: 'var(--ds-text)',
              fontWeight: 800,
              fontSize: '0.78rem',
              cursor: 'pointer',
            }}
          >
            Đóng ✕
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ds-text-muted)', fontWeight: 700 }}>
            Đang tìm 3 câu cùng dạng bài cho bạn...
          </div>
        ) : errorMsg || !currentQ ? (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--ds-danger)' }}>
            {errorMsg || 'Chưa có câu tương tự cho câu hỏi này.'}
          </div>
        ) : (
          <div>
            {/* Passage Excerpt with inline answer fill on reveal */}
            {currentQ.passage_excerpt && (
              <div
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  borderLeft: '3px solid var(--ds-accent)',
                  fontFamily: "'Merriweather', Georgia, serif",
                  fontSize: '0.94rem',
                  lineHeight: 1.78,
                  color: 'var(--ds-text)',
                  marginBottom: '0.9rem',
                  whiteSpace: 'pre-line',
                }}
              >
                {(() => {
                  const raw = String(currentQ.passage_excerpt);
                  const ansText = currentQ.options?.[currentQ.correct_answer];
                  if (!isRevealed || !ansText) return raw;
                  const re = new RegExp(`(\\(${currentQ.number}\\)\\s*_{2,}|_{3,})`, 'g');
                  const chunks = raw.split(re);
                  if (chunks.length === 1) return raw;
                  let filled = false;
                  return chunks.map((ch, i) => {
                    if (i % 2 === 1 && !filled) {
                      filled = true;
                      return (
                        <span
                          key={i}
                          style={{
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
                    return <React.Fragment key={i}>{ch}</React.Fragment>;
                  });
                })()}
              </div>
            )}

            {/* Utterances (for Arrangement) */}
            {Array.isArray(currentQ.utterances) && currentQ.utterances.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', padding: '0.8rem', borderRadius: '10px', backgroundColor: 'var(--ds-bg-elevated)', marginBottom: '0.9rem', fontSize: '0.88rem', lineHeight: 1.6 }}>
                {currentQ.utterances.map((u, i) => (
                  <div key={i}>
                    <strong style={{ color: 'var(--ds-accent)' }}>{u.label}. </strong>
                    {u.speaker && <strong>{u.speaker}: </strong>}
                    <span>{u.text}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Stem */}
            {currentQ.stem && (
              <p style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--ds-text-heading)', margin: '0 0 0.85rem', lineHeight: 1.55 }}>
                {currentQ.stem}
              </p>
            )}

            {/* 4 Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.9rem' }}>
              {['A', 'B', 'C', 'D'].map((letter) => {
                const txt = currentQ.options?.[letter];
                if (!txt) return null;
                return (
                  <ToeicChoiceCard
                    key={letter}
                    choiceKey={letter}
                    text={txt}
                    shortcut={letter}
                    selected={!isRevealed && chosen === letter}
                    correct={isRevealed && letter === currentQ.correct_answer}
                    wrong={isRevealed && chosen === letter && letter !== currentQ.correct_answer}
                    disabled={isRevealed}
                    onSelect={(k) => {
                      if (!isRevealed) setAnswers((prev) => ({ ...prev, [currentQ.id]: k }));
                    }}
                  />
                );
              })}
            </div>

            {/* Compact Right/Wrong + On-Demand Explain */}
            {isRevealed && (
              <div style={{ marginBottom: '0.9rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    padding: '0.6rem 0.8rem',
                    borderRadius: '10px',
                    backgroundColor: isRight ? 'var(--ds-success-bg)' : 'var(--ds-danger-bg)',
                    border: `1.5px solid ${isRight ? 'var(--ds-success-border)' : 'var(--ds-danger-border)'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, fontSize: '0.84rem', color: isRight ? 'var(--ds-success)' : 'var(--ds-danger)' }}>
                    <StatusDot tone={isRight ? 'success' : 'danger'} size={8} />
                    <span>
                      {isRight
                        ? `Chính xác! Đáp án (${currentQ.correct_answer})`
                        : `Đáp án đúng là (${currentQ.correct_answer})`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowExplain((v) => !v)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '7px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-card)',
                      color: 'var(--ds-text)',
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {showExplain ? 'Thu gọn' : 'Xem giải thích'}
                  </button>
                </div>

                {showExplain && currentQ.structured_explanation?.rule?.explanation && (
                  <div
                    style={{
                      marginTop: '0.55rem',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '9px',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      border: '1px solid var(--ds-border)',
                      fontSize: '0.84rem',
                      lineHeight: 1.6,
                      color: 'var(--ds-text)',
                    }}
                  >
                    {currentQ.structured_explanation.rule.formula && (
                      <div style={{ fontWeight: 800, color: 'var(--ds-accent)', marginBottom: '4px' }}>
                        {currentQ.structured_explanation.rule.formula}
                      </div>
                    )}
                    <div>{currentQ.structured_explanation.rule.explanation}</div>
                  </div>
                )}
              </div>
            )}

            {/* Footer Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.7rem', borderTop: '1px solid var(--ds-border-subtle)' }}>
              <ToeicButton
                variant="secondary"
                size="sm"
                disabled={idx === 0}
                onClick={() => {
                  setIdx((i) => Math.max(0, i - 1));
                  setShowExplain(false);
                }}
              >
                &larr; Câu trước
              </ToeicButton>

              {idx < twins.length - 1 ? (
                <ToeicButton
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setIdx((i) => Math.min(twins.length - 1, i + 1));
                    setShowExplain(false);
                  }}
                >
                  Câu tiếp ({idx + 2}/{twins.length}) &rarr;
                </ToeicButton>
              ) : (
                <ToeicButton variant="primary" size="sm" onClick={onClose}>
                  Hoàn thành ({stats.correct}/{twins.length} đúng) ✓
                </ToeicButton>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
