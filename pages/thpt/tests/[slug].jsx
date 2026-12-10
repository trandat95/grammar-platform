import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../../components/ui-2026/AppShell2026';
import ThptExamStudio from '../../../components/thpt/ThptExamStudio';
import useGlobalAuth from '../../../hooks/useGlobalAuth';
import usePersistentTheme from '../../../hooks/usePersistentTheme';
import examsIndex from '../../../data/thpt/exams_index.json';

export default function ThptExamDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();

  const [examData, setExamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [focusHideChrome, setFocusHideChrome] = useState(false);

  const meta = examsIndex.find((e) => e.slug === slug) || null;

  useEffect(() => {
    if (!router.isReady || !slug) return;
    let active = true;
    setLoading(true);
    setErrorMsg('');

    fetch(`/data/thpt/exams/${encodeURIComponent(String(slug))}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('Không tìm thấy dữ liệu đề thi này.');
        return res.json();
      })
      .then((data) => {
        if (active) setExamData(data);
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Lỗi tải đề thi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router.isReady, slug]);

  const handleSelectView = (view) => {
    if (view === 'thpt') return router.push('/thpt');
    if (view === 'toeic') return router.push('/toeic');
    router.push(`/?view=${view}`);
  };

  const pageTitle = meta?.title
    ? `${meta.title} | Thi THPT Quốc Gia — GrammarPro.io.vn`
    : 'Phòng Thi Thử THPT Quốc Gia | GrammarPro.io.vn';

  const content = loading ? (
    <div className="toeic-container" style={{ maxWidth: '820px', padding: '3rem 1rem', textAlign: 'center' }}>
      <div className="toeic-card" style={{ padding: '2rem' }}>
        <p style={{ margin: 0, fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
          Đang tải đề thi chuẩn GDPT 2018 (40 câu · 5 bài đọc)...
        </p>
      </div>
    </div>
  ) : errorMsg || !examData ? (
    <div className="toeic-container" style={{ maxWidth: '720px', padding: '3rem 1rem', textAlign: 'center' }}>
      <div className="toeic-card" style={{ padding: '2rem' }}>
        <h2 style={{ margin: '0 0 0.5rem', color: 'var(--ds-danger)' }}>Không tải được đề thi</h2>
        <p style={{ margin: '0 0 1rem', color: 'var(--ds-text-secondary)' }}>{errorMsg}</p>
        <Link href="/thpt" style={{ color: 'var(--ds-accent)', fontWeight: 800 }}>
          &larr; Quay lại Kho 81 Đề Thi THPT
        </Link>
      </div>
    </div>
  ) : (
    <ThptExamStudio
      examData={examData}
      userId={globalAuth.currentUser?.id || 'guest'}
      onFocusChange={setFocusHideChrome}
    />
  );

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta
          name="description"
          content={`Làm bài ${meta?.title || 'Đề thi thử THPT Quốc Gia tiếng Anh'} chuẩn cấu trúc GDPT 2018 (40 câu, 50 phút), chấm điểm thang 10.0 và xem giải thích chi tiết 5 tầng.`}
        />
      </Head>

      {focusHideChrome ? (
        <div
          className={`ge-app-root ${isLight ? 'theme-light' : 'theme-dark'}`}
          data-theme={isLight ? 'light' : 'dark'}
          style={{ minHeight: '100vh', backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
        >
          {content}
        </div>
      ) : (
        <AppShell2026
          activeView="thpt"
          thptSubView="tests"
          onSelectView={handleSelectView}
          isLight={isLight}
          onToggleTheme={toggleTheme}
          currentChapterTitle="Phòng Thi THPT Quốc Gia"
        >
          <div className="toeic-page-wrap">{content}</div>
        </AppShell2026>
      )}
    </>
  );
}
