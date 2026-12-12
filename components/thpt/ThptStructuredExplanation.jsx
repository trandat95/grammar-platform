import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { KitIcon, StatusDot } from '../ui-2026/KitIcon';
import ThptTwinDrillModal from './ThptTwinDrillModal';
import ThptSentenceXRayPanel from './ThptSentenceXRayPanel';
import { useToeicEntitlement } from '../../hooks/useToeicEntitlement';
import QuestionMistakeStreakBadge from '../learning/QuestionMistakeStreakBadge';
import { getQuestionAttemptOutcome } from '../../lib/learning/question-mistake-tracker';

function safeText(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return '';
}

/**
 * On-demand 5-Field Pedagogical Explanation renderer for Thi THPT Quốc Gia.
 * - Collapsed by default: shows crisp Right/Wrong feedback bar + "Xem giải thích chi tiết" button
 * - Expands full 5-step breakdown only when the student clicks
 * - Safely handles both Schema v1.0 objects/arrays and plain string fallbacks
 */
export default function ThptStructuredExplanation({
  question,
  selectedOption,
  defaultExpanded = false,
  allowTwinDrill = true,
  isVipOverride = null,
}) {
  const [expanded, setExpanded] = useState(Boolean(defaultExpanded));
  const [twinModalOpen, setTwinModalOpen] = useState(false);
  const { isVip: hookIsVip } = useToeicEntitlement();
  const effectiveIsVip = isVipOverride !== null ? Boolean(isVipOverride) : Boolean(hookIsVip);

  // Auto-collapse whenever switching to a new question
  useEffect(() => {
    setExpanded(Boolean(defaultExpanded));
  }, [question?.id, question?.number, defaultExpanded]);

  if (!question) return null;

  const isCorrect = Boolean(selectedOption && selectedOption === question.correct_answer);
  const exp = question.structured_explanation || null;
  const ai = question.ai_analysis || null;
  const correctOptText = safeText(question.options?.[question.correct_answer]);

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
  const topTrap =
    ai?.top_trap_distractor && typeof ai.top_trap_distractor === 'object'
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

  // Word Family
  const rawWf =
    Array.isArray(ai?.word_family_matrix) && ai.word_family_matrix.length > 0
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

  const hasXRay = Boolean(ai?.sentence_xray && typeof ai.sentence_xray === 'object');
  const hasAnyStructured = hasSignal || hasRule || hasTranslation || hasMistakes || hasTips;
  const hasAnyDetail = hasXRay || hasAnyStructured || Boolean(question.explanation_vi);

  return (
    <div style={{ marginTop: '0.95rem' }}>
      {/* COMPACT RIGHT/WRONG FEEDBACK BAR + ON-DEMAND EXPLANATION TRIGGER */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.55rem',
          padding: '0.65rem 0.85rem',
          borderRadius: '11px',
          backgroundColor: isCorrect ? 'var(--ds-success-bg)' : 'var(--ds-danger-bg)',
          border: `1.5px solid ${isCorrect ? 'var(--ds-success-border)' : 'var(--ds-danger-border)'}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.45rem',
            fontWeight: 800,
            fontSize: '0.86rem',
            color: isCorrect ? 'var(--ds-success)' : 'var(--ds-danger)',
          }}
        >
          <StatusDot tone={isCorrect ? 'success' : 'danger'} size={8} />
          <span>
            {isCorrect
              ? `Chính xác! Đáp án (${question.correct_answer})${correctOptText && correctOptText.length <= 36 ? ` · ${correctOptText}` : ''}`
              : `Chưa đúng · Đáp án đúng (${question.correct_answer})${selectedOption ? ` · Bạn chọn ${selectedOption}` : ''}`}
          </span>
          {selectedOption && question?.id && (
            <QuestionMistakeStreakBadge
              outcome={getQuestionAttemptOutcome(question.id)}
              isCorrect={isCorrect}
            />
          )}
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginLeft: 'auto', flexWrap: 'wrap' }}>
          {hasAnyDetail && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="ds-focusable"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                minHeight: '34px',
                padding: '0.35rem 0.8rem',
                borderRadius: '8px',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
                border: `1.5px solid ${expanded ? 'var(--ds-border)' : 'var(--ds-accent)'}`,
                backgroundColor: expanded ? 'var(--ds-card)' : 'var(--ds-btn-primary)',
                color: expanded ? 'var(--ds-text)' : 'var(--ds-text-on-accent)',
                whiteSpace: 'nowrap',
              }}
            >
              <KitIcon name="search" size={13} />
              <span>{expanded ? 'Thu gọn giải thích' : hasXRay ? 'Xem X-Ray & giải thích' : 'Xem giải thích chi tiết'}</span>
            </button>
          )}

          {allowTwinDrill && !isCorrect && (
            <button
              type="button"
              onClick={() => setTwinModalOpen(true)}
              className="ds-focusable"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                minHeight: '34px',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.76rem',
                fontWeight: 800,
                cursor: 'pointer',
                border: '1.5px solid var(--ds-warning-border)',
                backgroundColor: 'var(--ds-warning-bg)',
                color: 'var(--ds-warning)',
                whiteSpace: 'nowrap',
              }}
            >
              <KitIcon name="bolt" size={13} />
              <span>Luyện 3 câu cùng dạng</span>
            </button>
          )}

          {!isCorrect && question.linked_lesson_id && (
            <Link
              href={`/?lesson=${encodeURIComponent(question.linked_lesson_id)}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: '34px',
                padding: '0.35rem 0.7rem',
                borderRadius: '8px',
                backgroundColor: 'var(--ds-card)',
                border: '1px solid var(--ds-border)',
                fontSize: '0.76rem',
                fontWeight: 700,
                color: 'var(--ds-accent)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              Ôn bài ngữ pháp &rarr;
            </Link>
          )}
        </div>
      </div>

      {/* EXPANDABLE X-RAY + 5-STEP EXPLANATION PANEL (Only rendered when user clicks) */}
      {expanded && hasAnyDetail && (
        <div
          style={{
            marginTop: '0.65rem',
            padding: '1rem',
            borderRadius: '12px',
            backgroundColor: 'var(--ds-bg-elevated)',
            border: '1px solid var(--ds-border)',
          }}
        >
          {hasXRay && <ThptSentenceXRayPanel question={question} isVip={effectiveIsVip} />}
          {hasAnyStructured ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
                fontSize: '0.86rem',
                lineHeight: 1.65,
                color: 'var(--ds-text)',
              }}
            >
              {hasSignal && (
                <div style={{ padding: '0.6rem 0.8rem', borderRadius: '9px', backgroundColor: 'var(--ds-card)', borderLeft: '3px solid var(--ds-accent)' }}>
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

              {hasRule && (
                <div style={{ padding: '0.6rem 0.8rem', borderRadius: '9px', backgroundColor: 'var(--ds-card)', borderLeft: '3px solid var(--ds-success)' }}>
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

              {hasTranslation && (
                <div style={{ padding: '0.6rem 0.8rem', borderRadius: '9px', backgroundColor: 'var(--ds-card)', borderLeft: '3px solid var(--ds-border-strong)' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-text-muted)', textTransform: 'uppercase', marginBottom: '3px' }}>
                    3. Dịch nghĩa chuẩn
                  </div>
                  <div style={{ whiteSpace: 'pre-line' }}>{transVi}</div>
                </div>
              )}

              {hasMistakes && (
                <div style={{ padding: '0.6rem 0.8rem', borderRadius: '9px', backgroundColor: 'var(--ds-warning-bg)', border: '1px solid var(--ds-warning-border)' }}>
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

              {hasTips && (
                <div style={{ padding: '0.6rem 0.8rem', borderRadius: '9px', backgroundColor: 'var(--ds-accent-bg)', border: '1px solid var(--ds-accent-border)' }}>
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

          {wordFamilyLabels.length > 0 && (
            <div
              style={{
                marginTop: '0.7rem',
                paddingTop: '0.6rem',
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
      )}
      {twinModalOpen && (
        <ThptTwinDrillModal
          isOpen={twinModalOpen}
          onClose={() => setTwinModalOpen(false)}
          sourceQuestion={question}
        />
      )}
    </div>
  );
}
