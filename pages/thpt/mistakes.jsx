import React, { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import { StatusDot } from '../../components/ui-2026/KitIcon';
import { ToeicBadge, ToeicButton, ToeicChoiceCard } from '../../components/toeic/ui';
import ThptStructuredExplanation from '../../components/thpt/ThptStructuredExplanation';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';
import {
  getThptMistakes,
  recordThptMistakes,
  resolveThptMistake,
  THPT_RADAR_META,
} from '../../lib/thpt/thpt-client-store';

export default function ThptMistakesPage() {
  const router = useRouter();
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();
  const userId = globalAuth.currentUser?.id || 'guest';

  const [mistakes, setMistakes] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending'); // 'pending' | 'resolved' | 'all'
  const [radarFilter, setRadarFilter] = useState('ALL');
  const [retryChoices, setRetryChoices] = useState({});

  useEffect(() => {
    setMistakes(getThptMistakes(userId));
  }, [userId]);

  const pendingCount = useMemo(() => mistakes.filter((m) => !m.resolved).length, [mistakes]);
  const resolvedCount = mistakes.length - pendingCount;

  const visibleList = useMemo(() => {
    return mistakes.filter((m) => {
      if (statusFilter === 'pending' && m.resolved) return false;
      if (statusFilter === 'resolved' && !m.resolved) return false;
      if (radarFilter !== 'ALL' && m.radar_group !== radarFilter) return false;
      return true;
    });
  }, [mistakes, statusFilter, radarFilter]);

  const handleRetrySelect = (item, letter) => {
    if (retryChoices[item.id]) return;
    setRetryChoices((prev) => ({ ...prev, [item.id]: letter }));
    if (letter === item.correct_answer) {
      const updated = resolveThptMistake(item.id, userId);
      setMistakes(updated);
    } else {
      const updated = recordThptMistakes([{ ...item, userChoice: letter }], userId);
      setMistakes(updated);
    }
  };

  const handleSelectView = (view) => {
    if (view === 'thpt') return router.push('/thpt');
    if (view === 'toeic') return router.push('/toeic');
    router.push(`/?view=${view}`);
  };

  return (
    <>
      <Head>
        <title>Sổ Tay Câu Sai THPT Quốc Gia — Ôn Lại Lỗi Hay Mất Điểm | GrammarPro.io.vn</title>
        <meta
          name="description"
          content="Tự động lưu toàn bộ câu bạn từng làm sai trong 81 đề thi thử THPT, Bài đo trình độ 15 phút và 6 gói luyện dạng bài để ôn lại tới khi nắm chắc 100%."
        />
      </Head>

      <AppShell2026
        activeView="thpt"
        thptSubView="mistakes"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="Sổ Tay Câu Sai THPT"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container" style={{ maxWidth: '960px' }}>
            <div className="toeic-card" style={{ padding: '1.3rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
                <div>
                  <ToeicBadge variant="warning">Tự động gom lỗi sai khi làm bài</ToeicBadge>
                  <h1 style={{ fontSize: '1.35rem', fontWeight: 900, margin: '0.35rem 0 0.2rem', color: 'var(--ds-text-heading)' }}>
                    Sổ Tay Câu Sai THPT Quốc Gia
                  </h1>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ds-text-secondary)' }}>
                    Làm lại đúng 1 lần, câu hỏi sẽ tự động chuyển sang mục <strong>Đã khắc phục</strong>.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <ToeicBadge variant="warning">Cần ôn: {pendingCount}</ToeicBadge>
                  <ToeicBadge variant="success">Đã khắc phục: {resolvedCount}</ToeicBadge>
                </div>
              </div>

              {/* Filters */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {[
                    { id: 'pending', label: `Cần ôn lại (${pendingCount})` },
                    { id: 'resolved', label: `Đã khắc phục (${resolvedCount})` },
                    { id: 'all', label: `Tất cả (${mistakes.length})` },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStatusFilter(t.id)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        border: `1.5px solid ${statusFilter === t.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                        backgroundColor: statusFilter === t.id ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                        color: statusFilter === t.id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <select
                  value={radarFilter}
                  onChange={(e) => setRadarFilter(e.target.value)}
                  aria-label="Lọc theo dạng bài"
                  style={{
                    height: '34px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  <option value="ALL">Tất cả 6 dạng bài</option>
                  {THPT_RADAR_META.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.short}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {visibleList.length === 0 ? (
              <div className="toeic-card" style={{ padding: '2.2rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.4rem', color: 'var(--ds-text-heading)' }}>
                  {mistakes.length === 0
                    ? 'Chưa có câu sai nào được lưu!'
                    : 'Tuyệt vời! Không còn câu sai nào trong bộ lọc này.'}
                </h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--ds-text-secondary)', margin: '0 0 1.1rem' }}>
                  Hãy làm bài Đo Trình Độ 15 phút hoặc luyện một đề thi thử — mọi câu sai sẽ tự động xuất hiện tại đây.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <Link href="/thpt/diagnostic">
                    <ToeicButton variant="primary" size="sm">Đo Trình Độ 15 Phút &rarr;</ToeicButton>
                  </Link>
                  <Link href="/thpt">
                    <ToeicButton variant="secondary" size="sm">Mở Kho 81 Đề THPT</ToeicButton>
                  </Link>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {visibleList.map((item) => {
                  const chosen = retryChoices[item.id];
                  const revealed = Boolean(chosen);
                  return (
                    <div key={item.id} className="toeic-card" style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <StatusDot tone={item.resolved ? 'success' : 'danger'} size={8} />
                          <ToeicBadge variant={item.resolved ? 'success' : 'warning'}>
                            {item.resolved ? 'Đã khắc phục' : `Sai ${item.wrongCount || 1} lần`}
                          </ToeicBadge>
                          <span style={{ fontSize: '0.76rem', color: 'var(--ds-text-muted)', fontWeight: 700 }}>
                            {item.sourceTitle} · Câu {item.number}
                          </span>
                        </div>
                        {revealed && (
                          <button
                            type="button"
                            onClick={() => setRetryChoices((prev) => {
                              const next = { ...prev };
                              delete next[item.id];
                              return next;
                            })}
                            style={{ border: 'none', background: 'transparent', color: 'var(--ds-accent)', fontSize: '0.76rem', fontWeight: 800, cursor: 'pointer' }}
                          >
                            Làm lại câu này
                          </button>
                        )}
                      </div>

                      {item.passage_excerpt && (
                        <div
                          style={{
                            padding: '0.8rem 0.95rem',
                            borderRadius: '9px',
                            backgroundColor: 'var(--ds-bg-elevated)',
                            borderLeft: '3px solid var(--ds-accent)',
                            fontFamily: "'Merriweather', Georgia, serif",
                            fontSize: '0.9rem',
                            lineHeight: 1.75,
                            color: 'var(--ds-text)',
                            marginBottom: '0.85rem',
                            whiteSpace: 'pre-line',
                          }}
                        >
                          {item.passage_excerpt}
                        </div>
                      )}

                      {Array.isArray(item.utterances) && item.utterances.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', padding: '0.8rem', borderRadius: '9px', backgroundColor: 'var(--ds-bg-elevated)', marginBottom: '0.85rem', fontSize: '0.88rem', lineHeight: 1.6 }}>
                          {item.utterances.map((u, idx) => (
                            <div key={idx}>
                              <strong style={{ color: 'var(--ds-accent)' }}>{u.label}. </strong>
                              {u.speaker && <strong>{u.speaker}: </strong>}
                              <span>{u.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {item.stem && (
                        <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--ds-text-heading)', margin: '0 0 0.85rem', lineHeight: 1.55 }}>
                          {item.stem}
                        </p>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {['A', 'B', 'C', 'D'].map((letter) => {
                          const txt = item.options?.[letter];
                          if (!txt) return null;
                          return (
                            <ToeicChoiceCard
                              key={letter}
                              choiceKey={letter}
                              text={txt}
                              shortcut={letter}
                              selected={!revealed && chosen === letter}
                              correct={revealed && letter === item.correct_answer}
                              wrong={revealed && chosen === letter && letter !== item.correct_answer}
                              disabled={revealed}
                              onSelect={(k) => handleRetrySelect(item, k)}
                            />
                          );
                        })}
                      </div>

                      {revealed && (
                        <ThptStructuredExplanation question={item} selectedOption={chosen} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </AppShell2026>
    </>
  );
}
