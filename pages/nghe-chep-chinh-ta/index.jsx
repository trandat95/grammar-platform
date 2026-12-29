import React, { useState } from 'react';
import Link from 'next/link';
import PublicSeoLayout from '../../components/layout/PublicSeoLayout';
import SeoHead from '../../components/seo/SeoHead';
import DictationStudio from '../../components/toeic/DictationStudio';
import ListeningEarCheckWidget from '../../components/seo/ListeningEarCheckWidget';
import KitIcon from '../../components/ui-2026/KitIcon';
import {
  SITE_URL,
  SITE_NAME,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from '../../lib/seo/constants';
import {
  getDictationSeoIndex,
  getCoreDictationSection,
  getDictationBenchmarkData,
} from '../../lib/seo/dictation-loader';

export async function getStaticProps() {
  const indexData = getDictationSeoIndex();
  const beginnerShard = getCoreDictationSection('cho-nguoi-moi-bat-dau');
  const part1Shard = getCoreDictationSection('part-1');
  const part2Shard = getCoreDictationSection('part-2');
  const part3Shard = getCoreDictationSection('part-3');
  const part4Shard = getCoreDictationSection('part-4');
  const benchmark = getDictationBenchmarkData();

  return {
    props: {
      dateModified: indexData?.dateModified || '2026-12-17',
      corpusStats: indexData?.corpusStats || {},
      topics: indexData?.topics || [],
      blindSpots: benchmark?.vietnameseBlindSpots || [],
      playlists: {
        'cho-nguoi-moi-bat-dau': (beginnerShard?.tracks || []).slice(0, 6),
        'part-1': (part1Shard?.tracks || []).slice(0, 6),
        'part-2': (part2Shard?.tracks || []).slice(0, 6),
        'part-3': (part3Shard?.tracks || []).slice(0, 5),
        'part-4': (part4Shard?.tracks || []).slice(0, 5),
      },
    },
  };
}

const QUICK_TABS = [
  { id: 'cho-nguoi-moi-bat-dau', label: 'Mất gốc A1–A2', diff: 'easy', speed: 0.85 },
  { id: 'part-1', label: 'Part 1 Mô tả tranh', diff: 'standard', speed: 1.0 },
  { id: 'part-2', label: 'Part 2 Hỏi – Đáp', diff: 'standard', speed: 1.0 },
  { id: 'part-3', label: 'Part 3 Hội thoại', diff: 'standard', speed: 1.0 },
  { id: 'part-4', label: 'Part 4 Bài nói ngắn', diff: 'standard', speed: 1.0 },
];

export default function NgheChepChinhTaHubPage({
  dateModified,
  corpusStats,
  topics,
  blindSpots,
  playlists,
}) {
  const [activeTab, setActiveTab] = useState('cho-nguoi-moi-bat-dau');
  const [recommendedSpeed, setRecommendedSpeed] = useState(null);
  const [seoDoneCount, setSeoDoneCount] = useState(0);

  const curTabMeta = QUICK_TABS.find((t) => t.id === activeTab) || QUICK_TABS[0];
  const activeTracks = playlists[activeTab] || [];

  const totalTracks = Number(corpusStats.totalTracksAnalyzed || 1620);
  const totalWords = Number(corpusStats.totalSpokenWords || 101026);
  const pagePath = '/nghe-chep-chinh-ta';
  const canonicalUrl = `${SITE_URL}${pagePath}`;
  const breadcrumbs = [{ name: 'Nghe chép chính tả tiếng Anh', path: pagePath }];

  const description = `Luyện nghe chép chính tả tiếng Anh & TOEIC miễn phí trên ${totalTracks.toLocaleString('vi-VN')} bài nghe chuẩn hóa: gõ điền từ có chấm từng ký tự, nghe chậm 0.75×, chẩn đoán 6 điểm mù và luyện nhại Shadowing.`;

  const faqs = [
    {
      question: 'Nghe chép chính tả tiếng Anh (Dictation) là gì và có hiệu quả với người mất gốc không?',
      answer:
        'Nghe chép chính tả là phương pháp nghe từng câu ngắn rồi gõ lại chính xác những gì bạn nghe được. Khi đối chiếu ngay từng chữ cái sai, não bộ nhận ra các âm mình hay bỏ sót (như đuôi -ed, -s, nối âm), giúp người mất gốc tăng khả năng nghe hiểu rõ rệt chỉ sau 2–4 tuần.',
    },
    {
      question: 'Mỗi ngày nên luyện nghe chép chính tả bao nhiêu phút?',
      answer:
        'Bạn chỉ cần 15–20 phút mỗi ngày (hoàn thành 3–5 bài ngắn) nhưng đều đặn. Tại GrammarPro, bạn nên nghe ở tốc độ 1.0× trước, bí chỗ nào mới bấm 0.75× Chậm, sau khi hoàn thành hãy bật chế độ Luyện nhại Shadowing để đọc to theo.',
    },
    {
      question: 'Nên luyện Nghe chép chính tả theo Part 1–4 hay theo Chủ đề giao tiếp?',
      answer:
        'Nếu mục tiêu là thi TOEIC, bạn nên đi theo lộ trình từ Part 1 (câu đơn ngắn) → Part 2 (phản xạ hỏi đáp) → Part 3 & Part 4 (hội thoại và bài nói dài). Nếu mục tiêu là giao tiếp công sở, hãy chọn 10 chủ đề thực tế như Văn phòng, Tuyển dụng, Du lịch & Sân bay.',
    },
    {
      question: 'Trang Nghe chép chính tả trên GrammarPro có miễn phí hoàn toàn không?',
      answer:
        'Có. Tất cả các bộ bài mẫu theo trình độ A1–A2, Part 1–4 và 10 chủ đề trên chuyên mục này đều mở miễn phí 100% không cần đăng nhập. Khi muốn luyện sâu hơn, bạn có thể mở tiếp 162 bài Test 01 miễn phí trong Phòng Lab TOEIC.',
    },
  ];

  const softwareAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${canonicalUrl}#app`,
    name: `Phòng Luyện Nghe Chép Chính Tả Tiếng Anh ${SITE_NAME}`,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    url: canonicalUrl,
    inLanguage: 'vi',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'VND',
    },
    provider: { '@id': `${SITE_URL}/#organization` },
  };

  const howToJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Phương pháp Nghe chép chính tả 5 bước chuẩn khoa học',
    description: 'Quy trình 5 bước luyện nghe chép chính tả giúp khắc phục 6 điểm mù phát âm của người Việt.',
    step: [
      { '@type': 'HowToStep', position: 1, name: 'Nghe tổng quát 1 lượt (1.0×)', text: 'Nghe trọn bài ở tốc độ chuẩn để nắm ngữ cảnh và giọng nói.' },
      { '@type': 'HowToStep', position: 2, name: 'Nghe từng câu & gõ điền từ', text: 'Gõ từ nghe được; hệ thống tự động soi lỗi từng ký tự nếu gõ sai.' },
      { '@type': 'HowToStep', position: 3, name: 'Dùng Slow-Mo 0.75× đúng chỗ bí', text: 'Chỉ làm chậm 0.75× ở câu có nối âm hoặc âm đuôi khó nghe.' },
      { '@type': 'HowToStep', position: 4, name: 'Soi Connected-Speech X-Ray', text: 'Bấm nghe lại các cụm nối âm và lưu từ hay nghe nhầm kèm IPA vào Flashcard.' },
      { '@type': 'HowToStep', position: 5, name: 'Luyện nhại Shadowing 10 giây', text: 'Đọc to theo nhịp nghỉ 1.3× ngay sau khi hoàn thành bài để khóa phản xạ.' },
    ],
  };

  const jsonLd = [
    softwareAppJsonLd,
    howToJsonLd,
    buildLearningResourceJsonLd({
      name: 'Nghe Chép Chính Tả Tiếng Anh & TOEIC Miễn Phí (Studio 3.0)',
      description,
      path: pagePath,
      educationalLevel: 'A1 – C1 / TOEIC 300–900+',
      dateModified,
    }),
    buildSpeakableWebPageJsonLd({
      name: 'Nghe Chép Chính Tả Tiếng Anh Online Miễn Phí',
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
        title="Nghe Chép Chính Tả Tiếng Anh Online Miễn Phí | GrammarPro"
        description={description}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* HERO + ANSWER-FIRST CAPSULE */}
        <header style={cardStyle}>
          <span style={badgeStyle}>
            PHÒNG LAB NGHE CHÉP CHÍNH TẢ 3.0 · MIỄN PHÍ KHÔNG CẦN ĐĂNG NHẬP
          </span>
          <h1 style={h1Style}>
            Nghe Chép Chính Tả Tiếng Anh Online Miễn Phí (Studio 3.0)
          </h1>
          <div className="geo-quotable-fact answer-first" style={answerBoxStyle}>
            <strong>Tóm tắt nhanh:</strong> Trên <strong>GrammarPro</strong>, bạn có thể luyện <strong>nghe chép chính tả tiếng Anh</strong> trực tiếp ngay dưới đây mà không cần tạo tài khoản. Phân tích thực nghiệm từ <strong>{totalTracks.toLocaleString('vi-VN')} bài nghe ({totalWords.toLocaleString('vi-VN')} từ nói)</strong> cho thấy người Việt mất nhiều điểm nhất ở <strong>âm đuôi -ed</strong> ({corpusStats.edEndings?.total?.toLocaleString('vi-VN') || '2.202'} lượt xuất hiện) và <strong>nối âm C‿V</strong> — cả hai đều được hệ thống soi lỗi đến từng ký tự và cho phép nghe chậm 0.75× chỉ với 1 chạm.
          </div>

          {/* QUICK PLAYLIST SWITCHER FOR 5-SECOND INSTANT PLAY */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '1rem' }}>
            {QUICK_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    minHeight: '38px',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '999px',
                    border: `1px solid ${active ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                    backgroundColor: active ? 'var(--ds-accent)' : 'var(--ds-bg-elevated)',
                    color: active ? 'var(--ds-text-on-accent)' : 'var(--ds-text)',
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* INTERACTIVE STUDIO 3.0 */}
        <section aria-label="Công cụ nghe chép chính tả trực tuyến">
          <DictationStudio
            key={`${activeTab}-${recommendedSpeed || curTabMeta.speed}`}
            studioMode="seo"
            sectionSlug={activeTab}
            sampleTracks={activeTracks}
            defaultDifficulty={curTabMeta.diff}
            defaultSpeed={recommendedSpeed || curTabMeta.speed}
            onTrackComplete={(_, __, updatedMap) => {
              setSeoDoneCount(Object.keys(updatedMap || {}).length);
            }}
          />

          {/* SEAMLESS CONVERSION BRIDGE TO FULL 1,620 TRACKS */}
          <div style={bridgeStyle}>
            <div>
              <strong style={{ fontSize: '0.94rem', color: 'var(--ds-text-heading)' }}>
                {seoDoneCount > 0
                  ? `Tuyệt vời! Bạn vừa hoàn thành ${seoDoneCount} bài mẫu miễn phí.`
                  : 'Muốn luyện trọn bộ 162 bài Test 01 miễn phí & kho 1.620 bài đầy đủ?'}
              </strong>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--ds-text-secondary)' }}>
                Chuyển sang Phòng Lab TOEIC đầy đủ để lưu tiến độ liên tục, mở khóa bộ lọc Part 1–4 và đồng bộ từ vựng nghe nhầm sang Flashcard FSRS.
              </p>
            </div>
            <Link href="/toeic/dictation" rel="nofollow" style={ctaBtnStyle}>
              Mở Phòng Lab 1.620 Bài &rarr;
            </Link>
          </div>
        </section>

        {/* 60-SECOND LISTENING EAR-CHECK */}
        <section aria-label="Kiểm tra tai nghe 60 giây">
          <ListeningEarCheckWidget onApplyRecommendedSpeed={(spd) => setRecommendedSpeed(spd)} />
        </section>

        {/* DIRECTORY: 5 CORE LEVELS/PARTS + 10 TOPICS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Chọn Lộ Trình Nghe Chép Chính Tả Phù Hợp Với Bạn</h2>
          <p className="geo-quotable-fact" style={leadStyle}>
            GrammarPro chia kho <strong>{totalTracks.toLocaleString('vi-VN')} bài nghe</strong> thành <strong>5 lộ trình theo trình độ/Part</strong> và <strong>10 chủ đề công sở – đời sống</strong>. Người mới bắt đầu nên đi từ bộ A1–A2 hoặc Part 1 trước khi chuyển sang hội thoại nhiều giọng nói ở Part 3.
          </p>

          <div style={gridStyle}>
            {[
              { href: '/nghe-chep-chinh-ta/cho-nguoi-moi-bat-dau', title: 'Cho Người Mới (A1–A2)', desc: 'Câu ngắn 12–28 từ, mặc định 0.85× và chế độ Dễ.' },
              { href: '/nghe-chep-chinh-ta/part-1', title: 'Part 1 — Mô Tả Tranh', desc: `${corpusStats.partBreakdown?.[1] || 180} bài · Động từ V-ing & bị động.` },
              { href: '/nghe-chep-chinh-ta/part-2', title: 'Part 2 — Hỏi Đáp Nhanh', desc: `${corpusStats.partBreakdown?.[2] || 750} bài · Wh-questions & bẫy đồng âm.` },
              { href: '/nghe-chep-chinh-ta/part-3', title: 'Part 3 — Hội Thoại Công Sở', desc: `${corpusStats.partBreakdown?.[3] || 390} bài · Đổi giọng Nam/Nữ tách bạch.` },
              { href: '/nghe-chep-chinh-ta/part-4', title: 'Part 4 — Bài Nói Ngắn', desc: `${corpusStats.partBreakdown?.[4] || 300} bài · Thông báo, tin nhắn, diễn văn.` },
            ].map((item) => (
              <Link key={item.href} href={item.href} style={tileLinkStyle}>
                <strong style={{ color: 'var(--ds-accent)', fontSize: '0.92rem' }}>{item.title}</strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5 }}>{item.desc}</span>
              </Link>
            ))}
          </div>

          <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '1.25rem 0 0.65rem', color: 'var(--ds-text-heading)' }}>
            10 Chủ Đề Nghe Giao Tiếp &amp; Công Sở Thực Tế
          </h3>
          <div style={gridStyle}>
            {topics.map((t) => (
              <Link key={t.slug} href={`/nghe-chep-chinh-ta/chu-de/${t.slug}`} style={tileLinkStyle}>
                <strong style={{ color: 'var(--ds-text-heading)', fontSize: '0.88rem' }}>{t.title}</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--ds-text-muted)' }}>
                  {t.totalCorpusTracks} bài trong kho · {t.sampleCount} bài mẫu miễn phí
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* TABLE 1: 6 VIETNAMESE ACOUSTIC BLIND SPOTS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>6 Điểm Mù Khiến Người Việt Nghe Mãi Không Ra Chữ</h2>
          <p className="geo-quotable-fact" style={leadStyle}>
            Dữ liệu bóc tách trên <strong>{totalWords.toLocaleString('vi-VN')} từ nói</strong> tại GrammarPro chỉ ra rằng 80% lỗi gõ sai của người học Việt Nam không xuất phát từ thiếu từ vựng, mà từ 6 hiện tượng biến âm tự nhiên trong tiếng Anh nói nhanh.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Điểm mù ngữ âm</th>
                  <th style={thStyle}>Ví dụ thực tế</th>
                  <th style={thStyle}>Tần suất trong 1.620 bài</th>
                  <th style={thStyle}>Cách khắc phục nhanh</th>
                </tr>
              </thead>
              <tbody>
                {blindSpots.map((b) => (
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
          <div style={{ marginTop: '0.9rem' }}>
            <Link href="/thong-ke-nghe-tieng-anh-toeic" style={{ color: 'var(--ds-accent)', fontWeight: 700, fontSize: '0.86rem', textDecoration: 'none' }}>
              Xem Báo cáo Thống kê Thực nghiệm 1.620 Bài Nghe &amp; Tải Open Data JSON &rarr;
            </Link>
          </div>
        </section>

        {/* TABLE 2: 5-STEP METHOD */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Quy Trình Nghe Chép Chính Tả 5 Bước Đạt Hiệu Quả Cao Nhất</h2>
          <p className="geo-quotable-fact" style={leadStyle}>
            Thay vì chép mù một đoạn dài 60 giây dễ gây nản, phương pháp 5 bước kết hợp giữa nghe tốc độ thực, soi lỗi ký tự và nhại Shadowing giúp bạn khóa chặt cả kỹ năng nghe lẫn phát âm trong chưa tới 10 phút mỗi bài.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Bước</th>
                  <th style={thStyle}>Thao tác trên Studio 3.0</th>
                  <th style={thStyle}>Mục tiêu sư phạm</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={tdStyle}><strong>1. Nghe tổng quát</strong></td>
                  <td style={tdStyle}>Bấm <em>Nghe cả bài</em> ở tốc độ <code>1.0×</code></td>
                  <td style={tdStyle}>Làm quen ngữ điệu tự nhiên của giọng Mỹ/Anh/Úc.</td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>2. Gõ điền từ &amp; Soi lỗi</strong></td>
                  <td style={tdStyle}>Gõ vào ô trống, nhấn <code>Space</code>/<code>Enter</code> để chấm</td>
                  <td style={tdStyle}>Phát hiện chính xác ký tự bị thiếu hoặc nhầm nguyên âm.</td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>3. Slow-Mo đúng chỗ bí</strong></td>
                  <td style={tdStyle}>Bấm <code>0.75× Chậm</code> (<code>Shift+Space</code>)</td>
                  <td style={tdStyle}>Tách bạch âm đuôi <code>-ed</code> và cụm nối âm <code>C‿V</code>.</td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>4. Lưu từ nghe nhầm</strong></td>
                  <td style={tdStyle}>Bấm <em>+ Lưu tất cả vào Flashcard SRS</em></td>
                  <td style={tdStyle}>Ôn lại từ hay nghe sai kèm phiên âm IPA US theo lịch FSRS.</td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>5. Luyện nhại Shadowing</strong></td>
                  <td style={tdStyle}>Bật <em>Luyện nhại Shadowing</em> sau khi xong bài</td>
                  <td style={tdStyle}>Đọc to theo nhịp nghỉ 1.3× để biến nghe thụ động thành phản xạ nói.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Câu Hỏi Thường Gặp Về Nghe Chép Chính Tả</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {faqs.map((f, idx) => (
              <div key={idx} style={{ padding: '0.85rem 1rem', borderRadius: '10px', backgroundColor: 'var(--ds-bg-elevated)', border: '1px solid var(--ds-border)' }}>
                <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                  {f.question}
                </h3>
                <p style={{ margin: '0.4rem 0 0', fontSize: '0.86rem', color: 'var(--ds-text-secondary)', lineHeight: 1.6 }}>
                  {f.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  padding: '1.35rem',
  borderRadius: 'var(--ds-radius-lg, 14px)',
  backgroundColor: 'var(--ds-card)',
  border: '1px solid var(--ds-border)',
};
const badgeStyle = {
  display: 'inline-block',
  padding: '0.25rem 0.65rem',
  borderRadius: '999px',
  backgroundColor: 'var(--ds-accent-bg)',
  color: 'var(--ds-accent)',
  fontSize: '0.74rem',
  fontWeight: 800,
  marginBottom: '0.6rem',
};
const h1Style = { fontSize: '1.55rem', fontWeight: 900, margin: '0 0 0.75rem', color: 'var(--ds-text-heading)', lineHeight: 1.3 };
const h2Style = { fontSize: '1.2rem', fontWeight: 800, margin: '0 0 0.65rem', color: 'var(--ds-text-heading)' };
const leadStyle = { fontSize: '0.9rem', color: 'var(--ds-text-secondary)', lineHeight: 1.65, margin: '0 0 1rem' };
const answerBoxStyle = {
  padding: '0.95rem 1.1rem',
  borderRadius: 'var(--ds-radius-md, 10px)',
  backgroundColor: 'var(--ds-bg-elevated)',
  borderLeft: '4px solid var(--ds-accent)',
  fontSize: '0.92rem',
  lineHeight: 1.65,
  color: 'var(--ds-text)',
};
const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
  gap: '0.75rem',
};
const tileLinkStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.3rem',
  padding: '0.9rem 1rem',
  borderRadius: '10px',
  border: '1px solid var(--ds-border)',
  backgroundColor: 'var(--ds-bg-elevated)',
  textDecoration: 'none',
};
const bridgeStyle = {
  padding: '1rem 1.15rem',
  borderRadius: '12px',
  border: '1px solid var(--ds-accent)',
  backgroundColor: 'var(--ds-accent-bg)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '0.75rem',
};
const ctaBtnStyle = {
  padding: '0.55rem 1.1rem',
  borderRadius: '999px',
  backgroundColor: 'var(--ds-btn-primary)',
  color: 'var(--ds-text-on-accent)',
  fontSize: '0.84rem',
  fontWeight: 800,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
};
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' };
const thStyle = { textAlign: 'left', padding: '0.65rem 0.75rem', borderBottom: '2px solid var(--ds-border)', color: 'var(--ds-text-heading)', fontWeight: 800, backgroundColor: 'var(--ds-bg-elevated)' };
const tdStyle = { padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--ds-border)', color: 'var(--ds-text-secondary)', verticalAlign: 'top', lineHeight: 1.55 };
