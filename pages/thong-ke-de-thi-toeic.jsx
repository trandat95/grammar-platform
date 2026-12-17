import fs from "fs";
import path from "path";
import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import GeoCitationBox from "../components/seo/GeoCitationBox";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../lib/seo/constants";

export async function getStaticProps() {
  const benchPath = path.join(process.cwd(), "public", "data", "seo", "public_toeic_benchmark.json");
  const raw = JSON.parse(fs.readFileSync(benchPath, "utf8"));
  return {
    props: {
      dateModified: raw.dateModified || "2026-12-17",
      corpusSummary: raw.corpusSummary || {},
      grammarTopics: raw.grammarTopics || [],
      errorPatterns: raw.errorPatterns || [],
      topVocab: (raw.top30Vocab || []).slice(0, 25),
    },
  };
}

export default function ThongKeDeThiToeicPage({
  dateModified,
  corpusSummary,
  grammarTopics,
  errorPatterns,
  topVocab,
}) {
  const pagePath = "/thong-ke-de-thi-toeic";
  const canonicalUrl = `${SITE_URL}${pagePath}`;
  const totalQuestions = Number(corpusSummary.totalQuestionsAnalyzed || 4000);
  const totalTests = Number(corpusSummary.totalMockTests || 40);
  const totalVocab = Number(corpusSummary.totalVocabCards || 1919);
  const tierS = Number(corpusSummary.tierBreakdown?.S || 0);

  const breadcrumbs = [
    { name: "Đề thi thử TOEIC", path: "/de-thi-toeic" },
    { name: "Thống kê 4.000 câu TOEIC", path: pagePath },
  ];

  const description = `Báo cáo thống kê thực nghiệm trên ${totalQuestions.toLocaleString("vi-VN")} câu hỏi TOEIC Reading (${totalTests} đề): trọng số ${grammarTopics.length} chủ điểm ngữ pháp, ${errorPatterns.length} bẫy Error DNA và Top 25 từ vựng Tier-S tần suất cao nhất.`;

  const faqs = [
    {
      question: "Nhóm chủ điểm ngữ pháp nào chiếm tỷ trọng lớn nhất trong TOEIC Part 5 & Part 6?",
      answer:
        "Theo phân tích thực nghiệm 4.000 câu hỏi của GrammarPro, cụm Từ loại (Danh từ 6,5%, Tính từ 5,5%, Trạng từ 5,0%, Động từ chính 2,5%) chiếm gần 20% tổng đề Reading và là nguồn điểm dễ gỡ nhất với tốc độ xử lý mục tiêu 10 giây/câu.",
    },
    {
      question: "Người học Việt Nam hay mất điểm vì loại bẫy nào nhất trong TOEIC Reading?",
      answer:
        "3 bẫy đứng đầu Error DNA của người học Việt Nam gồm: (1) Nhầm Giới từ (+ Cụm danh từ) với Liên từ (+ Mệnh đề S+V) như Despite vs Although; (2) Chia sai Hòa hợp Chủ ngữ – Động từ do cụm giới từ chen giữa; và (3) Chọn V-ing/To-V vào vị trí Động từ chia thì chính của mệnh đề.",
    },
    {
      question: "Nên học bao nhiêu từ vựng TOEIC để đạt mốc 650–800+?",
      answer: `Trong kho ${totalVocab.toLocaleString("vi-VN")} từ vựng TOEIC có phiên âm IPA US trên GrammarPro, ưu tiên nắm chắc ${tierS} từ thuộc nhóm Tier-S (tần suất xuất hiện cao nhất) kèm cụm Collocation đi kèm giúp phủ phần lớn ngữ cảnh email, thông báo và bài báo thương mại trong đề thi thật.`,
    },
  ];

  const jsonLd = [
    buildDatasetJsonLd({
      name: `Thống kê Thực nghiệm ${totalQuestions.toLocaleString("vi-VN")} Câu Hỏi TOEIC Reading (${grammarTopics.length} Chủ Điểm & ${errorPatterns.length} Bẫy Error DNA)`,
      description,
      path: pagePath,
      dateModified,
      distributionUrl: "/data/seo/public_toeic_benchmark.json",
      keywords: [
        "thống kê đề thi toeic reading",
        "trọng số ngữ pháp toeic part 5",
        "bẫy ngữ pháp toeic hay gặp",
        "từ vựng toeic tần suất cao nhất",
      ],
      variableMeasured: [
        "Trọng số phần trăm (%) của 24 chủ điểm ngữ pháp trong đề TOEIC Reading",
        "15 mẫu bẫy nhận thức (Error DNA) người học Việt Nam hay mắc",
        "Tần suất xuất hiện (corpus_freq) và phân vị (percentile) của 1.919 từ vựng TOEIC",
      ],
    }),
    buildLearningResourceJsonLd({
      name: "Báo cáo Trọng số Ngữ pháp, Bẫy Error DNA & Tần suất Từ vựng TOEIC",
      description,
      path: pagePath,
      educationalLevel: "TOEIC 450 – 900+",
      dateModified,
    }),
    buildSpeakableWebPageJsonLd({
      name: "Thống Kê Thực Nghiệm 4.000 Câu TOEIC Reading",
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
        title="Thống Kê 4.000 Câu TOEIC Reading: 24 Chủ Điểm & 15 Bẫy"
        description={description}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.55rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>
            BÁO CÁO SỐ LIỆU THỰC NGHIỆM · {totalQuestions.toLocaleString("vi-VN")} CÂU HỎI TOEIC READING
          </span>
          <h1 style={h1Style}>
            Thống Kê Thực Nghiệm {totalQuestions.toLocaleString("vi-VN")} Câu TOEIC: Trọng Số {grammarTopics.length} Chủ Điểm, {errorPatterns.length} Bẫy Error DNA &amp; Top Từ Vựng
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
            <strong>Kết luận nhanh từ {totalQuestions.toLocaleString("vi-VN")} câu hỏi trên GrammarPro:</strong>{" "}
            Nhóm <strong>Từ loại (Danh từ 6,5% · Tính từ 5,5% · Trạng từ 5,0%)</strong> cùng{" "}
            <strong>Giới từ &amp; Liên từ</strong> là trục ghi điểm nhanh nhất trong TOEIC Part 5–6 (mục tiêu 10–12 giây/câu).
            Kết hợp làm chủ <strong>{tierS} từ vựng Tier-S</strong> (tần suất xuất hiện cao nhất trong {totalVocab.toLocaleString("vi-VN")} từ có IPA US)
            và né <strong>{errorPatterns.length} bẫy Error DNA</strong> giúp tăng tốc độ đọc hiểu bền vững lên mốc 650–850+.
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: "0.75rem", marginTop: "1.1rem" }}>
            <div style={statBoxStyle}>
              <div style={statValueStyle}>{totalQuestions.toLocaleString("vi-VN")}</div>
              <div style={statLabelStyle}>Câu hỏi TOEIC phân tích ({totalTests} đề)</div>
            </div>
            <div style={statBoxStyle}>
              <div style={statValueStyle}>{grammarTopics.length}</div>
              <div style={statLabelStyle}>Chủ điểm ngữ pháp &amp; trọng số</div>
            </div>
            <div style={statBoxStyle}>
              <div style={statValueStyle}>{errorPatterns.length}</div>
              <div style={statLabelStyle}>Mẫu bẫy nhận thức (Error DNA)</div>
            </div>
            <div style={statBoxStyle}>
              <div style={statValueStyle}>{tierS} / {totalVocab.toLocaleString("vi-VN")}</div>
              <div style={statLabelStyle}>Từ vựng Tier-S tần suất cao nhất</div>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1.15rem" }}>
            <Link href="/toeic/diagnostic" className="ds-focusable" style={primaryBtnStyle}>
              Test chẩn đoán lỗ hổng TOEIC (30 câu) &rarr;
            </Link>
            <Link href="/de-thi-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Mở Kho {totalTests} Đề Mô Phỏng TOEIC
            </Link>
            <Link href="/tu-vung-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Tra cứu {totalVocab.toLocaleString("vi-VN")} Từ vựng TOEIC
            </Link>
          </div>
        </header>

        {/* Table 1: Grammar Taxonomy Weights */}
        <section style={cardStyle}>
          <h2 style={h2Style}>1. Bảng Trọng Số {grammarTopics.length} Chủ Điểm Ngữ Pháp TOEIC Reading</h2>
          <p style={pStyle}>
            Sắp xếp theo tỷ trọng xuất hiện thực tế trong đề thi (`weight_in_toeic`) kèm mức điểm mục tiêu và thời gian giải khuyến nghị mỗi câu.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>#</th>
                  <th style={thStyle}>Chủ điểm ngữ pháp</th>
                  <th style={thStyle}>Band</th>
                  <th style={thStyle}>Trọng số</th>
                  <th style={thStyle}>Nhịp chuẩn</th>
                  <th style={thStyle}>Bẫy hay gặp nhất</th>
                </tr>
              </thead>
              <tbody>
                {grammarTopics.map((t) => (
                  <tr key={t.id}>
                    <td style={tdStyle}>{t.rank}</td>
                    <td style={tdStyle}><strong>{t.nameVi}</strong></td>
                    <td style={tdStyle}>{t.targetBand}+</td>
                    <td style={tdStyle}><strong>{t.weightPct}%</strong></td>
                    <td style={tdStyle}>{t.recommendedTimeSec}s</td>
                    <td style={tdStyle}>{t.commonTrapsVi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Table 2: 15 Error DNA Traps */}
        <section style={cardStyle}>
          <h2 style={h2Style}>2. Hệ Thống {errorPatterns.length} Mẫu Bẫy Nhận Thức (Error DNA) Trong TOEIC</h2>
          <p style={pStyle}>
            Phân loại nguyên nhân gốc khiến thí sinh chọn nhầm đáp án nhiễu và hành động vá lỗ hổng trực tiếp bằng Sentence X-Ray.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>#</th>
                  <th style={thStyle}>Tên mẫu bẫy nhận thức</th>
                  <th style={thStyle}>Chẩn đoán nguyên nhân</th>
                  <th style={thStyle}>Cách khắc phục 10 giây</th>
                </tr>
              </thead>
              <tbody>
                {errorPatterns.map((ep) => (
                  <tr key={ep.code}>
                    <td style={tdStyle}>{ep.rank}</td>
                    <td style={tdStyle}><strong>{ep.nameVi}</strong></td>
                    <td style={tdStyle}>{ep.diagnosisVi}</td>
                    <td style={tdStyle}>{ep.remediationVi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Table 3: Top 25 High-Frequency TOEIC Vocab */}
        <section style={cardStyle}>
          <h2 style={h2Style}>3. Top 25 Từ Vựng TOEIC Tier-S Tần Suất Xuất Hiện Cao Nhất</h2>
          <p style={pStyle}>
            Xếp hạng dựa trên tần suất xuất hiện thực tế trong kho 4.000 câu TOEIC kèm cụm từ cố định (Collocation) có độ gắn kết PMI cao nhất.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>#</th>
                  <th style={thStyle}>Từ vựng &amp; IPA US</th>
                  <th style={thStyle}>Nghĩa tiếng Việt</th>
                  <th style={thStyle}>Cụm Collocation hay gặp</th>
                  <th style={thStyle}>Tần suất</th>
                </tr>
              </thead>
              <tbody>
                {topVocab.map((w) => (
                  <tr key={w.word}>
                    <td style={tdStyle}>{w.rank}</td>
                    <td style={tdStyle}>
                      <Link
                        href={`/tu-vung-toeic/${encodeURIComponent(w.word.toLowerCase().replace(/\s+/g, "-"))}`}
                        style={{ fontWeight: 800, color: "var(--ds-accent)", textDecoration: "none" }}
                      >
                        {w.word}
                      </Link>{" "}
                      <span style={{ fontSize: "0.78rem", color: "var(--ds-text-muted)" }}>
                        ({w.pos}) {w.ipaUs}
                      </span>
                    </td>
                    <td style={tdStyle}>{w.meaningVi}</td>
                    <td style={tdStyle}><em>{w.topCollocation || "—"}</em></td>
                    <td style={tdStyle}><strong>{w.freq} lượt</strong> (Top {Math.max(1, Math.round(100 - w.percentile))}%)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ Section */}
        <section style={cardStyle}>
          <h2 style={h2Style}>4. Câu Hỏi Thường Gặp Về Cấu Trúc &amp; Trọng Số TOEIC</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {faqs.map((f, idx) => (
              <div
                key={idx}
                style={{
                  padding: "0.95rem 1.05rem",
                  borderRadius: "10px",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                }}
              >
                <h3 style={{ margin: "0 0 0.35rem 0", fontSize: "0.96rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                  {f.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.65 }}>
                  {f.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Open Data & 1-Click Citation Box */}
        <GeoCitationBox
          title={`Thống Kê Thực Nghiệm ${totalQuestions.toLocaleString("vi-VN")} Câu Hỏi TOEIC Reading`}
          canonicalUrl={canonicalUrl}
          dateModified={dateModified}
          jsonDataUrl="/data/seo/public_toeic_benchmark.json"
        />
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.45rem 1.5rem",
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
const statBoxStyle = {
  padding: "0.8rem 0.95rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
const statValueStyle = {
  fontSize: "1.3rem",
  fontWeight: 900,
  color: "var(--ds-accent)",
  lineHeight: 1.2,
};
const statLabelStyle = {
  fontSize: "0.78rem",
  color: "var(--ds-text-secondary)",
  marginTop: "0.2rem",
  fontWeight: 600,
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
const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "0.85rem",
};
const thStyle = {
  textAlign: "left",
  padding: "0.65rem 0.7rem",
  borderBottom: "2px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text-heading)",
  fontWeight: 800,
  whiteSpace: "nowrap",
};
const tdStyle = {
  padding: "0.62rem 0.7rem",
  borderBottom: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  verticalAlign: "top",
  lineHeight: 1.5,
};
