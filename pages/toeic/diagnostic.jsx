import React from "react";
import Head from "next/head";
import Link from "next/link";
import AppShell2026 from "../../components/ui-2026/AppShell2026";
import ToeicDiagnosticSession from "../../components/toeic/ToeicDiagnosticSession";
import useGlobalAuth from "../../hooks/useGlobalAuth";
import usePersistentTheme from "../../hooks/usePersistentTheme";

const DIAGNOSTIC_FAQS = [
  {
    question: "Bài kiểm tra trình độ TOEIC thích ứng 3 chặng trên GrammarPro hoạt động như thế nào?",
    answer:
      "Hệ thống sử dụng 30 câu hỏi định chuẩn theo mô hình đáp ứng câu hỏi (IRT) chia làm 3 chặng thích ứng: Chặng 1 sàng lọc nền tảng 450–550, Chặng 2 phân hóa dải điểm 600–750, và Chặng 3 kiểm tra tốc độ xử lý bẫy 785–900+. Kết quả trả về ngay band điểm quy đổi 990 kèm Bản đồ Lỗi sai Error DNA cá nhân hóa.",
  },
  {
    question: "Làm bài Test trình độ TOEIC online này có cần đăng ký tài khoản hay trả phí không?",
    answer:
      "Hoàn toàn miễn phí 100% và làm ngay lập tức không cần đăng nhập hay để lại email/số điện thoại. Sau khi xem kết quả, nếu muốn đồng bộ lộ trình vá lỗ hổng 14 ngày lên đám mây, bạn có thể tạo tài khoản biệt danh Zero-PII chỉ trong 5 giây.",
  },
  {
    question: "Kết quả chẩn đoán chỉ ra những nhóm lỗ hổng nào để ôn đúng trọng tâm?",
    answer:
      "Bài test đo chính xác độ vững và tốc độ phản xạ (giây/câu) trên 6 trụ cột chiếm hơn 80% điểm TOEIC Reading: Vị trí Từ loại (Word Form), Hòa hợp Chủ ngữ – Động từ, Hệ thống Thì & Thể Bị động, Liên từ vs Giới từ, Mệnh đề quan hệ rút gọn và Từ vựng Collocation thương mại.",
  },
];

export default function ToeicDiagnosticPage() {
  const globalAuth = useGlobalAuth();
  const { isLight, toggleTheme } = usePersistentTheme(true);

  const handleSelectView = (v) => {
    if (v === "toeic") {
      if (typeof window !== "undefined" && window.location.pathname !== "/toeic") {
        window.location.href = "/toeic";
      }
      return;
    }
    if (typeof window !== "undefined") {
      window.location.href = v === "dashboard" ? "/" : `/?view=${v}`;
    }
  };

  const uid = globalAuth.currentUser?.id || "guest";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: "Test Trình Độ Tiếng Anh & TOEIC Thích Ứng Miễn Phí (30 Câu IRT)",
      description:
        "Bài kiểm tra trình độ tiếng Anh và TOEIC online miễn phí 30 câu thích ứng 3 chặng không cần đăng nhập — chấm điểm quy đổi thang 990 và chẩn đoán Bản đồ Lỗi sai Error DNA.",
      url: "https://grammarpro.io.vn/toeic/diagnostic",
      inLanguage: "vi",
      isAccessibleForFree: true,
      educationalLevel: "TOEIC 300 – 900+",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      url: "https://grammarpro.io.vn/toeic/diagnostic",
      name: "Test Trình Độ Tiếng Anh & TOEIC Miễn Phí Không Cần Đăng Nhập",
      inLanguage: "vi",
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: [".geo-quotable-fact", ".answer-first"],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: DIAGNOSTIC_FAQS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];

  return (
    <>
      <Head>
        <title>Test Trình Độ Tiếng Anh &amp; TOEIC Online Miễn Phí (30 Câu Không Đăng Nhập) | GrammarPro</title>
        <meta
          name="description"
          content="Làm bài test trình độ tiếng Anh và TOEIC online miễn phí (30 câu thích ứng IRT trong 15 phút, không cần đăng nhập): nhận ngay band điểm 990 và Bản đồ Lỗi sai Error DNA."
        />
        <link rel="canonical" href="https://grammarpro.io.vn/toeic/diagnostic" />
        <meta
          key="og:title"
          property="og:title"
          content="Test Trình Độ Tiếng Anh & TOEIC Online Miễn Phí (30 Câu Không Đăng Nhập) | GrammarPro"
        />
        <meta
          key="og:description"
          property="og:description"
          content="Đo chính xác band điểm TOEIC hiện tại và 3 lỗ hổng ngữ pháp lớn nhất chỉ sau 15 phút miễn phí không cần đăng nhập."
        />
        <meta key="og:url" property="og:url" content="https://grammarpro.io.vn/toeic/diagnostic" />
        {jsonLd.map((item, idx) => (
          <script
            key={idx}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
          />
        ))}
      </Head>

      <AppShell2026
        activeView="toeic"
        toeicSubView="diagnostic"
        onSelectView={handleSelectView}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle="TOEIC Adaptive Diagnostic Test"
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container">
            <div style={{ marginBottom: "0.85rem", display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
              <a
                href="/toeic"
                rel="nofollow"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  color: "var(--ds-accent)",
                  textDecoration: "none",
                }}
              >
                <span>&larr; Quay lại Phòng luyện TOEIC</span>
              </a>
              <span style={{ color: "var(--ds-text-muted)" }}>·</span>
              <Link href="/de-thi-toeic" style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--ds-text-secondary)", textDecoration: "none" }}>
                Kho 40 Đề Mô phỏng TOEIC
              </Link>
            </div>

            <h1 style={{ margin: "0 0 0.75rem", fontSize: "1.42rem", fontWeight: 900, color: "var(--ds-text-heading)", lineHeight: 1.3 }}>
              Test Trình Độ Tiếng Anh &amp; TOEIC Thích Ứng Miễn Phí (30 Câu Chấm Điểm Tức Thì)
            </h1>

            <ToeicDiagnosticSession
              userId={uid}
              targetScore={650}
              onFinish={(res) => {
                if (typeof window !== "undefined") {
                  try {
                    localStorage.setItem(`toeic_diagnostic_${uid}`, JSON.stringify(res));
                  } catch (e) {}
                }
              }}
            />

            {/* SSR Pedagogical Guide & Internal Link Hub for Googlebot & AI Search Engines */}
            <article
              style={{
                marginTop: "2rem",
                display: "flex",
                flexDirection: "column",
                gap: "1.35rem",
              }}
            >
              <section style={seoCardStyle}>
                <h2 style={seoH2Style}>
                  Phương Pháp Chẩn Đoán Trình Độ TOEIC Thích Ứng 3 Chặng (IRT &amp; Error DNA)
                </h2>
                <div
                  className="geo-quotable-fact answer-first"
                  style={{
                    padding: "0.95rem 1.1rem",
                    borderRadius: "12px",
                    backgroundColor: "var(--ds-bg-elevated)",
                    borderLeft: "4px solid var(--ds-accent)",
                    fontSize: "0.93rem",
                    lineHeight: 1.68,
                    color: "var(--ds-text)",
                    marginBottom: "0.95rem",
                  }}
                >
                  <strong>Cơ chế đo lường thực nghiệm:</strong> Bài test trình độ TOEIC 30 câu của GrammarPro vận hành theo thuật toán thích ứng 3 chặng (Adaptive IRT), kết hợp đo đồng thời{" "}
                  <strong>độ chính xác ngữ pháp</strong> và <strong>tốc độ phản xạ từng câu (giây/câu)</strong> để quy đổi band điểm 300–900+ và chỉ đích danh Top 3 mẫu bẫy nhận thức (Error DNA) đang kéo tụt điểm Reading của bạn.
                </div>
                <p style={seoPStyle}>
                  Khác với các bài kiểm tra cố định buộc người mới bắt đầu phải đánh vật với cả trăm câu quá sức, mô hình chẩn đoán thích ứng phân tách rõ hai nguyên nhân mất điểm phổ biến nhất của người học Việt Nam: (1) hổng công thức nền tảng (từ loại, chia thì, hòa hợp chủ ngữ – động từ) và (2) nắm lý thuyết nhưng xử lý quá 35 giây/câu khiến cháy giờ ở Part 7. Dựa trên thống kê từ{" "}
                  <Link href="/thong-ke-de-thi-toeic" style={inlineLinkStyle}>
                    4.000 câu hỏi TOEIC Reading thực nghiệm
                  </Link>
                  , chỉ cần khóa đúng 3 nhóm lỗi sai lặp lại nhiều nhất trong 14 ngày đầu, người học có thể cải thiện 100–150 điểm nhanh hơn gấp đôi so với giải đề tràn lan.
                </p>

                <div style={{ overflowX: "auto", marginTop: "0.9rem" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem" }}>
                    <thead>
                      <tr style={{ backgroundColor: "var(--ds-bg-elevated)", textAlign: "left" }}>
                        <th style={thCellStyle}>Mức điểm chẩn đoán</th>
                        <th style={thCellStyle}>Đặc điểm lỗ hổng điển hình</th>
                        <th style={thCellStyle}>Trọng tâm ôn tập 14 ngày tiếp theo</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={tdCellStyle}><strong>300 – 450 (Mất gốc / Nền tảng)</strong></td>
                        <td style={tdCellStyle}>Nhầm vị trí Danh – Động – Tính – Trạng và 6 thì cơ bản; dịch từng chữ rời rạc.</td>
                        <td style={tdCellStyle}>Ôn 6 bài cốt lõi tại <Link href="/ngu-phap/hinh-thuc-cua-tu" style={inlineLinkStyle}>Từ loại (Word Form)</Link> + nạp 15 từ/ngày ở <Link href="/tu-vung-toeic" style={inlineLinkStyle}>Từ vựng TOEIC</Link>.</td>
                      </tr>
                      <tr>
                        <td style={tdCellStyle}><strong>455 – 600 (Trung cấp)</strong></td>
                        <td style={tdCellStyle}>Sập bẫy Liên từ vs Giới từ (Although/Despite), Bị động không tân ngữ và Phân từ V-ing/V-ed.</td>
                        <td style={tdCellStyle}>Học bảng chốt 3 giây tại <Link href="/phan-biet" style={inlineLinkStyle}>Cặp từ dễ nhầm</Link> và <Link href="/top-loi-ngu-phap-nguoi-viet" style={inlineLinkStyle}>Top 15 Bẫy Ngữ pháp</Link>.</td>
                      </tr>
                      <tr>
                        <td style={tdCellStyle}><strong>605 – 780 (Thực chiến)</strong></td>
                        <td style={tdCellStyle}>Tốc độ Part 5–6 còn chậm (&gt;22 giây/câu), mất điểm câu Điền nguyên câu Part 6 &amp; nối âm Part 2–3.</td>
                        <td style={tdCellStyle}>Rèn bấm giờ <Link href="/de-thi-toeic" style={inlineLinkStyle}>Đề Mô phỏng TOEIC</Link> + luyện <Link href="/nghe-chep-chinh-ta" style={inlineLinkStyle}>Nghe chép chính tả Studio 3.0</Link>.</td>
                      </tr>
                      <tr>
                        <td style={tdCellStyle}><strong>785 – 900+ (Nâng cao)</strong></td>
                        <td style={tdCellStyle}>Sai các câu Collocation thương mại hiếm, giả định thức Subjunctive và suy luận chéo 3 đoạn văn.</td>
                        <td style={tdCellStyle}>Luyện Bộ 03–04 nâng cao và đối chiếu sâu <Link href="/de-thi-toeic/de-mo-phong-01/dap-an" style={inlineLinkStyle}>8 câu bẫy Part 5–6 X-Ray</Link>.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section style={seoCardStyle}>
                <h2 style={seoH2Style}>Câu Hỏi Thường Gặp Khi Kiểm Tra Trình Độ TOEIC</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  {DIAGNOSTIC_FAQS.map((f, i) => (
                    <div
                      key={i}
                      style={{
                        padding: "0.85rem 1rem",
                        borderRadius: "10px",
                        backgroundColor: "var(--ds-bg-elevated)",
                        border: "1px solid var(--ds-border)",
                      }}
                    >
                      <h3 style={{ margin: "0 0 0.3rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        {f.question}
                      </h3>
                      <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                        {f.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </article>
          </div>
        </div>
      </AppShell2026>
    </>
  );
}

const seoCardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "16px",
  padding: "1.4rem 1.5rem",
};
const seoH2Style = {
  margin: "0 0 0.75rem",
  fontSize: "1.16rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};
const seoPStyle = {
  margin: 0,
  fontSize: "0.91rem",
  lineHeight: 1.68,
  color: "var(--ds-text-secondary)",
};
const inlineLinkStyle = {
  color: "var(--ds-accent)",
  fontWeight: 700,
  textDecoration: "none",
};
const thCellStyle = {
  padding: "0.6rem 0.75rem",
  borderBottom: "2px solid var(--ds-border)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};
const tdCellStyle = {
  padding: "0.6rem 0.75rem",
  borderBottom: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  verticalAlign: "top",
  lineHeight: 1.55,
};
