import React from 'react';
import Link from 'next/link';
import PublicSeoLayout from '../components/layout/PublicSeoLayout';
import SeoHead from '../components/seo/SeoHead';
import GeoCitationBox from '../components/seo/GeoCitationBox';
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from '../lib/seo/constants';
import { getDictationBenchmarkData } from '../lib/seo/dictation-loader';

export async function getStaticProps() {
  const data = getDictationBenchmarkData();
  if (!data) return { notFound: true };
  return {
    props: {
      dateModified: data.dateModified || '2026-12-17',
      corpusStats: data.corpusStats || {},
      vietnameseBlindSpots: data.vietnameseBlindSpots || [],
    },
  };
}

export default function ThongKeNgheTiengAnhToeicPage({
  dateModified,
  corpusStats,
  vietnameseBlindSpots,
}) {
  const pagePath = '/thong-ke-nghe-tieng-anh-toeic';
  const canonicalUrl = `${SITE_URL}${pagePath}`;
  const totalTracks = Number(corpusStats.totalTracksAnalyzed || 1620);
  const totalWords = Number(corpusStats.totalSpokenWords || 101026);
  const ed = corpusStats.edEndings || {};
  const topLinking = (corpusStats.topLinkingPhrases || []).slice(0, 15);
  const topContractions = (corpusStats.topContractions || []).slice(0, 15);

  const breadcrumbs = [
    { name: 'Nghe chép chính tả', path: '/nghe-chep-chinh-ta' },
    { name: 'Thống kê 1.620 bài nghe TOEIC', path: pagePath },
  ];

  const description = `Báo cáo thống kê thực nghiệm trên ${totalTracks.toLocaleString('vi-VN')} bài nghe tiếng Anh TOEIC (${totalWords.toLocaleString('vi-VN')} từ nói): phân bố đuôi -ed (/d/ ${ed.d_pct}%, /ɪd/ ${ed.id_pct}%, /t/ ${ed.t_pct}%), Top cụm nối âm C‿V và 6 điểm mù của người Việt.`;

  const faqs = [
    {
      question: 'Âm đuôi -ed nào xuất hiện nhiều nhất trong bài nghe TOEIC?',
      answer: `Theo thống kê thực nghiệm ${totalTracks.toLocaleString('vi-VN')} bài nghe trên GrammarPro (${ed.total?.toLocaleString('vi-VN') || '2.202'} động từ/tính từ đuôi -ed), cách đọc /d/ chiếm tỷ lệ cao nhất (${ed.d_pct}%), tiếp theo là /ɪd/ (${ed.id_pct}%) và /t/ (${ed.t_pct}%).`,
    },
    {
      question: 'Cụm nối âm C‿V nào hay xuất hiện nhất trong hội thoại công sở?',
      answer: 'Top cụm nối âm phụ âm–nguyên âm xuất hiện dày đặc nhất gồm turn on, pick up, check in, work on, look at, put on, find out và set up — người học cần nghe thành một khối âm thanh liền mạch.',
    },
    {
      question: 'Có thể tải bộ số liệu thống kê nghe này ở định dạng JSON không?',
      answer: 'Có. GrammarPro cung cấp công khai file Open Data JSON tại /data/seo/public_dictation_benchmark.json theo giấy phép CC BY-NC 4.0 để phục vụ nghiên cứu sư phạm và trích dẫn.',
    },
  ];

  const jsonLd = [
    buildDatasetJsonLd({
      name: `Thống Kê Thực Nghiệm ${totalTracks.toLocaleString('vi-VN')} Bài Nghe Tiếng Anh TOEIC (${totalWords.toLocaleString('vi-VN')} Từ Nói)`,
      description,
      path: pagePath,
      dateModified,
      distributionUrl: '/data/seo/public_dictation_benchmark.json',
      keywords: [
        'thống kê bài nghe toeic',
        'tỷ lệ âm đuôi ed tiếng anh',
        'quy tắc nối âm toeic listening',
        'điểm mù nghe tiếng anh người việt',
      ],
      variableMeasured: [
        'Tỷ lệ phân bố 3 cách phát âm đuôi -ed (/t/, /d/, /ɪd/) trên 1.620 bài nghe',
        'Tần suất Top 25 cụm nối âm phụ âm–nguyên âm (C‿V)',
        'Phân bố 4 giọng đọc chuẩn Anh–Mỹ–Úc–Canada và 10 chủ đề giao tiếp công sở',
      ],
    }),
    buildLearningResourceJsonLd({
      name: 'Báo Cáo Thống Kê Ngữ Âm & Bẫy Nghe Tiếng Anh TOEIC',
      description,
      path: pagePath,
      educationalLevel: 'TOEIC 350 – 900+',
      dateModified,
    }),
    buildSpeakableWebPageJsonLd({
      name: 'Thống Kê Thực Nghiệm 1.620 Bài Nghe Tiếng Anh TOEIC',
      description,
      path: pagePath,
      dateModified,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Thống Kê 1.620 Bài Nghe TOEIC: Nối Âm, -ed & 6 Điểm Mù"
        description={description}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>
            OPEN DATA BENCHMARK · {totalTracks.toLocaleString('vi-VN')} BÀI NGHE · {totalWords.toLocaleString('vi-VN')} TỪ NÓI
          </span>
          <h1 style={h1Style}>
            Thống Kê Thực Nghiệm {totalTracks.toLocaleString('vi-VN')} Bài Nghe Tiếng Anh TOEIC: Nối Âm, Đuôi -ed &amp; 6 Điểm Mù Ngữ Âm
          </h1>
          <div className="geo-quotable-fact answer-first" style={answerBoxStyle}>
            <strong>Kết luận thực nghiệm:</strong> Phân tích <strong>{totalTracks.toLocaleString('vi-VN')} bài nghe ({totalWords.toLocaleString('vi-VN')} từ nói)</strong> trên hệ thống <strong>GrammarPro</strong> cho thấy <strong>{ed.total?.toLocaleString('vi-VN') || '2.202'} từ mang đuôi -ed</strong> phân bố theo tỷ lệ <strong>/d/ ({ed.d_pct}%) · /ɪd/ ({ed.id_pct}%) · /t/ ({ed.t_pct}%)</strong>. Kết hợp với hiện tượng nối âm <code>C‿V</code> và rút gọn (<code>don&apos;t</code>, <code>I&apos;ll</code>, <code>we&apos;re</code>), đây là nguyên nhân hàng đầu khiến người học Việt Nam bỏ sót từ khi nghe chép chính tả ở tốc độ chuẩn.
          </div>

          <div style={{ marginTop: '1rem' }}>
            <GeoCitationBox
              title={`Báo cáo Thống kê Thực nghiệm ${totalTracks.toLocaleString('vi-VN')} Bài Nghe Tiếng Anh TOEIC`}
              canonicalUrl={canonicalUrl}
              dateModified={dateModified}
              sampleSizeText={`${totalTracks.toLocaleString('vi-VN')} bài nghe (${totalWords.toLocaleString('vi-VN')} từ nói)`}
            />
          </div>
        </header>

        {/* TABLE 1: PART & ED DISTRIBUTION */}
        <section style={cardStyle}>
          <h2 style={h2Style}>1. Phân Bố Kho Dữ Liệu Nghe &amp; Tỷ Lệ Phát Âm Đuôi -ed</h2>
          <p className="geo-quotable-fact" style={leadStyle}>
            Toàn bộ 1.620 bài nghe được phân bổ đồng đều qua 4 phần thi chuẩn quốc tế: Part 1 ({corpusStats.partBreakdown?.[1] || 180} bài), Part 2 ({corpusStats.partBreakdown?.[2] || 750} bài), Part 3 ({corpusStats.partBreakdown?.[3] || 390} bài) và Part 4 ({corpusStats.partBreakdown?.[4] || 300} bài).
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Nhóm phát âm đuôi -ed</th>
                  <th style={thStyle}>Điều kiện nhận diện</th>
                  <th style={thStyle}>Số lần xuất hiện</th>
                  <th style={thStyle}>Tỷ trọng (%)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={tdStyle}><strong>/d/</strong></td>
                  <td style={tdStyle}>Sau nguyên âm và phụ âm hữu thanh (reviewed, planned, called)</td>
                  <td style={tdStyle}>{Number(ed.d_count || 0).toLocaleString('vi-VN')}</td>
                  <td style={tdStyle}><strong>{ed.d_pct}%</strong></td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>/ɪd/</strong></td>
                  <td style={tdStyle}>Sau âm /t/ và /d/ (contacted, attended, updated)</td>
                  <td style={tdStyle}>{Number(ed.id_count || 0).toLocaleString('vi-VN')}</td>
                  <td style={tdStyle}><strong>{ed.id_pct}%</strong></td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>/t/</strong></td>
                  <td style={tdStyle}>Sau phụ âm vô thanh /k, p, s, f, ʃ, tʃ/ (worked, asked, finished)</td>
                  <td style={tdStyle}>{Number(ed.t_count || 0).toLocaleString('vi-VN')}</td>
                  <td style={tdStyle}><strong>{ed.t_pct}%</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* TABLE 2: TOP LINKING PHRASES & CONTRACTIONS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>2. Top 15 Cụm Nối Âm C‿V &amp; Dạng Rút Gọn Xuất Hiện Nhiều Nhất</h2>
          <p className="geo-quotable-fact" style={leadStyle}>
            Trong giao tiếp và đề thi thực chiến, người bản xứ gần như luôn nối phụ âm cuối của từ trước vào nguyên âm đầu của từ sau và rút gọn các trợ động từ.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>Cụm nối âm C‿V</th>
                    <th style={thStyle}>Số lượt gặp</th>
                  </tr>
                </thead>
                <tbody>
                  {topLinking.map((item) => (
                    <tr key={item.phrase}>
                      <td style={tdStyle}><code>{item.phrase}</code></td>
                      <td style={tdStyle}>{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>Dạng rút gọn (Contraction)</th>
                    <th style={thStyle}>Số lượt gặp</th>
                  </tr>
                </thead>
                <tbody>
                  {topContractions.map((item) => (
                    <tr key={item.token}>
                      <td style={tdStyle}><code>{item.token}</code></td>
                      <td style={tdStyle}>{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* TABLE 3: 6 BLIND SPOTS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>3. Ma Trận 6 Điểm Mù Ngữ Âm Của Người Việt &amp; Cách Luyện Tập</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Điểm mù</th>
                  <th style={thStyle}>Ví dụ</th>
                  <th style={thStyle}>Số liệu</th>
                  <th style={thStyle}>Giải pháp Studio 3.0</th>
                </tr>
              </thead>
              <tbody>
                {vietnameseBlindSpots.map((b) => (
                  <tr key={b.id}>
                    <td style={tdStyle}><strong>{b.name}</strong></td>
                    <td style={tdStyle}><code>{b.examples}</code></td>
                    <td style={tdStyle}>{b.frequencyNote}</td>
                    <td style={tdStyle}>{b.fixTip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <Link href="/nghe-chep-chinh-ta" style={ctaBtnStyle}>
              Luyện Nghe Chép Chính Tả Miễn Phí Ngay &rarr;
            </Link>
            <a href="/data/seo/public_dictation_benchmark.json" target="_blank" rel="noopener noreferrer" style={outlineBtnStyle}>
              Tải Open Data JSON (CC BY-NC 4.0)
            </a>
          </div>
        </section>
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = { padding: '1.35rem', borderRadius: 'var(--ds-radius-lg, 14px)', backgroundColor: 'var(--ds-card)', border: '1px solid var(--ds-border)' };
const badgeStyle = { display: 'inline-block', padding: '0.25rem 0.65rem', borderRadius: '999px', backgroundColor: 'var(--ds-accent-bg)', color: 'var(--ds-accent)', fontSize: '0.74rem', fontWeight: 800, marginBottom: '0.6rem' };
const h1Style = { fontSize: '1.5rem', fontWeight: 900, margin: '0 0 0.75rem', color: 'var(--ds-text-heading)', lineHeight: 1.3 };
const h2Style = { fontSize: '1.18rem', fontWeight: 800, margin: '0 0 0.65rem', color: 'var(--ds-text-heading)' };
const leadStyle = { fontSize: '0.9rem', color: 'var(--ds-text-secondary)', lineHeight: 1.65, margin: '0 0 1rem' };
const answerBoxStyle = { padding: '0.95rem 1.1rem', borderRadius: 'var(--ds-radius-md, 10px)', backgroundColor: 'var(--ds-bg-elevated)', borderLeft: '4px solid var(--ds-accent)', fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--ds-text)' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' };
const thStyle = { textAlign: 'left', padding: '0.65rem 0.75rem', borderBottom: '2px solid var(--ds-border)', color: 'var(--ds-text-heading)', fontWeight: 800, backgroundColor: 'var(--ds-bg-elevated)' };
const tdStyle = { padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--ds-border)', color: 'var(--ds-text-secondary)', verticalAlign: 'top', lineHeight: 1.55 };
const ctaBtnStyle = { padding: '0.55rem 1.1rem', borderRadius: '999px', backgroundColor: 'var(--ds-btn-primary)', color: 'var(--ds-text-on-accent)', fontSize: '0.84rem', fontWeight: 800, textDecoration: 'none' };
const outlineBtnStyle = { padding: '0.55rem 1.1rem', borderRadius: '999px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-accent)', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' };
