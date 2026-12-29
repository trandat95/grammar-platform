import React, { useState } from 'react';
import Link from 'next/link';
import PublicSeoLayout from '../../components/layout/PublicSeoLayout';
import SeoHead from '../../components/seo/SeoHead';
import DictationStudio from '../../components/toeic/DictationStudio';
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from '../../lib/seo/constants';
import {
  CORE_DICTATION_SECTIONS,
  getCoreDictationSection,
} from '../../lib/seo/dictation-loader';

const SECTION_EDITORIAL = {
  'cho-nguoi-moi-bat-dau': {
    seoTitle: 'Nghe Chép Chính Tả Cho Người Mới Bắt Đầu (A1–A2)',
    h1: 'Nghe Chép Chính Tả Tiếng Anh Cho Người Mới Bắt Đầu (Mất Gốc A1–A2)',
    badge: 'LỘ TRÌNH NỀN TẢNG A1–A2 · MẶC ĐỊNH TỐC ĐỘ 0.85× & CHẾ ĐỘ DỄ',
    level: 'Beginner (A1–A2)',
    defaultDiff: 'easy',
    defaultSpeed: 0.85,
    answerFirst:
      'Bộ bài nghe chép chính tả cho người mất gốc tại GrammarPro tuyển chọn các câu ngắn 12–28 từ, mặc định làm chậm 0.85× và giữ sẵn 55% từ mỏ neo để bạn làm quen nhịp đọc tự nhiên mà không bị ngợp.',
    strategyTitle: 'Chiến Thuật 14 Ngày Lấy Lại Gốc Nghe Chép Từ Con Số 0',
    strategyLead:
      'Người mới bắt đầu thường thất bại vì chọn ngay bài nghe dài 1 phút hoặc hội thoại tốc độ cao. Với các câu đơn dưới 28 từ, bạn chỉ cần tập trung vào 3 nhóm âm nền tảng: động từ hành động V-ing, giới từ chỉ vị trí và danh từ quen thuộc nơi công sở.',
    traps: [
      { trap: 'Nhầm thì Hiện tại Tiếp diễn (is + V-ing)', example: 'carrying, working, turning', tip: 'Nghe rõ âm /ɪŋ/ ở cuối động từ mô tả hành động đang diễn ra.' },
      { trap: 'Bỏ sót mạo từ & giới từ ngắn', example: 'into a, onto a, on a', tip: 'Các từ nối a, an, in, on, into thường đọc lướt nhanh nối vào danh từ sau.' },
      { trap: 'Âm đuôi số nhiều /s/ & /z/', example: 'supplies, steps, tables', tip: 'Chú ý âm gió nhẹ cuối danh từ khi câu có "some" hoặc động từ "are".' },
    ],
    grammarLinks: [
      { slug: 'thi-hien-tai-tiep-dien', label: 'Thì Hiện tại Tiếp diễn (S + am/is/are + V-ing)' },
      { slug: 'gioi-tu', label: 'Giới từ chỉ vị trí & phương hướng (in, on, at, into)' },
    ],
    faqs: [
      {
        question: 'Mất gốc tiếng Anh hoàn toàn có luyện nghe chép chính tả được không?',
        answer: 'Hoàn toàn được. Bạn hãy bắt đầu với bộ câu ngắn 12–28 từ ở tốc độ 0.85× và chế độ Cơ bản (chỉ điền 2–3 từ khóa mỗi câu), sau 7 ngày mới tăng lên 1.0×.',
      },
      {
        question: 'Gõ sai chính tả liên tục thì phải làm sao?',
        answer: 'Hệ thống sẽ tô rõ ký tự sai từ lần thử thứ 2 và chẩn đoán điểm mù âm vị. Bạn có thể bấm Alt+H để mở gợi ý 1 chữ cái và lưu ngay từ đó vào Flashcard IPA để ôn lại.',
      },
    ],
  },
  'part-1': {
    seoTitle: 'Nghe Chép Chính Tả TOEIC Part 1 Mô Tả Tranh',
    h1: 'Nghe Chép Chính Tả TOEIC Part 1 — Mô Tả Tranh (Miễn Phí)',
    badge: 'TOEIC PART 1 · 180 BÀI MÔ TẢ TRANH · 4 ĐÁP ÁN (A)–(D)',
    level: 'TOEIC 350 – 650+',
    defaultDiff: 'standard',
    defaultSpeed: 1.0,
    answerFirst:
      'Nghe chép chính tả Part 1 giúp bạn làm chủ 100% cấu trúc câu mô tả hành động và trạng thái (S + is/are + V-ing, S + is/are + being + V3/ed, S + has/have been + V3/ed). Dữ liệu 180 bài Part 1 trên GrammarPro cho thấy chỉ cần nghe chắc động từ chính và danh từ tân ngữ là loại được 3 đáp án nhiễu.',
    strategyTitle: '4 Bẫy Kinh Điển Trong Nghe Chép TOEIC Part 1',
    strategyLead:
      'Mỗi bài Part 1 gồm 4 câu ngắn (A), (B), (C), (D) đọc nối tiếp nhau với khoảng nghỉ 0,8 giây. Người học hay mất điểm khi không phân biệt được bị động đang diễn ra (is being + V3) với bị động trạng thái (has been + V3 / is + V3).',
    traps: [
      { trap: 'Bị động tiếp diễn vs Chủ động', example: 'is being placed vs is placing', tip: 'Nghe kỹ chữ "being" — nếu có "being", chủ ngữ là đồ vật đang được tác động.' },
      { trap: 'Động từ gần âm mô tả tư thế', example: 'leaning, reaching, holding, carrying', tip: 'Nhóm động từ tay/chân xuất hiện lặp lại rất cao trong 180 bài Part 1.' },
      { trap: 'Bẫy vật – người trong tranh', example: 'Some people are... vs Merchandise is...', tip: 'Chốt ngay danh từ chủ ngữ ở 2 từ đầu câu để loại đáp án sai đối tượng.' },
    ],
    grammarLinks: [
      { slug: 'quy-tac-chuyen-cau-chu-dong-sang-cau-bi-dong', label: 'Câu bị động (Passive Voice: be + being + V3/ed)' },
      { slug: 'thi-hien-tai-tiep-dien', label: 'Thì Hiện tại Tiếp diễn mô tả hành động' },
    ],
    faqs: [
      {
        question: 'Luyện nghe chép Part 1 bao nhiêu bài là đủ để đạt 6/6 câu trong đề thi?',
        answer: 'Chỉ cần luyện chép kỹ 25–30 bài Part 1 (khoảng 100–120 câu mô tả tranh), bạn sẽ thuộc gần như toàn bộ động từ và giới từ vị trí hay ra nhất trong đề thi thật.',
      },
      {
        question: 'Tại sao Part 1 có nhiều câu dùng "has been + V3/ed"?',
        answer: 'Đây là cấu trúc mô tả trạng thái kết quả ở tranh chỉ có đồ vật (VD: Umbrellas have been unfolded — Những chiếc ô đã được mở sẵn).',
      },
    ],
  },
  'part-2': {
    seoTitle: 'Nghe Chép Chính Tả TOEIC Part 2 Hỏi Đáp Nhanh',
    h1: 'Nghe Chép Chính Tả TOEIC Part 2 — Hỏi Đáp Nhanh (Miễn Phí)',
    badge: 'TOEIC PART 2 · 750 BÀI HỎI ĐÁP · PHẢN XẠ 3 TỪ ĐẦU CÂU',
    level: 'TOEIC 450 – 750+',
    defaultDiff: 'standard',
    defaultSpeed: 1.0,
    answerFirst:
      'Với 750 bài nghe Part 2 trên GrammarPro, nghe chép chính tả là cách nhanh nhất để rèn phản xạ bắt 3 từ đầu câu hỏi (Who, Where, When, Why, How, Did/Will/Have) và nhận diện bẫy lặp từ – đồng âm vốn chiếm tới 40% đáp án nhiễu trong đề thi.',
    strategyTitle: 'Ma Trận Chiến Thuật Nghe Chép TOEIC Part 2',
    strategyLead:
      'Part 2 không có chữ in trên đề thi thật và tốc độ đọc câu hỏi lẫn 3 đáp án (A), (B), (C) rất nhanh. Khi chép lại trọn bộ câu hỏi + 3 lựa chọn, bạn sẽ nhìn rõ quy luật bẫy từ đồng âm (copy/coffee, right/write) và kiểu trả lời gián tiếp ("I haven’t checked yet", "Ask Ms. Lee").',
    traps: [
      { trap: 'Bẫy từ đồng âm / gần âm', example: 'dining / dinner, perform / performance', tip: 'Đừng chọn đáp án chỉ vì nghe thấy từ lặp lại y hệt hoặc gần âm với câu hỏi.' },
      { trap: 'Câu hỏi Wh- trả lời bằng Yes/No', example: 'Where...? -> (B) Yes, it was...', tip: 'Câu hỏi có từ để hỏi Wh- KHÔNG BAO GIỜ trả lời bằng Yes hoặc No.' },
      { trap: 'Câu trả lời gián tiếp (Indirect Answer)', example: 'Who is in charge? -> Let me check the schedule.', tip: 'Đáp án đúng thường né trả lời thẳng hoặc chuyển trách nhiệm sang người/tài liệu khác.' },
    ],
    grammarLinks: [
      { slug: 'phan-loai-cau-va-cac-loai-cau', label: 'Câu hỏi đuôi & Các loại câu hỏi (Tag/Negative Questions)' },
      { slug: 'dong-tu', label: 'Câu đề nghị & yêu cầu với Modal Verbs' },
    ],
    faqs: [
      {
        question: 'Làm sao để không bị lỡ nhịp khi nghe câu hỏi Part 2?',
        answer: 'Tập trung toàn bộ sự chú ý vào 3 từ đầu tiên của câu hỏi để xác định loại câu hỏi (Wh- hay Yes/No), sau đó dùng chế độ "Chép trọn câu" trên Studio 3.0 để rèn trí nhớ ngắn hạn.',
      },
      {
        question: 'Vì sao đáp án đúng trong Part 2 thường nghe rất "lạc đề"?',
        answer: 'Trong đề thi chuẩn hiện đại, khoảng 30–35% câu Part 2 dùng câu trả lời gián tiếp (hỏi lại, báo chưa biết, hoặc đề xuất phương án thay thế) để kiểm tra khả năng hiểu ngữ cảnh thực tế.',
      },
    ],
  },
  'part-3': {
    seoTitle: 'Nghe Chép Chính Tả TOEIC Part 3 Hội Thoại Công Sở',
    h1: 'Nghe Chép Chính Tả TOEIC Part 3 — Hội Thoại Công Sở (Miễn Phí)',
    badge: 'TOEIC PART 3 · 390 HỘI THOẠI 2–3 NGƯỜI · ĐỔI GIỌNG NAM/NỮ',
    level: 'TOEIC 550 – 850+',
    defaultDiff: 'standard',
    defaultSpeed: 1.0,
    answerFirst:
      'Kho 390 bài hội thoại Part 3 trên GrammarPro hiển thị theo giao diện Dialogue Chat Script tách riêng từng lượt nói của Man và Woman (kèm tự động tách giọng Nam/Nữ). Luyện chép từng lượt thoại giúp bạn bắt kịp tốc độ chuyển ý và nắm vững các cụm từ paraphrase nơi công sở.',
    strategyTitle: 'Kỹ Thuật Nghe Chép Hội Thoại Nhiều Người Nói (Part 3)',
    strategyLead:
      'Khó khăn lớn nhất ở Part 3 là nhịp chuyển lượt nhanh giữa 2 hoặc 3 nhân vật (Man 1, Woman 1, Man 2) kèm thông tin gây nhiễu tự sửa lại ("Actually, let’s move it to Friday"). Studio 3.0 cho phép bạn bấm nghe riêng từng lượt thoại hoặc bật chế độ Focus 1 câu để xử lý gọn từng câu trước khi nghe cả đoạn.',
    traps: [
      { trap: 'Thông tin bị đính chính ở lượt sau', example: 'However / Actually / On second thought...', tip: 'Luôn nghe hết câu phản hồi của người thứ hai trước khi chốt đáp án.' },
      { trap: 'Paraphrase từ khóa giữa bài nói và câu hỏi', example: 'postpone -> delay, budget -> financial plan', tip: 'Lưu ngay các cặp từ đồng nghĩa công sở vào Flashcard FSRS sau mỗi bài.' },
      { trap: 'Đa giọng Anh – Mỹ – Úc – Canada', example: '54 bài có nhãn giọng GB / AU / CA gốc', tip: 'Thử đổi giọng US sang UK/AU trong Cài đặt Lab để quen tai cả 4 giọng chuẩn thi thật.' },
    ],
    grammarLinks: [
      { slug: 'menh-de-chi-dieu-kien', label: 'Câu điều kiện trong đàm phán công việc' },
      { slug: 'thi-hien-tai-hoan-thanh', label: 'Thì Hiện tại Hoàn thành (cập nhật tiến độ)' },
    ],
    faqs: [
      {
        question: 'Nên luyện Part 3 theo kiểu Điền từ khuyết hay Chép cả bài?',
        answer: 'Bạn nên làm Điền từ khuyết ở chế độ Chuẩn đề trước để nắm cấu trúc hội thoại, sau đó chuyển sang "Nghe mù từng câu" ở phần Cài đặt Lab để ép tai nghe trọn 100% câu.',
      },
      {
        question: 'Hội thoại 3 người nói có khó hơn 2 người nói không?',
        answer: 'Có, vì bạn phải theo dõi thêm vai trò của người thứ ba. Giao diện Dialogue Chat Script trên GrammarPro đánh màu riêng cho Man 1, Woman 1, Man 2/Woman 2 để bạn phân biệt rõ ai đang nói câu nào.',
      },
    ],
  },
  'part-4': {
    seoTitle: 'Nghe Chép Chính Tả TOEIC Part 4 Bài Nói Ngắn',
    h1: 'Nghe Chép Chính Tả TOEIC Part 4 — Bài Nói Ngắn (Miễn Phí)',
    badge: 'TOEIC PART 4 · 300 BÀI NÓI ĐỘC THOẠI · CHIA DÒNG 01–08 CHỐNG NGÁN',
    level: 'TOEIC 600 – 900+',
    defaultDiff: 'standard',
    defaultSpeed: 1.0,
    answerFirst:
      '300 bài độc thoại Part 4 (thông báo sân bay, tin nhắn thoại, quảng cáo, giới thiệu diễn giả) được GrammarPro tách thành từng dòng đánh số 01, 02, 03... giúp xóa bỏ cảm giác "bức tường chữ" và tăng tốc độ chép chính tả đoạn văn dài lên gấp 2 lần.',
    strategyTitle: 'Giải Mã Cấu Trúc 6 Dạng Bài Độc Thoại Part 4',
    strategyLead:
      'Khác với Part 3, Part 4 chỉ có 1 người nói liên tục từ 45–60 giây với mật độ thông tin dày đặc (ngày giờ, mã số, lý do thay đổi, hành động tiếp theo). Câu đầu tiên của bài nói luôn chứa mục đích/ngữ cảnh chính, trong khi 2 câu cuối thường chứa yêu cầu hành động cho người nghe.',
    traps: [
      { trap: 'Tin nhắn thoại & hướng dẫn gọi lại', example: 'You have reached..., Please call me at...', tip: 'Nghe kỹ tên người gọi, lý do gọi và hành động yêu cầu ở cuối tin nhắn.' },
      { trap: 'Thông báo thay đổi lịch trình / địa điểm', example: 'due to..., instead of..., has been moved to...', tip: 'Chú ý cụm giới từ nguyên nhân (due to, because of) và mốc thời gian mới.' },
      { trap: 'Nối âm & cụm danh từ ghép dài', example: 'annual seminar, board of directors, customer service', tip: 'Dùng Connected-Speech X-Ray cuối bài để bấm nghe chậm từng cụm danh từ dài.' },
    ],
    grammarLinks: [
      { slug: 'lien-tu', label: 'Liên từ & Giới từ chỉ nguyên nhân (because of, due to)' },
      { slug: 'menh-de-quan-he', label: 'Mệnh đề quan hệ trong bài giới thiệu diễn giả' },
    ],
    faqs: [
      {
        question: 'Tại sao nghe Part 4 hay bị hụt hơi ở nửa sau bài nói?',
        answer: 'Do bạn cố dịch từng chữ ở nửa đầu trong khi người nói đã chuyển ý. Hãy bật chế độ "1 câu (Focus)" trong Cài đặt Lab để xử lý dứt điểm từng câu theo đúng mạch bài.',
      },
      {
        question: 'Luyện Shadowing Part 4 có lợi ích gì cho giao tiếp và Speaking?',
        answer: 'Bài nói Part 4 là mẫu thuyết trình và thông báo công sở cực chuẩn. Nhại theo Shadowing 10s giúp bạn cải thiện rõ rệt ngữ điệu nhấn trọng âm câu và khả năng nói liền mạch.',
      },
    ],
  },
};

export async function getStaticPaths() {
  return {
    paths: CORE_DICTATION_SECTIONS.map((slug) => ({ params: { sectionSlug: slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const slug = String(params?.sectionSlug || '');
  const shard = getCoreDictationSection(slug);
  if (!shard) return { notFound: true };

  return {
    props: {
      sectionSlug: slug,
      shard,
    },
  };
}

export default function CoreDictationSectionPage({ sectionSlug, shard }) {
  const meta = SECTION_EDITORIAL[sectionSlug] || SECTION_EDITORIAL['part-1'];
  const [doneCount, setDoneCount] = useState(0);

  const pagePath = `/nghe-chep-chinh-ta/${sectionSlug}`;
  const breadcrumbs = [
    { name: 'Nghe chép chính tả', path: '/nghe-chep-chinh-ta' },
    { name: shard.title, path: pagePath },
  ];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: meta.seoTitle,
      description: meta.answerFirst,
      path: pagePath,
      educationalLevel: meta.level,
      dateModified: shard.dateModified || '2026-12-17',
    }),
    buildSpeakableWebPageJsonLd({
      name: meta.seoTitle,
      description: meta.answerFirst,
      path: pagePath,
      dateModified: shard.dateModified || '2026-12-17',
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(meta.faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`${meta.seoTitle} | GrammarPro`}
        description={meta.answerFirst}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>{meta.badge}</span>
          <h1 style={h1Style}>{meta.h1}</h1>
          <div className="geo-quotable-fact answer-first" style={answerBoxStyle}>
            <strong>Tóm tắt trọng tâm:</strong> {meta.answerFirst}
          </div>
        </header>

        <section aria-label="Phòng luyện nghe chép trực tuyến">
          <DictationStudio
            studioMode="seo"
            sectionSlug={sectionSlug}
            sampleTracks={shard.tracks || []}
            defaultDifficulty={meta.defaultDiff}
            defaultSpeed={meta.defaultSpeed}
            onTrackComplete={(_, __, updated) => setDoneCount(Object.keys(updated || {}).length)}
          />

          <div style={bridgeStyle}>
            <div>
              <strong style={{ fontSize: '0.94rem', color: 'var(--ds-text-heading)' }}>
                {doneCount > 0
                  ? `Bạn đã xong ${doneCount}/${shard.sampleCount} bài mẫu!`
                  : `Muốn luyện thêm ${shard.totalCorpusTracks} bài trong kho đầy đủ?`}
              </strong>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--ds-text-secondary)' }}>
                Mở Phòng Lab TOEIC để luyện tiếp Test 01 miễn phí (54 bài) và trọn bộ 1.620 bài nghe có bộ lọc theo Part.
              </p>
            </div>
            <Link href="/toeic/dictation" rel="nofollow" style={ctaBtnStyle}>
              Vào Phòng Lab Đầy Đủ &rarr;
            </Link>
          </div>
        </section>

        {/* STRATEGY + TABLE 1: TRAPS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>{meta.strategyTitle}</h2>
          <p className="geo-quotable-fact" style={leadStyle}>{meta.strategyLead}</p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Loại bẫy đặc trưng</th>
                  <th style={thStyle}>Ví dụ thực tế</th>
                  <th style={thStyle}>Mẹo nhận diện nhanh</th>
                </tr>
              </thead>
              <tbody>
                {meta.traps.map((tr, i) => (
                  <tr key={i}>
                    <td style={tdStyle}><strong>{tr.trap}</strong></td>
                    <td style={tdStyle}><code>{tr.example}</code></td>
                    <td style={tdStyle}>{tr.tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* TABLE 2: CORE VOCAB WITH IPA */}
        {Array.isArray(shard.coreVocab) && shard.coreVocab.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Từ Vựng Trọng Tâm &amp; Phiên Âm IPA US Trong Bộ Bài Này</h2>
            <p className="geo-quotable-fact" style={leadStyle}>
              Nắm chắc mặt chữ và phiên âm IPA của {shard.coreVocab.length} từ khóa dưới đây giúp bạn giảm ngay lỗi sai chính tả khi gõ tốc độ cao và tăng tốc độ nhận diện âm thanh.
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

        {/* CROSS LINKS + FAQ */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Ngữ Pháp Bổ Trợ &amp; Lộ Trình Kế Tiếp</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.15rem' }}>
            {meta.grammarLinks.map((g) => (
              <Link key={g.slug} href={`/ngu-phap/${g.slug}`} style={pillLinkStyle}>
                {g.label} &rarr;
              </Link>
            ))}
            <Link href="/nghe-chep-chinh-ta" style={pillLinkStyle}>
              &larr; Quay lại Trang chủ Nghe Chép Chính Tả
            </Link>
          </div>

          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.75rem', color: 'var(--ds-text-heading)' }}>
            Câu Hỏi Thường Gặp
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {meta.faqs.map((f, idx) => (
              <div key={idx} style={{ padding: '0.85rem 1rem', borderRadius: '10px', backgroundColor: 'var(--ds-bg-elevated)', border: '1px solid var(--ds-border)' }}>
                <strong style={{ fontSize: '0.92rem', color: 'var(--ds-text-heading)' }}>{f.question}</strong>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.85rem', color: 'var(--ds-text-secondary)', lineHeight: 1.6 }}>{f.answer}</p>
              </div>
            ))}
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
const pillLinkStyle = { padding: '0.42rem 0.85rem', borderRadius: '999px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-accent)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' };
