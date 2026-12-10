import React from 'react';
import Link from 'next/link';
import { StatusDot } from '../ui-2026/KitIcon';

function safeText(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return '';
}

/**
 * Crash-proof 5-Field Pedagogical Explanation renderer for Thi THPT Quốc Gia.
 * Supports both Structured Explanation Schema v1.0 (nested objects/arrays)
 * and plain string fallbacks cleanly.
 */
export default function ThptStructuredExplanation({ question, selectedOption }) {
  if (!question) return null;

  const isCorrect = Boolean(selectedOption && selectedOption === question.correct_answer);
  const exp = question.structured_explanation || null;
  const ai = question.ai_analysis || null;

  // 1. Signal
  const signalObj = exp && typeof exp.signal === 'object' && exp.signal !== null ? exp.signal : null;
  const signalStr = typeof exp?.signal === 'string' ? exp.signal : '';
  const signalPattern = safeText(signalObj?.identified_pattern);
  const signalClues = Array.isArray(signalObj?.grammar_clues)
    ? signalObj.grammar_clues.map(safeText).filter(Boolean)
    : [];
  const signalKeywords = Array.isArray(signalObj?.keywords)
    ? signalObj.keywords.map(safeText).filter(Boolean)
    : [];
  const hasSignal = Boolean(signalStr || signalPattern || signalClues.length > 0 || signalKeywords.length > 0);

  // 2. Rule
  const ruleObj = exp && typeof exp.rule === 'object' && exp.rule !== null ? exp.rule : null;
  const ruleStr = typeof exp?.rule === 'string' ? exp.rule : '';
  const ruleTopic = safeText(ruleObj?.topic);
  const ruleFormula = safeText(ruleObj?.formula);
  const ruleExplanation = safeText(ruleObj?.explanation);
  const hasRule = Boolean(ruleStr || ruleTopic || ruleFormula || ruleExplanation);

  // 3. Translation
  const transObj = exp && typeof exp.translation === 'object' && exp.translation !== null ? exp.translation : null;
  const transStr = typeof exp?.translation === 'string' ? exp.translation : '';
  const transVi = safeText(transObj?.vietnamese) || transStr;
  const hasTranslation = Boolean(transVi);

  // 4. Common Mistakes
  const mistakesArr = Array.isArray(exp?.common_mistakes)
    ? exp.common_mistakes
    : typeof exp?.common_mistakes === 'string' && exp.common_mistakes.trim()
    ? [{ reason: exp.common_mistakes }]
    : [];
  const topTrap = ai?.top_trap_distractor && typeof ai.top_trap_distractor === 'object'
    ? ai.top_trap_distractor
    : null;
  const hasMistakes = mistakesArr.length > 0 || Boolean(topTrap?.text);

  // 5. Exam Tips
  const tipsArr = Array.isArray(exp?.exam_tips)
    ? exp.exam_tips
    : typeof exp?.exam_tips === 'string' && exp.exam_tips.trim()
    ? [{ strategy: exp.exam_tips }]
    : [];
  const hasTips = tipsArr.length > 0;

  // Word Family (supports both string[] and object[])
  const rawWf = Array.isArray(ai?.word_family_matrix) && ai.word_family_matrix.length > 0
    ? ai.word_family_matrix
    : Array.isArray(ai?.word_family)
    ? ai.word_family
    : [];
  const wordFamilyLabels = rawWf
    .map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object') {
        const w = safeText(item.word || item.term);
        const pos = safeText(item.pos || item.part_of_speech);
        const vi = safeText(item.meaning_vi || item.meaning);
        return [w, pos ? `(${pos})` : '', vi ? `— ${vi}` : ''].filter(Boolean).join(' ');
      }
      return '';
    })
    .filter(Boolean);

  const hasAnyStructured = hasSignal || hasRule || hasTranslation || hasMistakes || hasTips;

  return (
    <div
      style={{
        marginTop: '1.15rem',
        padding: '1.05rem',
        borderRadius: '12px',
        backgroundColor: 'var(--ds-bg-elevated)',
        border: `1.5px solid ${isCorrect ? 'var(--ds-success-border)' : 'var(--ds-accent-border)'}`,
      }}
    >
      {/* Result Status Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.85rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontWeight: 800,
            fontSize: '0.9rem',
            color: isCorrect ? 'var(--ds-success)' : 'var(--ds-danger)',
          }}
        >
          <StatusDot tone={isCorrect ? 'success' : 'danger'} size={8} />
          <span>
            {isCorrect
              ? `Chính xác! Đáp án đúng là ${question.correct_answer}`
              : `Đáp án đúng là ${question.correct_answer}${selectedOption ? ` (bạn chọn ${selectedOption})` : ' (chưa chọn)'}`}
          </span>
        </div>

        {question.linked_lesson_id && (
          <Link
            href={`/?lesson=${encodeURIComponent(question.linked_lesson_id)}`}
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              color: 'var(--ds-accent)',
              textDecoration: 'none',
            }}
          >
            Ôn bài ngữ pháp gốc &rarr;
          </Link>
        )}
      </div>

      {/* 5-Field Pedagogical Cards */}
      {hasAnyStructured ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
            fontSize: '0.86rem',
            lineHeight: 1.65,
            color: 'var(--ds-text)',
          }}
        >
          {/* 1. Signal */}
          {hasSignal && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '9px', backgroundColor: 'var(--ds-card)', borderLeft: '3px solid var(--ds-accent)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-accent)', textTransform: 'uppercase', marginBottom: '3px' }}>
                1. Dấu hiệu nhận biết
              </div>
              {signalStr ? (
                <div>{signalStr}</div>
              ) : (
                <>
                  {signalPattern && <div style={{ fontWeight: 700, color: 'var(--ds-text-heading)' }}>{signalPattern}</div>}
                  {signalClues.filter((c) => c !== signalPattern).map((clue, idx) => (
                    <div key={idx}>{clue}</div>
                  ))}
                  {signalKeywords.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                      {signalKeywords.map((kw, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            padding: '1px 8px',
                            borderRadius: '999px',
                            backgroundColor: 'var(--ds-accent-bg)',
                            color: 'var(--ds-accent)',
                            border: '1px solid var(--ds-accent-border)',
                          }}
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* 2. Rule */}
          {hasRule && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '9px', backgroundColor: 'var(--ds-card)', borderLeft: '3px solid var(--ds-success)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-success)', textTransform: 'uppercase', marginBottom: '3px' }}>
                2. Quy tắc &amp; Phân tích
              </div>
              {ruleStr ? (
                <div style={{ whiteSpace: 'pre-line' }}>{ruleStr}</div>
              ) : (
                <>
                  {ruleTopic && (
                    <div style={{ fontWeight: 800, color: 'var(--ds-text-heading)', marginBottom: '3px' }}>
                      {ruleTopic}
                    </div>
                  )}
                  {ruleFormula && (
                    <div
                      style={{
                        padding: '0.35rem 0.6rem',
                        borderRadius: '6px',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        border: '1px solid var(--ds-border)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: 'var(--ds-accent)',
                        marginBottom: '5px',
                      }}
                    >
                      {ruleFormula}
                    </div>
                  )}
                  {ruleExplanation && <div style={{ whiteSpace: 'pre-line' }}>{ruleExplanation}</div>}
                </>
              )}
            </div>
          )}

          {/* 3. Translation */}
          {hasTranslation && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '9px', backgroundColor: 'var(--ds-card)', borderLeft: '3px solid var(--ds-border-strong)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-text-muted)', textTransform: 'uppercase', marginBottom: '3px' }}>
                3. Dịch nghĩa chuẩn
              </div>
              <div style={{ whiteSpace: 'pre-line' }}>{transVi}</div>
            </div>
          )}

          {/* 4. Common Mistakes & Top Trap */}
          {hasMistakes && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '9px', backgroundColor: 'var(--ds-warning-bg)', border: '1px solid var(--ds-warning-border)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-warning)', textTransform: 'uppercase', marginBottom: '3px' }}>
                4. Bẫy thường gặp
              </div>
              {topTrap?.text && (
                <div style={{ marginBottom: '4px', fontWeight: 700 }}>
                  Bẫy dễ nhầm nhất: Phương án {safeText(topTrap.option)}. &ldquo;{safeText(topTrap.text)}&rdquo;
                </div>
              )}
              {mistakesArr.map((m, idx) => {
                if (typeof m === 'string') return <div key={idx}>{m}</div>;
                if (!m || typeof m !== 'object') return null;
                return (
                  <div key={idx} style={{ marginTop: idx > 0 ? '4px' : 0 }}>
                    {safeText(m.reason) && <div>{safeText(m.reason)}</div>}
                    {safeText(m.prevention_tip) && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)', marginTop: '2px' }}>
                        <strong>Cách tránh:</strong> {safeText(m.prevention_tip)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 5. Exam Tips */}
          {hasTips && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '9px', backgroundColor: 'var(--ds-accent-bg)', border: '1px solid var(--ds-accent-border)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-accent)', textTransform: 'uppercase', marginBottom: '3px' }}>
                5. Mẹo phòng thi
              </div>
              {tipsArr.map((t, idx) => {
                if (typeof t === 'string') return <div key={idx}>{t}</div>;
                if (!t || typeof t !== 'object') return null;
                return (
                  <div key={idx} style={{ marginTop: idx > 0 ? '4px' : 0 }}>
                    {safeText(t.strategy)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        question.explanation_vi && (
          <div style={{ fontSize: '0.86rem', lineHeight: 1.68, color: 'var(--ds-text)', whiteSpace: 'pre-line' }}>
            {safeText(question.explanation_vi)}
          </div>
        )
      )}

      {/* Word Family Matrix */}
      {wordFamilyLabels.length > 0 && (
        <div
          style={{
            marginTop: '0.75rem',
            paddingTop: '0.65rem',
            borderTop: '1px solid var(--ds-border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.4rem',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--ds-text-muted)' }}>Word Family:</span>
          {wordFamilyLabels.map((wf, i) => (
            <span
              key={i}
              style={{
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '2px 9px',
                borderRadius: '999px',
                backgroundColor: 'var(--ds-card)',
                border: '1px solid var(--ds-border)',
                color: 'var(--ds-text-secondary)',
              }}
            >
              {wf}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
