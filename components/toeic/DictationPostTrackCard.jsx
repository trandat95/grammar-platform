import React from 'react';
import KitIcon from '../ui-2026/KitIcon';

/**
 * Phase 15 (M15.2): Post-Track Mastery Card
 * - Accuracy summary & "Tai Vàng" badge
 * - Interactive 10s Shadowing Mode (machine reads -> live pause bar for user to repeat)
 * - Connected-Speech X-Ray pills (0.8x slow playback)
 * - Enriched Misheard Words Bank (US IPA + Vietnamese meaning + 1-click FSRS Flashcard save)
 * - Structured Transcript + Double-click Dictionary + Vietnamese Translation
 * Zero OS Emoji (M4.6) & Strict Design Tokens var(--ds-*).
 */
export default function DictationPostTrackCard({
  currentTrack,
  trackLabel,
  segments = [],
  accuracyPct = 100,
  hintsUsed = 0,
  misheardWords = [],
  savedMisheardAll = false,
  onSaveAllMisheard,
  onSpeakSingleWord,
  onSpeakSegment,
  connectedSpeechTraps = [],
  dictLookup,
  onCloseDictLookup,
  onSaveDictFlashcard,
  onTranscriptDoubleClick,
  translationVi,
  isTranslating,
  onTranslateTranscript,
  // Shadowing props
  isShadowing = false,
  shadowingSegIdx = 0,
  shadowingPhase = 'idle', // 'idle' | 'listening' | 'speaking'
  onToggleShadowing,
}) {
  const isGoldenEar = accuracyPct >= 95 && hintsUsed === 0;

  return (
    <div
      role="region"
      aria-label="Tổng kết & Luyện nhại sau bài nghe"
      style={{
        marginTop: '1.1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
      }}
    >
      {/* 1. PERFORMANCE HEADER + SHADOWING CTA */}
      <div
        style={{
          padding: '0.9rem 1rem',
          borderRadius: 'var(--ds-radius-md)',
          border: '1.5px solid var(--ds-success)',
          backgroundColor: 'var(--ds-success-bg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.65rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '999px',
              backgroundColor: 'var(--ds-card)',
              border: '2px solid var(--ds-success)',
              color: 'var(--ds-success)',
              fontWeight: 900,
              fontSize: '0.82rem',
            }}
          >
            {accuracyPct}%
          </span>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--ds-text)' }}>
                Hoàn thành {trackLabel}
              </strong>
              {isGoldenEar && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '999px',
                    backgroundColor: 'var(--ds-card)',
                    border: '1px solid var(--ds-warning)',
                    color: 'var(--ds-warning)',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                  }}
                >
                  <KitIcon name="medal" size={12} color="var(--ds-warning)" />
                  <span>Tai Vàng</span>
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--ds-text-secondary)', marginTop: '0.12rem' }}>
              Bước tiếp theo: Bấm <strong>Luyện nhại Shadowing</strong> để biến nghe hiểu thành phản xạ nói.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleShadowing}
          style={{
            minHeight: '38px',
            padding: '0.4rem 0.9rem',
            borderRadius: '999px',
            border: `1px solid ${isShadowing ? 'var(--ds-danger)' : 'var(--ds-accent)'}`,
            backgroundColor: isShadowing ? 'var(--ds-danger-bg)' : 'var(--ds-accent)',
            color: isShadowing ? 'var(--ds-danger)' : 'var(--ds-text-on-accent)',
            fontSize: '0.78rem',
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            cursor: 'pointer',
          }}
        >
          <KitIcon
            name={isShadowing ? 'stop' : 'mic'}
            size={14}
            color={isShadowing ? 'var(--ds-danger)' : 'var(--ds-text-on-accent)'}
          />
          <span>{isShadowing ? 'Dừng Shadowing' : 'Luyện nhại Shadowing'}</span>
        </button>
      </div>

      {/* LIVE SHADOWING PACER */}
      {isShadowing && segments.length > 0 && (
        <div
          style={{
            padding: '0.8rem 1rem',
            borderRadius: 'var(--ds-radius-md)',
            border: '1.5px solid var(--ds-accent)',
            backgroundColor: 'var(--ds-accent-bg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.45rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
              <KitIcon name={shadowingPhase === 'speaking' ? 'mic' : 'headphones'} size={15} color="var(--ds-accent)" />
              <span>
                {shadowingPhase === 'speaking'
                  ? `Đến lượt bạn đọc to theo mẫu (Câu ${shadowingSegIdx + 1}/${segments.length})...`
                  : `Đang phát mẫu câu ${shadowingSegIdx + 1}/${segments.length}...`}
              </span>
            </span>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
              Nhịp nghỉ 1.3x
            </span>
          </div>
          <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--ds-text)', padding: '0.45rem 0.65rem', borderRadius: '8px', backgroundColor: 'var(--ds-card)' }}>
            {segments[shadowingSegIdx]?.text}
          </div>
        </div>
      )}

      {/* 2. ENRICHED MISHEARD WORDS BANK (WITH US IPA + MEANING) */}
      {misheardWords.length > 0 && (
        <div
          role="region"
          aria-label="Sổ tay từ hay nghe nhầm"
          style={{
            padding: '0.85rem 1rem',
            borderRadius: 'var(--ds-radius-md)',
            border: '1px solid var(--ds-warning)',
            backgroundColor: 'var(--ds-warning-bg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-warning)' }}>
              Từ hay nghe nhầm ({misheardWords.length} từ — bấm để nghe phát âm):
            </span>
            <button
              type="button"
              disabled={savedMisheardAll}
              onClick={onSaveAllMisheard}
              style={{
                padding: '0.28rem 0.7rem',
                borderRadius: 'var(--ds-radius-sm)',
                border: `1px solid ${savedMisheardAll ? 'var(--ds-success)' : 'var(--ds-accent)'}`,
                backgroundColor: savedMisheardAll ? 'var(--ds-success-bg)' : 'var(--ds-card)',
                color: savedMisheardAll ? 'var(--ds-success)' : 'var(--ds-accent)',
                fontSize: '0.74rem',
                fontWeight: 800,
                cursor: savedMisheardAll ? 'default' : 'pointer',
              }}
            >
              {savedMisheardAll ? `Đã lưu ${misheardWords.length} từ vào Flashcard` : '+ Lưu tất cả vào Flashcard SRS'}
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {misheardWords.map((w) => {
              const hint = currentTrack?.vocab_hints?.[w.toLowerCase()];
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => onSpeakSingleWord(w, 0.85)}
                  style={{
                    padding: '0.28rem 0.65rem',
                    borderRadius: '999px',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-card)',
                    color: 'var(--ds-text)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                  title={hint ? `${hint.ipa} — ${hint.meaning_vi}` : 'Bấm để nghe phát âm chuẩn'}
                >
                  <KitIcon name="tool-audio" size={13} color="var(--ds-accent)" />
                  <span>{w}</span>
                  {hint?.ipa && (
                    <span style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: 'var(--ds-text-muted)', fontWeight: 500 }}>
                      {hint.ipa}
                    </span>
                  )}
                  {hint?.meaning_vi && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--ds-text-secondary)', fontWeight: 500 }}>
                      · {hint.meaning_vi.split(',')[0]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. TRANSCRIPT DEEP STUDY + CONNECTED SPEECH X-RAY */}
      <div
        onDoubleClick={onTranscriptDoubleClick}
        style={{
          padding: '0.95rem 1rem',
          borderRadius: 'var(--ds-radius-md)',
          border: '1px solid var(--ds-border)',
          backgroundColor: 'var(--ds-card)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, fontSize: '0.82rem', color: 'var(--ds-success)' }}>
            <KitIcon name="check-circle" size={15} color="var(--ds-success)" />
            <span>TRANSCRIPT CHUẨN ({trackLabel}) — Nhấp đúp từ bất kỳ để tra &amp; lưu</span>
          </span>
          <button
            type="button"
            onClick={onTranslateTranscript}
            disabled={isTranslating}
            style={{
              padding: '0.28rem 0.68rem',
              borderRadius: 'var(--ds-radius-sm)',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-bg-elevated)',
              color: 'var(--ds-accent)',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {isTranslating ? 'Đang dịch...' : translationVi ? 'Ẩn bản dịch' : 'Dịch tiếng Việt'}
          </button>
        </div>

        {/* Instant Double-Click Dictionary Card */}
        {dictLookup && (
          <div
            style={{
              padding: '0.65rem 0.85rem',
              borderRadius: 'var(--ds-radius-sm)',
              border: '1.5px solid var(--ds-accent)',
              backgroundColor: 'var(--ds-bg-elevated)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <div style={{ fontSize: '0.84rem', color: 'var(--ds-text)' }}>
              <strong style={{ color: 'var(--ds-accent)' }}>{dictLookup.word}</strong>{' '}
              {dictLookup.data?.phonetic && (
                <span style={{ color: 'var(--ds-text-muted)', fontFamily: 'monospace' }}>{dictLookup.data.phonetic}</span>
              )}{' '}
              {dictLookup.loading
                ? '— Đang tra...'
                : dictLookup.error
                  ? `— ${dictLookup.error}`
                  : `— ${dictLookup.data?.vietnamese || dictLookup.data?.englishDefinition || ''}`}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {dictLookup.data && (
                <button
                  type="button"
                  disabled={dictLookup.saved}
                  onClick={onSaveDictFlashcard}
                  style={{
                    padding: '0.22rem 0.6rem',
                    borderRadius: '6px',
                    border: `1px solid ${dictLookup.saved ? 'var(--ds-success)' : 'var(--ds-accent)'}`,
                    backgroundColor: dictLookup.saved ? 'var(--ds-success-bg)' : 'var(--ds-accent-bg)',
                    color: dictLookup.saved ? 'var(--ds-success)' : 'var(--ds-accent)',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    cursor: dictLookup.saved ? 'default' : 'pointer',
                  }}
                >
                  {dictLookup.saved ? 'Đã lưu' : '+ Lưu Flashcard'}
                </button>
              )}
              <button
                type="button"
                onClick={onCloseDictLookup}
                aria-label="Đóng hộp tra từ"
                style={{
                  padding: '0.18rem 0.45rem',
                  borderRadius: '6px',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-card)',
                  color: 'var(--ds-text-muted)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                }}
              >
                <KitIcon name="close" size={12} />
              </button>
            </div>
          </div>
        )}

        {/* Structured Segment Transcript */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--ds-text)' }}>
          {segments.map((seg) => (
            <div
              key={seg.index}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '0.5rem',
                padding: currentTrack.part === 3 ? '0.4rem 0.65rem' : '0.15rem 0',
                borderLeft: currentTrack.part === 3 ? `3px solid ${seg.speaker === 1 ? 'var(--ds-success)' : 'var(--ds-accent)'}` : 'none',
                backgroundColor: currentTrack.part === 3 ? 'var(--ds-bg-elevated)' : 'transparent',
                borderRadius: currentTrack.part === 3 ? '6px' : 0,
              }}
            >
              <button
                type="button"
                onClick={() => onSpeakSegment(seg.index, false)}
                title={`Nghe lại ${seg.label}`}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--ds-accent)',
                  fontWeight: 800,
                  fontSize: '0.76rem',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                }}
              >
                <KitIcon name="play" size={11} color="var(--ds-accent)" />
                <span>{seg.label}</span>
              </button>
              <span>{seg.text}</span>
            </div>
          ))}
        </div>

        {/* Connected Speech & -ed Ending Traps Inspector */}
        {connectedSpeechTraps.length > 0 && (
          <div
            role="region"
            aria-label="Bẫy nối âm và âm đuôi"
            style={{
              padding: '0.65rem 0.8rem',
              borderRadius: 'var(--ds-radius-sm)',
              backgroundColor: 'var(--ds-bg-elevated)',
              border: '1px dashed var(--ds-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
            }}
          >
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
              Connected-Speech X-Ray — Bấm từng cụm để nghe chậm 0.8×:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {connectedSpeechTraps.map((trap, ti) => (
                <button
                  key={ti}
                  type="button"
                  onClick={() => onSpeakSingleWord(trap.speakText, 0.8)}
                  title={trap.note}
                  style={{
                    padding: '0.24rem 0.6rem',
                    borderRadius: '999px',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-card)',
                    color: 'var(--ds-text)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                >
                  <KitIcon name="tool-audio" size={12} color="var(--ds-accent)" />
                  <span>{trap.display}</span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                    · {trap.note}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {translationVi && (
          <div
            style={{
              padding: '0.6rem 0.8rem',
              borderRadius: 'var(--ds-radius-sm)',
              backgroundColor: 'var(--ds-bg-elevated)',
              borderLeft: '3px solid var(--ds-accent)',
              fontSize: '0.84rem',
              color: 'var(--ds-text-secondary)',
              lineHeight: 1.6,
            }}
          >
            <strong>Bản dịch tiếng Việt:</strong> {translationVi}
          </div>
        )}
      </div>
    </div>
  );
}
