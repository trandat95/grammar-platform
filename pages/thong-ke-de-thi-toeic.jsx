import fs from "fs";
import path from "path";
import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import GeoCitationBox from "../components/seo/GeoCitationBox";
import { isVocabSlugIndexable } from "../lib/seo/vocab-loader";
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
  const cs = raw.corpusSummary || {};
  return {
    props: {
      dateModified: raw.dateModified || "2026-12-28",
      corpusSummary: {
        totalQuestionsAnalyzed: Number(cs.totalQuestionsAnalyzed || 4000),
        totalMockTests: Number(cs.totalMockTests || 40),
        totalVocabCards: Number(cs.totalVocabCards || 1919),
        tierS: Number(cs.tierBreakdown?.S || 379),
      },
      grammarTopics: (raw.grammarTopics || []).map((t) => ({
        id: t.id,
        rank: t.rank,
        nameVi: t.nameVi,
        targetBand: t.targetBand,
        weightPct: t.weightPct,
        recommendedTimeSec: t.recommendedTimeSec,
        commonTrapsVi: t.commonTrapsVi,
      })),
      errorPatterns: (raw.errorPatterns || []).map((ep) => ({
        code: ep.code,
        rank: ep.rank,
        nameVi: ep.nameVi,
        diagnosisVi: ep.diagnosisVi,
        remediationVi: ep.remediationVi,
      })),
      topVocab: (raw.top30Vocab || []).slice(0, 25).map((w) => {
        const slug = String(w.word || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        return {
          rank: w.rank,
          word: w.word,
          slug,
          isIndexable: isVocabSlugIndexable(slug),
          pos: w.pos || "",
          ipaUs: w.ipaUs || "",
          meaningVi: w.meaningVi || "",
          topCollocation: w.topCollocation || "",
          freq: Number(w.freq || 0),
          topPct: Math.max(1, Math.round(100 - Number(w.percentile || 99))),
        };
      }),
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
  const totalQuestions = corpusSummary.totalQuestionsAnalyzed;
  const totalTests = corpusSummary.totalMockTests;
  const totalVocab = corpusSummary.totalVocabCards;
  const tierS = corpusSummary.tierS;

  const breadcrumbs = [
    { name: "Đề thi thử TOEIC", path: "/de-thi-toeic" },
    { name: "Thống kê 4.000 câu TOEIC", path: pagePath },
  ];

  const description = `Báo cáo thống kê thực nghiệm trên ${totalQuestions.toLocaleString("vi-VN")} câu hỏi TOEIC Reading (${totalTests} đề): trọng số ${grammarTopics.length} chủ điểm ngữ pháp, ${errorPatterns.length} bẫy Error DNA và Top 25 từ vựng Tier-S tần suất cao nhất.`;
  const metaDescription = `Thống kê thực nghiệm ${totalQuestions.toLocaleString("vi-VN")} câu hỏi TOEIC Reading (${totalTests} đề): trọng số ${grammarTopics.length} chủ điểm ngữ pháp, ${errorPatterns.length} bẫy Error DNA và Top 25 từ vựng Tier-S hay gặp.`;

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
              Kho {totalTests} Đề Mô Phỏng TOEIC
            </Link>
            <Link href="/thong-ke-nghe-tieng-anh-toeic" className="ds-focusable" style={secondaryBtnStyle}>
              Báo cáo 1.620 Bài Nghe TOEIC
            </Link>
            <Link href="/thong-ke-de-thi-tieng-anh-thpt" className="ds-focusable" style={secondaryBtnStyle}>
              Báo cáo Ma trận 81 Đề THPT
            </Link>
          </div>
        </header>

        <section style={cardStyle}>
          <h2 style={h2Style}>1. Bảng Trọng Số {grammarTopics.length} Chủ Điểm Ngữ Pháp TOEIC Reading</h2>
          <p style={pStyle}>
            Sắp xếp theo tỷ trọng xuất hiện thực tế trong đề thi kèm mức điểm mục tiêu và thời gian giải khuyến nghị mỗi câu.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="gp-bench-tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Chủ điểm ngữ pháp</th>
                  <th>Band</th>
                  <th>Trọng số</th>
                  <th>Nhịp chuẩn</th>
                  <th>Bẫy hay gặp nhất</th>
                </tr>
              </thead>
              <tbody>
                {grammarTopics.map((t) => (
                  <tr key={t.id}>
                    <td>{t.rank}</td>
                    <td><strong>{t.nameVi}</strong></td>
                    <td>{t.targetBand}+</td>
                    <td><strong>{t.weightPct}%</strong></td>
                    <td>{t.recommendedTimeSec}s</td>
                    <td>{t.commonTrapsVi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>2. Hệ Thống {errorPatterns.length} Mẫu Bẫy Nhận Thức (Error DNA) Trong TOEIC</h2>
          <p style={pStyle}>
            Phân loại nguyên nhân gốc khiến thí sinh chọn nhầm đáp án nhiễu và hành động vá lỗ hổng trực tiếp bằng Sentence X-Ray.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="gp-bench-tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tên mẫu bẫy nhận thức</th>
                  <th>Chẩn đoán nguyên nhân</th>
                  <th>Cách khắc phục 10 giây</th>
                </tr>
              </thead>
              <tbody>
                {errorPatterns.map((ep) => (
                  <tr key={ep.code}>
                    <td>{ep.rank}</td>
                    <td><strong>{ep.nameVi}</strong></td>
                    <td>{ep.diagnosisVi}</td>
                    <td>{ep.remediationVi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>3. Top 25 Từ Vựng TOEIC Tier-S Tần Suất Xuất Hiện Cao Nhất</h2>
          <p style={pStyle}>
            Xếp hạng dựa trên tần suất xuất hiện thực tế trong kho 4.000 câu TOEIC kèm cụm từ cố định (Collocation) có độ gắn kết PMI cao nhất.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="gp-bench-tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Từ vựng &amp; IPA US</th>
                  <th>Nghĩa tiếng Việt</th>
                  <th>Cụm Collocation hay gặp</th>
                  <th>Tần suất</th>
                </tr>
              </thead>
              <tbody>
                {topVocab.map((w) => (
                  <tr key={w.word}>
                    <td>{w.rank}</td>
                    <td>
                      {w.isIndexable ? (
                        <Link
                          href={`/tu-vung-toeic/${w.slug}`}
                          style={{ fontWeight: 800, color: "var(--ds-accent)", textDecoration: "none" }}
                        >
                          {w.word}
                        </Link>
                      ) : (
                        <strong>{w.word}</strong>
                      )}{" "}
                      <span style={{ fontSize: "0.78rem", color: "var(--ds-text-muted)" }}>
                        ({w.pos}) {w.ipaUs}
                      </span>
                    </td>
                    <td>{w.meaningVi}</td>
                    <td><em>{w.topCollocation || "—"}</em></td>
                    <td><strong>{w.freq} lượt</strong> (Top {w.topPct}%)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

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
