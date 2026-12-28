import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildSpeakableWebPageJsonLd,
  buildWebsiteJsonLd,
} from "../lib/seo/constants";

export default function VeChungToiPage() {
  const breadcrumbs = [{ name: "Về chúng tôi", path: "/ve-chung-toi" }];
  const description =
    "Ban Biên soạn & Khoa học Dữ liệu Học thuật GrammarPro.io.vn: phương pháp nghiên cứu thực nghiệm trên 3.240 câu đề Sở GD THPT, 4.000 câu TOEIC Reading, 1.620 bài nghe và 53 bài ngữ pháp chuẩn hóa.";

  const jsonLd = [
    buildWebsiteJsonLd(),
    buildOrganizationJsonLd(),
    buildSpeakableWebPageJsonLd({
      name: "Về Ban Biên Soạn & Phương Pháp Nghiên Cứu Thực Nghiệm GrammarPro",
      description,
      path: "/ve-chung-toi",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Về Chúng Tôi — Ban Biên Soạn & Khoa Học Dữ Liệu Học Thuật GrammarPro"
        description={description}
        path="/ve-chung-toi"
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.85rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>BAN BIÊN SOẠN &amp; KHOA HỌC DỮ LIỆU HỌC THUẬT</span>
          <h1 style={h1Style}>
            Học Ngữ Pháp Tiếng Anh Chuẩn Hóa — Luyện Thi THPT 2027 &amp; TOEIC Trên Nền Tảng Số Liệu Thực Nghiệm
          </h1>
          <div
            className="geo-quotable-fact answer-first"
            style={{
              padding: "1rem 1.15rem",
              borderRadius: "12px",
              backgroundColor: "var(--ds-bg-elevated)",
              borderLeft: "4px solid var(--ds-accent)",
              fontSize: "0.95rem",
              lineHeight: 1.68,
              color: "var(--ds-text)",
            }}
          >
            <strong>GrammarPro.io.vn</strong> là nền tảng học liệu và nghiên cứu dữ liệu tiếng Anh thực nghiệm dành cho người học Việt Nam. Hệ thống kết hợp kho ngữ liệu đã kiểm chứng (<strong>53 bài ngữ pháp chuẩn hóa</strong>, <strong>81 đề khảo sát Sở GD &amp; Chuyên THPT 2027</strong>, <strong>40 đề mô phỏng TOEIC</strong>, <strong>1.919 từ vựng IPA US</strong> và <strong>1.620 bản ghi âm luyện nghe</strong>) với công nghệ bóc tách câu Sentence X-Ray, định chuẩn độ khó IRT và lặp lại giãn cách FSRS-4.5.
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/toeic/diagnostic" className="ds-focusable" style={primaryCtaStyle}>
              Test chẩn đoán trình độ 30 câu miễn phí
            </Link>
            <Link href="/ngu-phap" className="ds-focusable" style={secondaryCtaStyle}>
              Hệ thống 12 Chuyên đề Ngữ pháp
            </Link>
            <Link href="/de-thi-thpt" className="ds-focusable" style={secondaryCtaStyle}>
              Kho 58 Đề Sở GD &amp; Chuyên THPT 2027
            </Link>
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          {[
            { num: "12 Chương · 53 Bài Ngữ pháp", desc: "215 quy tắc chuẩn hóa, 82 công thức cú pháp, sơ đồ trực quan và 2.939 câu bài tập phân tầng." },
            { num: "81 Đề THPT · 3.240 Câu", desc: "Tuyển tập đề khảo sát Sở GD&ĐT, Trường Chuyên & đề song ngữ cấu trúc mới 2027 (40 câu/50 phút)." },
            { num: "40 Đề TOEIC · 4.000 Câu Reading", desc: "Phân tích trọng số 24 chủ điểm ngữ pháp, 15 mẫu bẫy nhận thức Error DNA & 8 câu bẫy X-Ray mỗi đề." },
            { num: "1.919 Từ vựng & 1.620 Bài Nghe", desc: "Từ vựng IPA US học theo cụm giới từ/họ từ bằng FSRS-4.5 và phòng Nghe chép chính tả Studio 3.0." },
          ].map((stat) => (
            <div key={stat.num} style={miniCardStyle}>
              <div style={{ fontSize: "1.06rem", fontWeight: 800, color: "var(--ds-accent)", marginBottom: "0.4rem" }}>
                {stat.num}
              </div>
              <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.6, color: "var(--ds-text-secondary)" }}>
                {stat.desc}
              </p>
            </div>
          ))}
        </section>

        <section id="phuong-phap-bien-soan" style={cardStyle}>
          <h2 style={h2Style}>Quy Chuẩn Biên Soạn Học Thuật, Dữ Liệu Mở &amp; Vai Trò Công Nghệ AI</h2>
          <p style={{ margin: "0 0 0.9rem", fontSize: "0.94rem", lineHeight: 1.7, color: "var(--ds-text)" }}>
            Để đảm bảo độ chính xác sư phạm tuyệt đối cho học sinh ôn thi Tốt nghiệp THPT và người đi làm luyện thi TOEIC, mọi học liệu và bảng thống kê trên GrammarPro tuân thủ quy trình kiểm định 3 lớp rõ ràng:
          </p>
          <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.85rem", lineHeight: 1.7, fontSize: "0.93rem" }}>
            <li>
              <strong>Lớp 1 — Đo lường định lượng từ ngữ liệu đề thi thực tế:</strong> Toàn bộ trọng số chuyên đề, tần suất từ vựng B1–C1/Tier-S và tỷ lệ âm đuôi <code>-ed</code> hay nối âm <code>C‿V</code> đều được tính toán trực tiếp trên tập mẫu lớn và công bố minh bạch dưới dạng{" "}
              <strong>Open Data JSON (CC BY-NC 4.0)</strong> tại 3 báo cáo nghiên cứu gốc:{" "}
              <Link href="/thong-ke-de-thi-tieng-anh-thpt" style={inlineLinkStyle}>Thống kê 81 Đề THPT</Link>,{" "}
              <Link href="/thong-ke-de-thi-toeic" style={inlineLinkStyle}>Thống kê 4.000 Câu TOEIC</Link> và{" "}
              <Link href="/thong-ke-nghe-tieng-anh-toeic" style={inlineLinkStyle}>Thống kê 1.620 Bài Nghe</Link>.
            </li>
            <li>
              <strong>Lớp 2 — Chuẩn hóa công thức &amp; đối chiếu bẫy người Việt hay sai:</strong> Các quy tắc ngữ pháp, bảng lùi thì, cấu trúc viết lại câu và cặp từ dễ nhầm (<Link href="/phan-biet" style={inlineLinkStyle}>/phan-biet</Link>) được biên tập theo khung chương trình GDPT 2018 và chuẩn tiếng Anh thương mại quốc tế.
            </li>
            <li>
              <strong>Lớp 3 — Ứng dụng AI &amp; Thuật toán đúng vai trò hỗ trợ cá nhân hóa:</strong> Trí tuệ nhân tạo và mô hình toán học (IRT, FSRS-4.5) được sử dụng làm công cụ bóc tách thành phần câu <em>Sentence X-Ray</em>, chẩn đoán mẫu lỗi sai <em>Error DNA</em> và tính lịch nhắc ôn từ vựng đúng thời điểm não sắp quên — giúp rút ngắn 40% thời gian ôn tập lặp lại.
            </li>
          </ol>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Cam Kết Minh Bạch &amp; Bảo Vệ Quyền Riêng Tư (Zero-PII)</h2>
          <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem", lineHeight: 1.7, fontSize: "0.93rem" }}>
            <li><strong>Mở truy cập học liệu cốt lõi không rào cản:</strong> Người học tra cứu toàn bộ bài ngữ pháp, từ vựng, báo cáo số liệu, công cụ bóc tách câu và làm bài chẩn đoán hoàn toàn miễn phí không cần đăng nhập.</li>
            <li><strong>Kiến trúc Zero-PII:</strong> Hệ thống đăng nhập bằng biệt danh tự chọn và mã khôi phục, không thu thập email cá nhân, họ tên thật hay số điện thoại; người dùng toàn quyền tự xóa tài khoản bất cứ lúc nào.</li>
          </ul>
        </section>
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.85rem 1.75rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const miniCardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-lg, 12px)",
  padding: "1.25rem",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.25rem 0.7rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.75rem",
  fontWeight: 700,
  marginBottom: "0.75rem",
};

const h1Style = {
  margin: "0 0 0.85rem",
  fontSize: "clamp(1.55rem, 3vw, 2.05rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.28,
};

const h2Style = {
  margin: "0 0 0.85rem",
  fontSize: "1.22rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const inlineLinkStyle = {
  color: "var(--ds-accent)",
  fontWeight: 700,
  textDecoration: "none",
};

const primaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.65rem 1.3rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.9rem",
  textDecoration: "none",
};

const secondaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.65rem 1.3rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.9rem",
  textDecoration: "none",
};
