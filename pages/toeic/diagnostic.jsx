import React, { useState } from 'react';
import Head from 'next/head';
import AppShell2026 from '../../components/ui-2026/AppShell2026';
import ToeicDiagnosticSession from '../../components/toeic/ToeicDiagnosticSession';
import useGlobalAuth from '../../hooks/useGlobalAuth';
import usePersistentTheme from '../../hooks/usePersistentTheme';

export default function ToeicDiagnosticPage() {
  const globalAuth = useGlobalAuth();
  const { isLight, toggleTheme } = usePersistentTheme(true);

  const handleSelectView = (v) => {
    if (v === 'toeic') {
      if (typeof window !== 'undefined' && window.location.pathname !== '/toeic') {
        window.location.href = '/toeic';
      }
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.href = v === 'dashboard' ? '/' : `/?view=${v}`;
    }
  };

  const uid = globalAuth.currentUser?.id || 'guest';

  return (
    <>
      <Head>
        <title>Kiểm Tra Trình Độ Tiếng Anh &amp; TOEIC Miễn Phí (AI IRT 3PL) | GrammarPro</title>
        <meta
          name="description"
          content="Làm bài kiểm tra năng lực ngữ pháp và TOEIC thích ứng 3 chặng miễn phí không cần đăng nhập — trả ngay band điểm và Bản đồ Lỗi sai Error DNA tại GrammarPro."
        />
        <link rel="canonical" href="https://grammarpro.io.vn/toeic/diagnostic" />
        <meta key="og:title" property="og:title" content="Kiểm Tra Trình Độ Tiếng Anh & TOEIC Miễn Phí (AI IRT 3PL) | GrammarPro" />
        <meta
          key="og:description"
          property="og:description"
          content="Đánh giá năng lực ngữ pháp & TOEIC miễn phí không cần đăng nhập theo mô hình IRT 3PL & Bản đồ Lỗi sai Error DNA."
        />
        <meta key="og:url" property="og:url" content="https://grammarpro.io.vn/toeic/diagnostic" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LearningResource",
              name: "Kiểm Tra Trình Độ Tiếng Anh & TOEIC Thích Ứng AI IRT 3PL",
              description: "Bài kiểm tra đầu vào thích ứng miễn phí giúp xác định band điểm và bản đồ lỗ hổng ngữ pháp cá nhân.",
              url: "https://grammarpro.io.vn/toeic/diagnostic",
              inLanguage: "vi",
              isAccessibleForFree: true,
              educationalLevel: "Beginner to Advanced",
            }),
          }}
        />
      </Head>

      <AppShell2026
        activeView="toeic"
        toeicSubView="diagnostic"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="TOEIC AI Diagnostic Test"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container">
            {/* BACK LINK */}
            <div style={{ marginBottom: '1rem' }}>
              <a
                href="/toeic"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--ds-accent)',
                  textDecoration: 'none'
                }}
              >
                <span>&larr; Quay lại TOEIC Hub</span>
              </a>
            </div>

            <h1 style={{ margin: '0 0 0.75rem', fontSize: '1.35rem', fontWeight: 900, color: 'var(--ds-text-heading)' }}>
              Kiểm Tra Trình Độ Tiếng Anh &amp; TOEIC Thích Ứng Miễn Phí (AI IRT 3PL)
            </h1>

            <ToeicDiagnosticSession
              userId={uid}
              targetScore={650}
              onFinish={(res) => {
                if (typeof window !== 'undefined') {
                  try {
                    localStorage.setItem(`toeic_diagnostic_${uid}`, JSON.stringify(res));
                  } catch (e) {}
                }
              }}
            />
          </div>
        </div>
      </AppShell2026>
    </>
  );
}
