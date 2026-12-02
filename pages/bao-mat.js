import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd } from "../lib/seo/constants";

export default function BaoMatPage() {
  const breadcrumbs = [{ name: "Chính sách quyền riêng tư", path: "/bao-mat" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Chính sách quyền riêng tư & Bảo vệ dữ liệu cá nhân | GrammarPro.io.vn"
        description="Minh bạch cách GrammarPro.io.vn thu thập, bảo vệ bằng Row-Level Security (RLS) và xử lý dữ liệu học tập theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15."
        path="/bao-mat"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>BẢO VỆ DỮ LIỆU CÁ NHÂN</span>
        <h1 style={h1Style}>Chính sách quyền riêng tư</h1>
        <p style={metaStyle}>
          Cập nhật ngày 02/12/2026 · Xây dựng bám sát <strong>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</strong> và <strong>Nghị định 356/2025/NĐ-CP</strong>.
        </p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Dữ liệu chúng tôi thu thập</h2>
          <ul style={listStyle}>
            <li><strong>Thông tin tài khoản (khi đăng ký):</strong> Email, tên hiển thị và ảnh đại diện (nếu đăng nhập bằng Google). Mật khẩu được mã hóa một chiều an toàn; chúng tôi không bao giờ lưu mật khẩu dạng văn bản thuần.</li>
            <li><strong>Dữ liệu học tập:</strong> Tiến độ bài học, kết quả kiểm tra chẩn đoán, lịch sử làm bài, danh sách câu sai, lịch ôn tập FSRS-4.5, chuỗi ngày học (streak) và điểm thành thạo từng chủ điểm. Khi chưa đăng nhập, dữ liệu này chỉ lưu cục bộ trên trình duyệt của bạn (IndexedDB / LocalStorage).</li>
            <li><strong>Dữ liệu thanh toán:</strong> Mã giao dịch đối soát VietQR, gói dịch vụ và thời hạn hiệu lực. Chúng tôi <strong>không thu thập hay lưu trữ số thẻ ngân hàng hay mật khẩu ngân hàng</strong>.</li>
            <li><strong>Thống kê cải thiện bài học (First-Party Telemetry):</strong> Số lượt làm đúng/sai ẩn danh ở cấp độ câu hỏi nhằm cải thiện chất lượng lời giải và độ chính xác thuật toán chẩn đoán. Mọi bản ghi telemetry đều qua bộ lọc loại bỏ thông tin định danh cá nhân (PII Sanitizer).</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Biện pháp bảo vệ dữ liệu</h2>
          <ul style={listStyle}>
            <li>Toàn bộ kết nối được mã hóa HTTPS với chuẩn bảo mật HSTS, CSP và kiểm soát nguồn truy cập nghiêm ngặt.</li>
            <li>Cơ sở dữ liệu PostgreSQL áp dụng <strong>Row-Level Security (RLS) 100%</strong>, đảm bảo mỗi người dùng chỉ truy cập được đúng dữ liệu học tập của chính mình.</li>
            <li>Không bán, trao đổi hoặc chia sẻ dữ liệu cá nhân của người học cho bên thứ ba phục vụ quảng cáo.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Quyền của người dùng đối với dữ liệu cá nhân</h2>
          <p style={bodyStyle}>
            Bạn có toàn quyền xem, xuất, chỉnh sửa hoặc yêu cầu xóa vĩnh viễn dữ liệu tài khoản bất kỳ lúc nào. Để gửi yêu cầu xóa dữ liệu, vui lòng liên hệ qua trang <Link href="/lien-he" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Liên hệ</Link> (email: <strong>support@grammarpro.io.vn</strong>); yêu cầu sẽ được xác minh và xử lý theo đúng thời hạn pháp luật quy định.
          </p>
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

const h1Style = { margin: "0 0 0.4rem", fontSize: "clamp(1.6rem, 3vw, 2.1rem)", fontWeight: 800, color: "var(--ds-text-heading)" };
const metaStyle = { margin: "0 0 1.5rem", fontSize: "0.85rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 };
const sectionStyle = { marginBottom: "1.5rem" };
const h2Style = { margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const bodyStyle = { margin: 0, fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
const listStyle = { margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
