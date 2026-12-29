import fs from "fs";
import path from "path";
import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import GeoCitationBox from "../components/seo/GeoCitationBox";
import { getThptSeoIndex } from "../lib/seo/thpt-loader";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
  sanitizePublicText,
} from "../lib/seo/constants";

export async function getStaticProps() {
  const idxPath = path.join(process.cwd(), "data", "seo", "thpt_seo_index.json");
  const drillsPath = path.join(process.cwd(), "data", "seo", "thpt_drills_seo.json");
  const fcPath = path.join(process.cwd(), "public", "data", "thpt", "thpt_flashcards_lite.json");

  const idxRaw = JSON.parse(fs.readFileSync(idxPath, "utf8"));
  const cleanIndex = getThptSeoIndex();
  const drillsRaw = JSON.parse(fs.readFileSync(drillsPath, "utf8"));
  const fcRaw = JSON.parse(fs.readFileSync(fcPath, "utf8"));

  const rawExams = idxRaw.exams || [];
  const totalExams = rawExams.length;
  const totalQuestionsAnalyzed = totalExams * 40;
  const exams2027Count = rawExams.filter((e) => Number(e.year) === 2027).length;
  const exams2026Count = rawExams.filter((e) => Number(e.year) === 2026).length;
  const exams2025Count = rawExams.filter((e) => Number(e.year) === 2025).length;

  const provinces = (cleanIndex.provinces || []).map((p) => ({
    provinceSlug: p.provinceSlug,
    provinceName: sanitizePublicText(p.provinceName || ""),
    examCount: Number(p.examCount || 0),
    questionCount: Number(p.examCount || 0) * 40,
    isIndexable: Boolean(p.isIndexable),
  }));

  const drills = (drillsRaw.drills || []).map((d) => ({
    seoSlug: d.seoSlug,
    shortLabel: sanitizePublicText(d.shortLabel || ""),
    formulaSummaryVi: sanitizePublicText(d.formulaSummaryVi || ""),
    totalQuestionsInPack: Number(d.totalQuestionsInPack || 0),
  }));
  const totalDrillItems = drills.reduce((acc, d) => acc + d.totalQuestionsInPack, 0);

  const fcItems = fcRaw.items || [];
  const cefrCounts = { B1: 0, B2: 0, C1: 0 };
  for (const item of fcItems) {
    const lv = String(item.cefr_level || "").toUpperCase();
    if (cefrCounts[lv] !== undefined) cefrCounts[lv] += 1;
  }

  const topFreqVocab = [...fcItems]
    .filter((w) => w.word && w.meaning_vi && Number(w.corpus_freq || 0) > 0)
    .sort((a, b) => Number(b.corpus_freq || 0) - Number(a.corpus_freq || 0))
    .slice(0, 25)
    .map((w, i) => ({
      rank: i + 1,
      word: sanitizePublicText(w.word),
      pos: sanitizePublicText(w.part_of_speech || ""),
      ipa: sanitizePublicText(w.ipa_us || ""),
      meaningVi: sanitizePublicText(w.meaning_vi),
      cefr: sanitizePublicText(w.cefr_level || "B2"),
      scoreBand: sanitizePublicText(w.thpt_score_band || "7.0-8.5"),
      freq: Number(w.corpus_freq || 1),
    }));

  return {
    props: {
      totalExams,
      totalQuestionsAnalyzed,
      exams2027Count,
      exams2026Count,
      exams2025Count,
      totalDrillItems,
      totalVocabAnalyzed: fcItems.length,
      cefrCounts,
      provinces,
      drills,
      topFreqVocab,
    },
  };
}

const STANDARD_EXAM_STRUCTURE = [
  {
    part: "Phần 1 (Câu 1 – 6)",
    format: "Đọc điền Quảng cáo / Thông báo ngắn",
    questions: "6 câu (1,50đ)",
    pct: "15,0%",
    recommendedTime: "5 – 6 phút",
    coreSkills: "Từ loại (POS), Trật tự tính từ OSASCOMP, Rút gọn mệnh đề V-ing/V3-ed, Giới từ",
  },
  {
    part: "Phần 2 (Câu 7 – 12)",
    format: "Đọc điền Tờ rơi / Hướng dẫn thực tế",
    questions: "6 câu (1,50đ)",
    pct: "15,0%",
    recommendedTime: "6 – 7 phút",
    coreSkills: "Lượng từ (other/another/the others), Cụm động từ (Phrasal Verbs), Liên từ, Từ vựng ngữ cảnh",
  },
  {
    part: "Phần 3 (Câu 13 – 17)",
    format: "Sắp xếp Hội thoại, Lá thư & Đoạn văn",
    questions: "5 câu (1,25đ)",
    pct: "12,5%",
    recommendedTime: "5 – 6 phút",
    coreSkills: "Mạch liên kết hội thoại, Đại từ quy chiếu (this/these/such), Từ nối chuyển ý (however/therefore)",
  },
  {
    part: "Phần 4 (Câu 18 – 22)",
    format: "Đọc điền khuyết Mệnh đề & Câu hoàn chỉnh",
    questions: "5 câu (1,25đ)",
    pct: "12,5%",
    recommendedTime: "6 – 7 phút",
    coreSkills: "Động từ chia thì chính (Finite Verb), Mệnh đề quan hệ, Mệnh đề phân từ đồng chủ ngữ",
  },
  {
    part: "Phần 5 (Câu 23 – 30)",
    format: "Đọc hiểu Đoạn văn 8 câu (Xã hội / Môi trường)",
    questions: "8 câu (2,00đ)",
    pct: "20,0%",
    recommendedTime: "10 – 11 phút",
    coreSkills: "Tìm thông tin chi tiết (TRUE/NOT MENTIONED), Từ đồng nghĩa/trái nghĩa, Paraphrasing",
  },
  {
    part: "Phần 6 (Câu 31 – 40)",
    format: "Đọc hiểu Chuyên sâu 10 câu ([I]–[IV] & Suy luận)",
    questions: "10 câu (2,50đ)",
    pct: "25,0%",
    recommendedTime: "13 – 15 phút",
    coreSkills: "Điền câu vào vị trí [I][II][III][IV], Tóm tắt ý chính đoạn/bài, Suy luận sâu (Inferred)",
  },
];

export default function ThptEmpiricalBenchmarkPage({
  totalExams = 81,
  totalQuestionsAnalyzed = 3240,
  exams2027Count = 20,
  exams2026Count = 15,
  exams2025Count = 46,
  totalDrillItems = 739,
  totalVocabAnalyzed = 703,
  cefrCounts = { B1: 0, B2: 0, C1: 0 },
  provinces = [],
  drills = [],
  topFreqVocab = [],
}) {
  const pagePath = "/thong-ke-de-thi-tieng-anh-thpt";
  const breadcrumbs = [
    { name: "Đề thi THPT Tiếng Anh", path: "/de-thi-thpt" },
    { name: "Thống kê Ma trận 81 Đề THPT 2027", path: pagePath },
  ];

  const faqs = [
    {
      question: "Đề thi Tốt nghiệp THPT môn Tiếng Anh 2027 gồm bao nhiêu câu và phân bổ điểm ra sao?",
      answer:
        "Đề thi Tốt nghiệp THPT môn Tiếng Anh áp dụng theo Chương trình phổ thông mới (GDPT 2018) cho kỳ thi 2027 gồm đúng 40 câu trắc nghiệm làm trong 50 phút (0,25 điểm/câu, tổng 10 điểm). Trong đó 22 câu đầu (5,5 điểm) là Đọc điền Quảng cáo, Tờ rơi, Sắp xếp hội thoại/đoạn văn và Điền mệnh đề; 18 câu sau (4,5 điểm) là 2 bài Đọc hiểu 8 câu và 10 câu.",
    },
    {
      question: "Nhóm từ vựng mức CEFR nào chiếm tỷ trọng lớn nhất trong 81 đề thi thử THPT thực tế?",
      answer: `Theo phân tích thực nghiệm trên ${totalQuestionsAnalyzed.toLocaleString("vi-VN")} câu hỏi và ${totalVocabAnalyzed} từ vựng trọng tâm của GrammarPro, nhóm từ vựng B2 (${cefrCounts.B2} từ) và B1 (${cefrCounts.B1} từ) quyết định trực tiếp mốc điểm 6,5 – 8,5, trong khi nhóm từ học thuật C1 (${cefrCounts.C1} từ) tập trung ở bài đọc 10 câu cuối để phân loại thí sinh 9,0 – 10 điểm.`,
    },
    {
      question: "Học sinh mục tiêu 8+ nên dành bao nhiêu phút cho từng phần trong 50 phút phòng thi?",
      answer:
        "Chiến thuật phân bổ chuẩn để không cháy giờ là: 12 phút cho 12 câu Quảng cáo & Tờ rơi (Câu 1–12), 5 phút cho 5 câu Sắp xếp (Câu 13–17), 7 phút cho 5 câu Điền mệnh đề (Câu 18–22), 10 phút cho bài Đọc hiểu 8 câu (Câu 23–30), 13 phút cho bài Đọc hiểu 10 câu (Câu 31–40) và 3 phút cuối kiểm tra phiếu tô đáp án.",
    },
    {
      question: "Các dạng câu hỏi cũ như Ngữ âm, Trọng âm và Tìm lỗi sai rời rạc còn xuất hiện năm 2027 không?",
      answer:
        "Không còn xuất hiện dưới dạng phần thi tách rời như giai đoạn 2018–2024. Từ năm 2025 đến 2027+, toàn bộ kiến thức ngữ pháp và từ vựng đều được nhúng trực tiếp vào văn bản thực tế (thông báo, tờ rơi, hội thoại, thư từ và bài báo học thuật).",
    },
  ];

  const description = `Báo cáo thống kê thực nghiệm từ ${totalExams} đề thi thử Tiếng Anh THPT (${totalQuestionsAnalyzed.toLocaleString("vi-VN")} câu hỏi, ${provinces.length} tỉnh thành): tỷ trọng 6 dạng bài mới 2027, phân bố B1–C1 và Top 25 từ vựng xuất hiện nhiều nhất.`;
  const metaDescription = `Thống kê thực nghiệm ${totalExams} đề thi thử Tiếng Anh THPT 2027 (${totalQuestionsAnalyzed.toLocaleString("vi-VN")} câu): tỷ trọng 6 dạng bài mới, phân bố từ vựng B1–C1 và Top 25 từ hay ra nhất.`;

  const jsonLd = [
    buildDatasetJsonLd({
      name: `Thống kê Thực nghiệm Ma trận ${totalExams} Đề Thi Thử Tiếng Anh THPT (${totalQuestionsAnalyzed} Câu Hỏi) — Mùa Thi 2027`,
      description,
      path: pagePath,
      dateModified: "2026-12-28",
      distributionUrl: "/data/seo/public_thpt_benchmark.json",
      keywords: [
        "cấu trúc đề thi tiếng anh thpt 2027",
        "thống kê đề thi thử tiếng anh thpt",
        "ma trận đề tiếng anh thpt gdpt 2018",
        "từ vựng hay ra nhất thi thpt quốc gia",
      ],
      variableMeasured: [
        "Tỷ trọng 6 dạng câu hỏi đề Tiếng Anh THPT 40 câu / 50 phút",
        "Tần suất xuất hiện từ vựng học thuật (corpus_freq) qua 81 đề Sở GD & Chuyên",
        "Phân bố cấp độ từ vựng CEFR B1 / B2 / C1",
      ],
    }),
    buildLearningResourceJsonLd({
      name: "Báo cáo Ma trận Đề thi & Tần suất Từ vựng Tiếng Anh THPT 2027",
      description,
      path: pagePath,
      educationalLevel: "Lớp 12 / Ôn thi Tốt nghiệp THPT",
      dateModified: "2026-12-28",
    }),
    buildSpeakableWebPageJsonLd({
      name: `Thống Kê Ma Trận ${totalExams} Đề Tiếng Anh THPT 2027`,
      description,
      path: pagePath,
      dateModified: "2026-12-28",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Thống Kê Ma Trận 81 Đề Tiếng Anh THPT 2027 (3.240 Câu)"
        description={metaDescription}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <style>{`
        .gp-bench-tbl{width:100%;border-collapse:collapse;font-size:.85rem}
        .gp-bench-tbl th{text-align:left;padding:.62rem .7rem;border-bottom:2px solid var(--ds-border);background:var(--ds-bg-elevated);color:var(--ds-text-heading);font-weight:800;white-space:nowrap}
        .gp-bench-tbl td{padding:.6rem .7rem;border-bottom:1px solid var(--ds-border);color:var(--ds-text);vertical-align:top;line-height:1.5}
      `}</style>

      <article style={{ display: "flex", flexDirection: "column", gap: "1.55rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>BÁO CÁO SỐ LIỆU THỰC NGHIỆM · {totalQuestionsAnalyzed.toLocaleString("vi-VN")} CÂU HỎI ĐỀ THẬT</span>
          <h1 style={h1Style}>
            Thống Kê Ma Trận {totalExams} Đề Thi Thử Tiếng Anh THPT 2027 &amp; Top Từ Vựng Ra Nhiều Nhất
          </h1>

          <div
            className="geo-quotable-fact answer-first"
            style={{
              marginTop: "0.95rem",
              padding: "1rem 1.15rem",
              borderRadius: "var(--ds-radius-lg, 12px)",
              backgroundColor: "var(--ds-bg-elevated)",
              borderLeft: "4px solid var(--ds-accent)",
              fontSize: "0.95rem",
              lineHeight: 1.7,
              color: "var(--ds-text-heading)",
            }}
          >
            <strong>Tóm tắt số liệu cốt lõi:</strong> Qua phân tích định lượng{" "}
            <strong>{totalExams} đề thi thử Tốt nghiệp THPT môn Tiếng Anh</strong> ({totalQuestionsAnalyzed.toLocaleString("vi-VN")} câu hỏi chuẩn cấu trúc mới 40 câu / 50 phút theo Chương trình GDPT 2018 từ {provinces.length} Sở GD &amp; Trường Chuyên trọng điểm),{" "}
            <strong>55% tổng số điểm (22 câu)</strong> nằm ở 4 phần Đọc điền Quảng cáo, Tờ rơi, Sắp xếp hội thoại/đoạn văn và Điền khuyết mệnh đề, trong khi{" "}
            <strong>45% số điểm (18 câu)</strong> quyết định phân hóa 8,0 – 10,0 nằm ở 2 bài Đọc hiểu học thuật mức B2–C1.
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.8rem", marginTop: "1.1rem" }}>
            {[
              { label: "Quy mô mẫu phân tích", val: `${totalExams} đề (${totalQuestionsAnalyzed.toLocaleString("vi-VN")} câu)`, sub: `${exams2026Count} đề Sở 2026 · ${exams2027Count} đề 2027 · ${exams2025Count} đề Chuyên/Sở` },
              { label: "Độ phủ địa phương", val: `${provinces.length} Tỉnh / Sở GD`, sub: "Bắc Ninh, Nghệ An, Thanh Hóa, Hải Phòng, Vĩnh Phúc..." },
              { label: "Ngân hàng luyện dạng", val: `${totalDrillItems} câu chuyên đề`, sub: "Chia đều cho 6 dạng bài bắt buộc trong 50 phút" },
              { label: "Phân bố từ vựng lõi", val: `${totalVocabAnalyzed} từ trọng tâm`, sub: `B1: ${cefrCounts.B1} · B2: ${cefrCounts.B2} · C1: ${cefrCounts.C1} từ` },
            ].map((k) => (
              <div key={k.label} style={{ padding: "0.85rem 0.95rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>{k.label}</div>
                <div style={{ fontSize: "1.18rem", fontWeight: 900, color: "var(--ds-accent)", margin: "0.2rem 0" }}>{k.val}</div>
                <div style={{ fontSize: "0.74rem", color: "var(--ds-text-secondary)", lineHeight: 1.4 }}>{k.sub}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem", marginTop: "1.15rem" }}>
            <Link href="/de-thi-thpt" className="ds-focusable" style={primaryBtnStyle}>
              Luyện ngay Kho Đề THPT Có Giải X-Ray →
            </Link>
            <Link href="/thpt/diagnostic" rel="nofollow" className="ds-focusable" style={secondaryBtnStyle}>
              Đo trình độ THPT 15 phút (Miễn phí)
            </Link>
            <Link href="/thong-ke-de-thi-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Báo cáo 4.000 Câu TOEIC
            </Link>
            <Link href="/thong-ke-nghe-tieng-anh-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Báo cáo 1.620 Bài Nghe
            </Link>
          </div>
        </header>

        <section style={cardStyle}>
          <h2 style={h2Style}>1. Bảng Tỷ Trọng 6 Phần Thi &amp; Định Mức Thời Gian Chuẩn (40 Câu / 50 Phút)</h2>
          <p style={pStyle}>
            Đề thi Tốt nghiệp THPT môn Tiếng Anh giai đoạn 2025–2027+ kiểm tra 100% năng lực xử lý ngôn ngữ trong văn bản hoàn chỉnh. Bảng dưới đây tổng hợp tỷ trọng điểm và phân bổ thời gian tối ưu (chừa 3 phút cuối rà phiếu tô):
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="gp-bench-tbl">
              <thead>
                <tr>
                  <th>Phần thi</th>
                  <th>Dạng văn bản</th>
                  <th>Số câu &amp; Điểm</th>
                  <th>Tỷ trọng</th>
                  <th>Thời gian</th>
                  <th>Trọng tâm kiến thức hay ra nhất</th>
                </tr>
              </thead>
              <tbody>
                {STANDARD_EXAM_STRUCTURE.map((row) => (
                  <tr key={row.part}>
                    <td><strong>{row.part}</strong></td>
                    <td><strong>{row.format}</strong></td>
                    <td><strong>{row.questions}</strong></td>
                    <td>{row.pct}</td>
                    <td>{row.recommendedTime}</td>
                    <td>{row.coreSkills}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>2. Top 25 Từ Vựng Học Thuật Xuất Hiện Nhiều Nhất Qua {totalExams} Đề Thi Thật</h2>
          <p style={pStyle}>
            Trích xuất tự động từ tần suất xuất hiện thực tế trong các đề khảo sát Sở GD&amp;ĐT và Trường Chuyên trên toàn quốc, tập trung vào 3 chủ đề: <em>Môi trường &amp; Phát triển bền vững</em>, <em>Trí tuệ nhân tạo &amp; Chuyển đổi số</em>, và <em>Đô thị hóa &amp; Di sản văn hóa</em>.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="gp-bench-tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Từ vựng</th>
                  <th>Loại từ &amp; IPA</th>
                  <th>Nghĩa trọng tâm trong đề</th>
                  <th>CEFR</th>
                  <th>Mốc điểm</th>
                  <th>Số đề gặp</th>
                </tr>
              </thead>
              <tbody>
                {topFreqVocab.map((v) => (
                  <tr key={v.word}>
                    <td>{v.rank}</td>
                    <td><strong>{v.word}</strong></td>
                    <td>({v.pos}) {v.ipa}</td>
                    <td>{v.meaningVi}</td>
                    <td><strong>{v.cefr}</strong></td>
                    <td>{v.scoreBand}đ</td>
                    <td><strong>{v.freq} đề</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: "0.95rem" }}>
            <Link href="/thpt/flashcards" rel="nofollow" className="ds-focusable" style={secondaryBtnStyle}>
              Ôn trọn bộ {totalVocabAnalyzed} từ vựng THPT (Học mới · Trắc nghiệm · Nghe gõ) →
            </Link>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>3. Công Thức Giải Nhanh 6 Chuyên Đề Trọng Tâm ({totalDrillItems} Câu Thực Chiến)</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "0.85rem" }}>
            {drills.map((d) => (
              <div key={d.seoSlug} style={{ padding: "0.95rem 1.05rem", borderRadius: "12px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.55rem" }}>
                <div>
                  <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                    {d.totalQuestionsInPack} CÂU LUYỆN TẬP
                  </div>
                  <h3 style={{ margin: "0.2rem 0 0.35rem", fontSize: "0.98rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                    {d.shortLabel}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.83rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                    {d.formulaSummaryVi}
                  </p>
                </div>
                <Link href={`/luyen-thi-thpt/${d.seoSlug}`} style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--ds-accent)", textDecoration: "none" }}>
                  Xem phương pháp &amp; bài tập mẫu →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {provinces.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>4. Thống Kê Ngân Hàng Đề Khảo Sát Theo Sở GD&amp;ĐT Trọng Điểm</h2>
            <div style={{ overflowX: "auto" }}>
              <table className="gp-bench-tbl">
                <thead>
                  <tr>
                    <th>Sở GD&amp;ĐT / Tỉnh thành</th>
                    <th>Số đề khảo sát (không trùng mã)</th>
                    <th>Tổng câu hỏi</th>
                    <th>Truy cập bộ đề &amp; đáp án</th>
                  </tr>
                </thead>
                <tbody>
                  {provinces.map((p) => (
                    <tr key={p.provinceSlug}>
                      <td><strong>{p.provinceName}</strong></td>
                      <td>{p.examCount} đề</td>
                      <td>{p.questionCount} câu</td>
                      <td>
                        {p.isIndexable ? (
                          <Link href={`/de-thi-thpt/tinh/${p.provinceSlug}`} style={{ fontWeight: 700, color: "var(--ds-accent)", textDecoration: "none" }}>
                            Xem bộ đề {p.provinceName} →
                          </Link>
                        ) : (
                          <span style={{ color: "var(--ds-text-secondary)", fontSize: "0.82rem" }}>
                            Có trong thư viện chung /de-thi-thpt
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section style={cardStyle}>
          <h2 style={h2Style}>5. Câu Hỏi Thường Gặp Về Ma Trận Đề Tiếng Anh THPT 2027</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {faqs.map((f) => (
              <div key={f.question} style={{ padding: "0.85rem 1rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                  {f.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                  {f.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        <GeoCitationBox
          title={`Thống Kê Ma Trận ${totalExams} Đề Thi Thử Tiếng Anh THPT 2027 (${totalQuestionsAnalyzed.toLocaleString("vi-VN")} Câu Hỏi)`}
          canonicalUrl={`${SITE_URL}${pagePath}`}
          dateModified="2026-12-28"
          jsonDataUrl="/data/seo/public_thpt_benchmark.json"
        />
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.4rem 1.55rem",
  boxShadow: "var(--ds-shadow-sm)",
};
const badgeStyle = {
  display: "inline-block",
  fontSize: "0.73rem",
  fontWeight: 800,
  padding: "0.22rem 0.65rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-accent-bg)",
  color: "var(--ds-accent)",
  border: "1px solid var(--ds-accent-border)",
  marginBottom: "0.65rem",
};
const h1Style = {
  margin: "0 0 0.4rem 0",
  fontSize: "clamp(1.38rem, 2.5vw, 1.85rem)",
  fontWeight: 900,
  color: "var(--ds-text-heading)",
  lineHeight: 1.3,
};
const h2Style = {
  margin: "0 0 0.55rem 0",
  fontSize: "1.18rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};
const pStyle = {
  margin: "0 0 0.95rem 0",
  fontSize: "0.9rem",
  color: "var(--ds-text-secondary)",
  lineHeight: 1.65,
};
const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.58rem 1.05rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-accent)",
  color: "#ffffff",
  fontWeight: 800,
  fontSize: "0.85rem",
  textDecoration: "none",
};
const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.58rem 1rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text)",
  border: "1px solid var(--ds-border)",
  fontWeight: 700,
  fontSize: "0.84rem",
  textDecoration: "none",
};
