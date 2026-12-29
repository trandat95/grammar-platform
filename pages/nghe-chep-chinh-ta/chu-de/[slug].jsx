import React, { useState } from 'react';
import Link from 'next/link';
import PublicSeoLayout from '../../../components/layout/PublicSeoLayout';
import SeoHead from '../../../components/seo/SeoHead';
import DictationStudio from '../../../components/toeic/DictationStudio';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from '../../../lib/seo/constants';
import {
  getAllDictationTopicSlugs,
  getDictationTopicShard,
  getDictationSeoIndex,
} from '../../../lib/seo/dictation-loader';

export async function getStaticPaths() {
  const slugs = getAllDictationTopicSlugs();
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: 'blocking',
  };
}

export async function getStaticProps({ params }) {
  const slug = String(params?.slug || '');
  const shard = getDictationTopicShard(slug);
  if (!shard) return { notFound: true };
  const idx = getDictationSeoIndex();
  const otherTopics = (idx?.topics || []).filter((t) => t.slug !== slug).slice(0, 6);

  return {
    props: {
      shard,
      otherTopics,
    },
    revalidate: 86400,
  };
}

export default function DictationTopicPage({ shard, otherTopics }) {
  const [doneCount, setDoneCount] = useState(0);
  const pagePath = `/nghe-chep-chinh-ta/chu-de/${shard.slug}`;
  const breadcrumbs = [
    { name: 'Nghe chép chính tả', path: '/nghe-chep-chinh-ta' },
    { name: shard.title, path: pagePath },
  ];

  const description = `Luyện nghe chép chính tả tiếng Anh chủ đề ${shard.title} miễn phí: ${shard.shortDesc} Gồm ${shard.sampleCount} bài mẫu tương tác kèm phiên âm IPA US và chấm từng ký tự.`;

  const faqs = [
    {
      question: `Bộ nghe chép chủ đề ${shard.title} phù hợp với ai?`,
      answer: `Phù hợp với người học tiếng Anh giao tiếp công sở và thí sinh TOEIC muốn làm quen từ vựng thực tế thuộc nhóm ${shard.title} (${shard.totalCorpusTracks} bài trong kho dữ liệu GrammarPro).`,
    },
    {
      question: 'Làm sao ghi nhớ nhanh từ vựng chuyên ngành sau khi nghe chép?',
      answer: 'Mỗi từ bạn gõ sai hoặc xin gợi ý đều được gom vào Sổ Từ Hay Nghe Nhầm kèm phiên âm IPA US. Hãy bấm "+ Lưu tất cả vào Flashcard SRS" để hệ thống nhắc ôn tự động.',
    },
  ];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `Nghe Chép Chính Tả Tiếng Anh Chủ Đề ${shard.title}`,
      description,
      path: pagePath,
      educationalLevel: 'A2 – C1 / Giao tiếp Công sở & TOEIC',
      dateModified: shard.dateModified || '2026-12-17',
    }),
    buildSpeakableWebPageJsonLd({
      name: `Nghe Chép Chính Tả Chủ Đề ${shard.title}`,
      description,
      path: pagePath,
      dateModified: shard.dateModified || '2026-12-17',
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`Nghe Chép Chủ Đề ${shard.title} | GrammarPro`}
        description={description}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>
            CHỦ ĐỀ GIAO TIẾP &amp; TOEIC · {shard.totalCorpusTracks} BÀI TRONG KHO
          </span>
          <h1 style={h1Style}>
            Nghe Chép Chính Tả Tiếng Anh Chủ Đề {shard.title} (Miễn Phí)
          </h1>
          <div className="geo-quotable-fact answer-first" style={answerBoxStyle}>
            <strong>Trọng tâm chủ đề:</strong> {shard.shortDesc} Bộ bài luyện dưới đây trích lọc <strong>{shard.sampleCount} tình huống tiêu biểu</strong> từ tổng số <strong>{shard.totalCorpusTracks} bài</strong> thuộc chủ đề {shard.title} trên GrammarPro, giúp bạn làm chủ cả câu đơn (Part 1–2) lẫn hội thoại/bài nói dài (Part 3–4).
          </div>
        </header>

        <section aria-label="Phòng luyện nghe chép theo chủ đề">
          <DictationStudio
            studioMode="seo"
            sectionSlug={`topic_${shard.slug}`}
            sampleTracks={shard.tracks || []}
            onTrackComplete={(_, __, updated) => setDoneCount(Object.keys(updated || {}).length)}
          />

          <div style={bridgeStyle}>
            <div>
              <strong style={{ fontSize: '0.94rem', color: 'var(--ds-text-heading)' }}>
                {doneCount > 0
                  ? `Hoàn thành ${doneCount}/${shard.sampleCount} bài mẫu chủ đề ${shard.title}!`
                  : `Khám phá trọn bộ 1.620 bài nghe trong Phòng Lab TOEIC`}
              </strong>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--ds-text-secondary)' }}>
                Mở miễn phí toàn bộ Test 01 (54 bài/bộ đề) hoặc nâng cấp VIP để mở khóa đủ 30 bộ đề chuẩn.
              </p>
            </div>
            <Link href="/toeic/dictation" rel="nofollow" style={ctaBtnStyle}>
              Mở Phòng Lab Đầy Đủ &rarr;
            </Link>
          </div>
        </section>

        {/* TABLE 1: CORE VOCAB WITH IPA */}
        {Array.isArray(shard.coreVocab) && shard.coreVocab.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Bảng Từ Vựng Cốt Lõi Chủ Đề {shard.title} (Kèm IPA US)</h2>
            <p className="geo-quotable-fact" style={leadStyle}>
              Các từ khóa dưới đây xuất hiện trực tiếp trong các bài nghe chủ đề {shard.title}. Bấm vào từng từ có liên kết để xem giải thích chuyên sâu, ví dụ song ngữ và thẻ Flashcard 3D.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>Từ vựng</th>
                    <th style={thStyle}>Từ loại</th>
                    <th style={thStyle}>Phiên âm IPA US</th>
                    <th style={thStyle}>Nghĩa tiếng Việt</th>
                  </tr>
                </thead>
                <tbody>
                  {shard.coreVocab.map((v) => (
                    <tr key={v.word}>
                      <td style={tdStyle}>
                        {v.isVocabIndexable && v.vocabSlug ? (
                          <Link href={`/tu-vung-toeic/${v.vocabSlug}`} style={{ color: 'var(--ds-accent)', fontWeight: 700, textDecoration: 'none' }}>
                            {v.word}
                          </Link>
                        ) : (
                          <strong>{v.word}</strong>
                        )}
                      </td>
                      <td style={tdStyle}>{v.pos || '—'}</td>
                      <td style={tdStyle}><code>{v.ipa}</code></td>
                      <td style={tdStyle}>{v.meaning_vi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TABLE 2: GRAMMAR & OTHER TOPICS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Ngữ Pháp Trọng Tâm &amp; Chủ Đề Liên Quan</h2>
          <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Chủ điểm ngữ pháp hay gặp</th>
                  <th style={thStyle}>Liên kết học ngay</th>
                </tr>
              </thead>
              <tbody>
                {(shard.grammarLinks || []).map((g) => (
                  <tr key={g.slug}>
                    <td style={tdStyle}><strong>{g.label}</strong></td>
                    <td style={tdStyle}>
                      <Link href={`/ngu-phap/${g.slug}`} style={{ color: 'var(--ds-accent)', fontWeight: 700, textDecoration: 'none' }}>
                        Xem bài giảng &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 style={{ fontSize: '0.96rem', fontWeight: 800, margin: '0 0 0.6rem', color: 'var(--ds-text-heading)' }}>
            Luyện Thêm Các Chủ Đề Khác
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {otherTopics.map((ot) => (
              <Link key={ot.slug} href={`/nghe-chep-chinh-ta/chu-de/${ot.slug}`} style={pillLinkStyle}>
                {ot.title}
              </Link>
            ))}
            <Link href="/nghe-chep-chinh-ta" style={pillLinkStyle}>
              &larr; Tất cả lộ trình Nghe chép
            </Link>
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
const bridgeStyle = { padding: '1rem 1.15rem', borderRadius: '12px', border: '1px solid var(--ds-accent)', backgroundColor: 'var(--ds-accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' };
const ctaBtnStyle = { padding: '0.55rem 1.1rem', borderRadius: '999px', backgroundColor: 'var(--ds-btn-primary)', color: 'var(--ds-text-on-accent)', fontSize: '0.84rem', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' };
const thStyle = { textAlign: 'left', padding: '0.65rem 0.75rem', borderBottom: '2px solid var(--ds-border)', color: 'var(--ds-text-heading)', fontWeight: 800, backgroundColor: 'var(--ds-bg-elevated)' };
const tdStyle = { padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--ds-border)', color: 'var(--ds-text-secondary)', verticalAlign: 'top', lineHeight: 1.55 };
const pillLinkStyle = { padding: '0.38rem 0.8rem', borderRadius: '999px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-accent)', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none' };
