import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "../lib/seo/constants";

export default function VeChungToiPage() {
  const breadcrumbs = [{ name: "Về chúng tôi", path: "/ve-chung-toi" }];
  const jsonLd = [
    buildWebsiteJsonLd(),
    buildOrganizationJsonLd(),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Về chúng tôi — Hệ thống Tự học Ngữ pháp Tiếng Anh & Luyện thi TOEIC"
        description="GrammarPro.io.vn là nền tảng tự học Ngữ pháp Tiếng Anh chuẩn hóa và luyện thi TOEIC thích ứng ứng dụng AI & Data Science dành cho người Việt."
        path="/ve-chung-toi"
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>VỀ GRAMMARPRO.IO.VN</span>
          <h1 style={h1Style}>
            Học Ngữ pháp Tiếng Anh có hệ thống — Luyện thi TOEIC bằng Khoa học Dữ liệu
          </h1>
          <p style={leadStyle}>
            <strong>GrammarPro.io.vn</strong> được xây dựng dành riêng cho người Việt tự học tiếng Anh — từ học sinh, sinh viên đến người đi làm bận rộn. Thay vì học thuộc lòng rời rạc, nền tảng kết hợp <strong>cấu trúc ngữ pháp chuẩn hóa</strong>, <strong>sơ đồ trực quan</strong>, <strong>thuật toán ghi nhớ giãn cách FSRS-4.5</strong> và <strong>phân tích lỗ hổng Error DNA</strong> để bạn biết chính xác mình đang yếu ở đâu và cần sửa gì trước.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/toeic/diagnostic" className="ds-focusable" style={primaryCtaStyle}>
              Làm bài chẩn đoán trình độ miễn phí
            </Link>
            <Link href="/ngu-phap" className="ds-focusable" style={secondaryCtaStyle}>
              Khám phá 12 Chuyên đề Ngữ pháp
            </Link>
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          {[
            { num: "12 Chuyên đề · 53 Bài", desc: "Lộ trình ngữ pháp từ nền tảng đến nâng cao kèm công thức & sơ đồ trực quan." },
            { num: "2.939+ Câu thực hành", desc: "Lời giải sư phạm chuẩn hóa theo 3 cấp độ kèm phân loại lỗi sai." },
            { num: "1.000 Từ vựng FSRS-4.5", desc: "50 chủ đề tiếng Anh công sở & luyện thi, nhắc ôn đúng thời điểm sắp quên." },
            { num: "20 Đề Mô phỏng Format Mới", desc: "Phân tích Sentence X-Ray, bản đồ 4 góc phần tư tốc độ × độ chính xác." },
          ].map((stat) => (
            <div key={stat.num} style={miniCardStyle}>
              <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--ds-accent)", marginBottom: "0.4rem" }}>
                {stat.num}
              </div>
              <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.6, color: "var(--ds-text-secondary)" }}>
                {stat.desc}
              </p>
            </div>
          ))}
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>3 Bước tự học hiệu quả trên GrammarPro</h2>
          <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem", lineHeight: 1.7 }}>
            <li>
              <strong>Bước 1 — Chẩn đoán chính xác lỗ hổng:</strong> Hoàn thành bài kiểm tra chẩn đoán ngắn để hệ thống xác định gốc rễ kiến thức còn hổng trên đồ thị 53 bài học (Knowledge Graph) và đề xuất lộ trình 4 tuần cá nhân hóa.
            </li>
            <li>
              <strong>Bước 2 — Hiểu bản chất qua Sơ đồ & Sentence X-Ray:</strong> Tiếp cận 8 mô hình trực quan hóa ngữ pháp (trục thời gian 13 thì, cây quyết định câu điều kiện, sơ đồ chuyển đổi bị động, câu gián tiếp…) kết hợp bóc tách cấu trúc câu giúp nhớ lâu không cần học vẹt.
            </li>
            <li>
              <strong>Bước 3 — Ôn đúng lúc sắp quên & Kiểm chứng tiến bộ:</strong> Hệ thống FSRS-4.5 tự động gom câu sai và từ vựng sắp quên thành phiên ôn ngắn mỗi ngày; khi thi thử đề kế tiếp, nền tảng đo trực tiếp mức tăng điểm và độ vững từng chủ điểm.
            </li>
          </ol>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Nguyên tắc xây dựng sản phẩm</h2>
          <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem", lineHeight: 1.7 }}>
            <li><strong>Chính xác & dễ hiểu trước:</strong> Giải thích ngữ pháp trực diện, ngắn gọn, có ví dụ song ngữ và chỉ rõ bẫy sai thường gặp của người Việt.</li>
            <li><strong>Học ngay không rào cản:</strong> Hỗ trợ chế độ Offline-first (PWA) lưu tiến độ ngay trên trình duyệt, đồng bộ đám mây an toàn khi đăng nhập.</li>
            <li><strong>Tôn trọng quyền riêng tư (Zero-PII):</strong> Không thu thập email thật, họ tên thật hay số điện thoại cá nhân; cho phép người học chủ động tự xóa toàn bộ tài khoản và dữ liệu bất kỳ lúc nào.</li>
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
  padding: "2rem 1.75rem",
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
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 1rem",
  fontSize: "1.25rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "1rem",
  lineHeight: 1.7,
  color: "var(--ds-text-secondary)",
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
