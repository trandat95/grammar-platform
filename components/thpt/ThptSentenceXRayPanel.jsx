import React, { useState } from 'react';
import { KitIcon } from '../ui-2026/KitIcon';
import ThptVipUnlockModal from './ThptVipUnlockModal';

function safeStr(v) {
  if (v === null || v === undefined) return '';
  return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
}

function HighlightedAnchorText({ fullText, anchor, tone = 'left' }) {
  const txt = safeStr(fullText);
  const anc = safeStr(anchor).trim();
  if (!txt) return null;
  if (!anc) return <span>{txt}</span>;

  const idx =
    tone === 'left'
      ? txt.toLowerCase().lastIndexOf(anc.toLowerCase())
      : txt.toLowerCase().indexOf(anc.toLowerCase());

  if (idx < 0) return <span>{txt}</span>;

  const before = txt.slice(0, idx);
  const match = txt.slice(idx, idx + anc.length);
  const after = txt.slice(idx + anc.length);

  const highlightStyle =
    tone === 'left'
      ? {
          backgroundColor: 'var(--ds-warning-bg)',
          color: 'var(--ds-warning)',
          borderBottom: '2px solid var(--ds-warning)',
          padding: '0 3px',
          borderRadius: '4px',
          fontWeight: 800,
        }
      : {
          backgroundColor: 'var(--ds-accent-bg)',
          color: 'var(--ds-accent)',
          borderBottom: '2px solid var(--ds-accent)',
          padding: '0 3px',
          borderRadius: '4px',
          fontWeight: 800,
        };

  return (
    <>
      {before}
      <span style={highlightStyle}>{match}</span>
      {after}
    </>
  );
}

/**
 * Interactive Sentence X-Ray Panel for Thi THPT Quốc Gia (All 6 Sections / 99 Exams).
 * - cloze_syntax     : 3-Block X-Ray Spectrum + Highlighted Anchor Sentence + Causal Bridge
 * - arrangement_flow : Step-by-step Cohesion Sequence Diagram with Discourse Marker Clues
 * - reading_evidence : Paragraph-linked Evidence Highlight + Causal Proof
 * - Soft-blur VIP gate when daily 30m / total 100m trial is exhausted
 */
export default function ThptSentenceXRayPanel({ question, isVip = true }) {
  const [vipModalOpen, setVipModalOpen] = useState(false);

  const xray = question?.ai_analysis?.sentence_xray;
  if (!xray || typeof xray !== 'object') return null;

  const mode = xray.xray_mode || 'cloze_syntax';
  const roleLabel = safeStr(xray.required_grammatical_role);
  const causalBridge = safeStr(xray.causal_bridge_vi);

  const modeBadgeText =
    mode === 'arrangement_flow'
      ? 'MỔ XẺ MẠCH LIÊN KẾT'
      : mode === 'reading_evidence'
      ? 'MỔ XẺ BẰNG CHỨNG ĐỌC HIỂU'
      : 'MỔ XẺ CẤU TRÚC CÂU X-RAY';

  return (
    <div
      style={{
        marginBottom: '0.7rem',
        borderRadius: '11px',
        backgroundColor: 'var(--ds-card)',
        border: '1.5px solid var(--ds-accent-border)',
        overflow: 'hidden',
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.45rem',
          padding: '0.55rem 0.8rem',
          backgroundColor: 'var(--ds-accent-bg)',
          borderBottom: '1px solid var(--ds-accent-border)',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: 'var(--ds-accent)', display: 'inline-flex' }}>
            <KitIcon name="bolt" size={14} />
          </span>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 900,
              letterSpacing: '0.04em',
              color: 'var(--ds-accent)',
              textTransform: 'uppercase',
            }}
          >
            {modeBadgeText}
          </span>
        </div>

        {roleLabel && (
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: 'var(--ds-card)',
              border: '1px solid var(--ds-accent-border)',
              color: 'var(--ds-text-heading)',
            }}
          >
            {roleLabel}
          </span>
        )}
      </div>

      {/* Body (Soft-Blur VIP Preview when !isVip) */}
      <div style={{ position: 'relative', padding: '0.75rem 0.85rem' }}>
        <div
          style={
            isVip
              ? undefined
              : {
                  filter: 'blur(4.5px)',
                  userSelect: 'none',
                  pointerEvents: 'none',
                  opacity: 0.55,
                }
          }
        >
          {/* MODE 1: CLOZE SYNTAX (Parts 1, 2, 4) */}
          {mode === 'cloze_syntax' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {/* 3-Block Spectrum Pills */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  flexWrap: 'wrap',
                  gap: '0.45rem',
                }}
              >
                {safeStr(xray.left_anchor_words) && (
                  <div
                    style={{
                      flex: '1 1 110px',
                      padding: '0.45rem 0.6rem',
                      borderRadius: '8px',
                      backgroundColor: 'var(--ds-warning-bg)',
                      border: '1px solid var(--ds-warning-border)',
                    }}
                  >
                    <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--ds-warning)', textTransform: 'uppercase', marginBottom: '2px' }}>
                      {safeStr(xray.left_badge) || 'CHỐT TRƯỚC'}
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                      {safeStr(xray.left_anchor_words)}
                    </div>
                  </div>
                )}

                <div
                  style={{
                    flex: '1.3 1 140px',
                    padding: '0.45rem 0.65rem',
                    borderRadius: '8px',
                    backgroundColor: 'var(--ds-success-bg)',
                    border: '1.5px solid var(--ds-success)',
                  }}
                >
                  <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--ds-success)', textTransform: 'uppercase', marginBottom: '2px' }}>
                    ĐÁP ÁN ({question.correct_answer})
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--ds-success)' }}>
                    {safeStr(xray.blank_slot) || safeStr(question.options?.[question.correct_answer])}
                  </div>
                </div>

                {safeStr(xray.right_anchor_words) && (
                  <div
                    style={{
                      flex: '1 1 110px',
                      padding: '0.45rem 0.6rem',
                      borderRadius: '8px',
                      backgroundColor: 'var(--ds-accent-bg)',
                      border: '1px solid var(--ds-accent-border)',
                    }}
                  >
                    <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--ds-accent)', textTransform: 'uppercase', marginBottom: '2px' }}>
                      {safeStr(xray.right_badge) || 'CHỐT SAU'}
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                      {safeStr(xray.right_anchor_words)}
                    </div>
                  </div>
                )}
              </div>

              {/* Full Annotated Sentence */}
              {(safeStr(xray.left_context) || safeStr(xray.right_context)) && (
                <div
                  style={{
                    padding: '0.6rem 0.75rem',
                    borderRadius: '8px',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    border: '1px solid var(--ds-border)',
                    fontSize: '0.88rem',
                    lineHeight: 1.7,
                    color: 'var(--ds-text)',
                  }}
                >
                  <HighlightedAnchorText
                    fullText={xray.left_context}
                    anchor={xray.left_anchor_words}
                    tone="left"
                  />{' '}
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '0.05rem 0.45rem',
                      borderRadius: '6px',
                      backgroundColor: 'var(--ds-success-bg)',
                      border: '1.5px solid var(--ds-success)',
                      color: 'var(--ds-success)',
                      fontWeight: 900,
                      margin: '0 2px',
                    }}
                  >
                    {safeStr(xray.blank_slot)}
                  </span>{' '}
                  <HighlightedAnchorText
                    fullText={xray.right_context}
                    anchor={xray.right_anchor_words}
                    tone="right"
                  />
                </div>
              )}
            </div>
          )}

          {/* MODE 2: ARRANGEMENT FLOW (Part 3) */}
          {mode === 'arrangement_flow' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ds-success)' }}>
                Trật tự chuẩn: {safeStr(xray.blank_slot)}
              </div>
              {Array.isArray(xray.sequence_steps) && xray.sequence_steps.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {xray.sequence_steps.map((step, idx) => (
                    <div
                      key={`${step.label}_${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.55rem',
                        padding: '0.45rem 0.6rem',
                        borderRadius: '8px',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        border: '1px solid var(--ds-border)',
                      }}
                    >
                      <span
                        style={{
                          flexShrink: 0,
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: idx === 0 ? 'var(--ds-accent)' : idx === xray.sequence_steps.length - 1 ? 'var(--ds-success)' : 'var(--ds-warning)',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: 900,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textTransform: 'uppercase',
                          marginTop: '2px',
                        }}
                      >
                        {safeStr(step.label)}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center', marginBottom: '2px' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                            {safeStr(step.role)}
                          </span>
                          {safeStr(step.connector_clue) && (
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                padding: '1px 6px',
                                borderRadius: '999px',
                                backgroundColor: 'var(--ds-accent-bg)',
                                color: 'var(--ds-accent)',
                              }}
                            >
                              {safeStr(step.connector_clue)}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5 }}>
                          {safeStr(step.preview)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODE 3: READING EVIDENCE (Parts 5 & 6) */}
          {mode === 'reading_evidence' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                {safeStr(xray.paragraph_ref) && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '999px',
                      backgroundColor: 'var(--ds-warning-bg)',
                      color: 'var(--ds-warning)',
                      border: '1px solid var(--ds-warning-border)',
                    }}
                  >
                    {safeStr(xray.paragraph_ref)}
                  </span>
                )}
                {safeStr(xray.reading_focus_vi) && (
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                    {safeStr(xray.reading_focus_vi)}
                  </span>
                )}
              </div>

              {safeStr(xray.evidence_sentence_en) && (
                <div
                  style={{
                    padding: '0.6rem 0.75rem',
                    borderRadius: '8px',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    borderLeft: '3px solid var(--ds-warning)',
                    fontSize: '0.86rem',
                    lineHeight: 1.65,
                    color: 'var(--ds-text)',
                  }}
                >
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--ds-warning)', textTransform: 'uppercase', marginBottom: '3px' }}>
                    Câu bằng chứng trong bài đọc
                  </div>
                  {safeStr(xray.target_phrase) &&
                  safeStr(xray.evidence_sentence_en).toLowerCase().includes(safeStr(xray.target_phrase).toLowerCase()) ? (
                    <HighlightedAnchorText
                      fullText={xray.evidence_sentence_en}
                      anchor={xray.target_phrase}
                      tone="left"
                    />
                  ) : (
                    <span>&ldquo;{safeStr(xray.evidence_sentence_en)}&rdquo;</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Causal Bridge Footer */}
          {causalBridge && (
            <div
              style={{
                marginTop: '0.6rem',
                paddingTop: '0.55rem',
                borderTop: '1px dashed var(--ds-border)',
                fontSize: '0.82rem',
                lineHeight: 1.55,
                color: 'var(--ds-text-secondary)',
              }}
            >
              <strong style={{ color: 'var(--ds-accent)' }}>Tư duy chốt đáp án: </strong>
              {causalBridge}
            </div>
          )}
        </div>

        {/* Soft-Blur VIP Overlay when user exhausted 30m/day or 100m trial */}
        {!isVip && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '1rem',
              textAlign: 'center',
              background: 'linear-gradient(180deg, rgba(15,23,42,0.06) 0%, rgba(15,23,42,0.18) 100%)',
            }}
          >
            <div
              style={{
                padding: '0.8rem 1rem',
                borderRadius: '12px',
                backgroundColor: 'var(--ds-card)',
                border: '1.5px solid var(--ds-accent-border)',
                boxShadow: 'var(--ds-shadow-md)',
                maxWidth: '340px',
              }}
            >
              <div style={{ fontSize: '0.84rem', fontWeight: 900, color: 'var(--ds-text-heading)', marginBottom: '4px' }}>
                Mổ xẻ câu X-Ray (Đặc quyền VIP)
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--ds-text-secondary)', lineHeight: 1.45, marginBottom: '0.6rem' }}>
                Bạn đã dùng hết hạn mức trải nghiệm VIP. Kích hoạt VIP để mở khóa Mổ xẻ X-Ray cho toàn bộ 3.960+ câu THPT &amp; TOEIC.
              </div>
              <button
                type="button"
                onClick={() => setVipModalOpen(true)}
                className="ds-focusable"
                style={{
                  width: '100%',
                  minHeight: '36px',
                  padding: '0.4rem 0.85rem',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: 'var(--ds-btn-primary)',
                  color: 'var(--ds-text-on-accent)',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Mở khóa X-Ray không giới hạn &rarr;
              </button>
            </div>
          </div>
        )}
      </div>

      {vipModalOpen && (
        <ThptVipUnlockModal
          isOpen={vipModalOpen}
          onClose={() => setVipModalOpen(false)}
          title="Mở khóa Mổ xẻ câu X-Ray (Toàn bộ đề THPT & TOEIC)"
          subtitle="Tài khoản VIP mở khóa không giới hạn thanh Mổ xẻ cấu trúc câu X-Ray, 81+ đề thi thử, luyện 3 câu cùng dạng và xuất PDF khổ A4."
        />
      )}
    </div>
  );
}
