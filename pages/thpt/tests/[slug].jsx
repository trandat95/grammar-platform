import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppShell2026 from '../../../components/ui-2026/AppShell2026';
import ThptExamStudio from '../../../components/thpt/ThptExamStudio';
import useGlobalAuth from '../../../hooks/useGlobalAuth';
import usePersistentTheme from '../../../hooks/usePersistentTheme';
import useToeicEntitlement from '../../../hooks/useToeicEntitlement';
import { canAccessThptExam } from '../../../lib/thpt/thpt-access-policy';
import { ToeicBadge, ToeicButton } from '../../../components/toeic/ui';
import examsIndex from '../../../data/thpt/exams_index.json';

export default function ThptExamDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const globalAuth = useGlobalAuth();
  const { isVip, isLoading: entLoading } = useToeicEntitlement();

  const [examData, setExamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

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

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta
          name="description"
          content={`Làm bài ${meta?.title || 'Đề thi thử THPT Quốc Gia tiếng Anh'} chuẩn cấu trúc mới 2026 (40 câu, 50 phút), chấm điểm thang 10.0 và xem giải thích chi tiết 5 tầng.`}
        />
      </Head>

      <AppShell2026
        activeView="thpt"
        thptSubView="tests"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="Phòng Thi THPT Quốc Gia"
      >
        <div className="toeic-page-wrap">
          {loading ? (
            <div className="toeic-container" style={{ maxWidth: '820px', padding: '3rem 1rem', textAlign: 'center' }}>
              <div className="toeic-card" style={{ padding: '2rem' }}>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
                  Đang tải đề thi chuẩn mới 2026 (40 câu · 5 bài đọc)...
                </p>
              </div>
            </div>
          ) : !entLoading && meta && !canAccessThptExam(meta, examsIndex, isVip) ? (
            <div className="toeic-container" style={{ maxWidth: '640px', padding: '2.5rem 1rem' }}>
              <div className="toeic-card" style={{ padding: '1.75rem', textAlign: 'center', border: '1.5px solid var(--ds-warning-border)' }}>
                <div style={{ marginBottom: '0.6rem' }}>
                  <ToeicBadge variant="warning">ĐỀ THI DÀNH CHO TÀI KHOẢN VIP</ToeicBadge>
                </div>
                <h1 style={{ fontSize: '1.3rem', fontWeight: 900, margin: '0 0 0.5rem', color: 'var(--ds-text-heading)' }}>
                  {meta.title}
                </h1>
                <p style={{ fontSize: '0.88rem', color: 'var(--ds-text-secondary)', margin: '0 0 1.25rem', lineHeight: 1.6 }}>
                  Đề thi này thuộc bộ đặc quyền VIP. Đăng ký tài khoản mới để nhận ngay <strong>200 phút dùng thử VIP miễn phí</strong>, hoặc kích hoạt mã VIP để mở khóa toàn bộ 81 đề THPT, 40 đề TOEIC &amp; xuất PDF khổ A4.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <Link href="/?view=vip&source=thpt_exam" rel="nofollow">
                    <ToeicButton variant="primary">Mở khóa VIP / Dùng thử 200p &rarr;</ToeicButton>
                  </Link>
                  <Link href="/thpt">
                    <ToeicButton variant="secondary">&larr; Chọn đề miễn phí khác</ToeicButton>
                  </Link>
                </div>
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
              authToken={globalAuth.activeAuthToken || null}
              userName={globalAuth.currentUser?.name || 'Thí sinh'}
              challengeParam={router.query.challenge ? String(router.query.challenge) : null}
              isVip={isVip}
            />
          )}
        </div>
      </AppShell2026>
    </>
  );
}
