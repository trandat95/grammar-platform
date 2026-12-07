import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd } from "../lib/seo/constants";
import { SITE_OWNER } from "../lib/legal/site-owner";

export default function ChinhSachCungCapDichVuPage() {
  const breadcrumbs = [{ name: "Chính sách cung cấp dịch vụ", path: "/chinh-sach-cung-cap-dich-vu" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Chính sách cung cấp dịch vụ (Giao nhận sản phẩm số) | GrammarPro.io.vn"
        description="Quy định về hình thức cung cấp dịch vụ số, thời gian kích hoạt tài khoản VIP và phạm vi cung cấp trên nền tảng tự học GrammarPro.io.vn."
        path="/chinh-sach-cung-cap-dich-vu"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>GIAO NHẬN SẢN PHẨM SỐ</span>
        <h1 style={h1Style}>Chính sách cung cấp dịch vụ</h1>
        <p style={metaStyle}>
          Cập nhật lần cuối: 07/12/2026 · Quy định giao nhận dịch vụ trực tuyến theo Nghị định 52/2013/NĐ-CP &amp; Nghị định 85/2021/NĐ-CP.
        </p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Hình thức cung cấp dịch vụ</h2>
          <p style={bodyStyle}>
            Toàn bộ sản phẩm tại {SITE_OWNER.brandName} là <strong>dịch vụ phần mềm và tài liệu tự học trực tuyến (sản phẩm số)</strong>, không có hàng hóa vật lý giao qua đơn vị vận chuyển. Sau khi thanh toán thành công, quyền lợi gói VIP được cấp trực tiếp vào tài khoản người dùng trên hệ thống website {SITE_OWNER.brandName}.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Thời gian kích hoạt dịch vụ</h2>
          <ul style={listStyle}>
            <li><strong>Kích hoạt tự động:</strong> Ngay lập tức (từ <strong>10 giây đến 2 phút</strong>) sau khi hệ thống nhận được xác nhận chuyển khoản VietQR hợp lệ.</li>
            <li><strong>Kích hoạt hỗ trợ thủ công:</strong> Tối đa <strong>24 giờ làm việc</strong> kể từ khi người dùng cung cấp biên lai trong trường hợp ghi sai nội dung chuyển khoản hoặc ngân hàng bảo trì.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Phạm vi cung cấp &amp; điều kiện sử dụng</h2>
          <ul style={listStyle}>
            <li><strong>Phạm vi cung cấp:</strong> Toàn lãnh thổ Việt Nam và quốc tế (chỉ cần thiết bị có kết nối Internet và trình duyệt web).</li>
            <li><strong>Nội dung quyền lợi VIP:</strong> Mở khóa toàn bộ bộ đề mô phỏng, phòng luyện nghe chép chính tả Dictation Studio, hệ thống Flashcard SRS, thống kê tiến độ và công cụ phân tích học tập trong suốt thời hạn gói đã mua (hiển thị chi tiết tại trang <Link href="/bang-gia" style={linkStyle}>Bảng giá</Link>).</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Xử lý gián đoạn dịch vụ</h2>
          <p style={bodyStyle}>
            Nếu hệ thống gặp sự cố kỹ thuật ngoài ý muốn gây gián đoạn truy cập kéo dài trên 24 giờ, {SITE_OWNER.brandName} sẽ chủ động thông báo và cộng bù thời hạn sử dụng tương ứng cho các tài khoản VIP bị ảnh hưởng. Mọi yêu cầu hỗ trợ kỹ thuật vui lòng gửi về <strong>{SITE_OWNER.email}</strong> hoặc SĐT/Zalo <strong>{SITE_OWNER.phoneDisplay}</strong>.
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
  padding: "0.25rem 0.65rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-accent-bg)",
  color: "var(--ds-accent)",
  fontSize: "0.72rem",
  fontWeight: 800,
  letterSpacing: "0.05em",
  marginBottom: "0.65rem",
};
const h1Style = { fontSize: "clamp(1.6rem, 3vw, 2.15rem)", fontWeight: 800, color: "var(--ds-text-heading)", margin: "0 0 0.45rem" };
const metaStyle = { fontSize: "0.85rem", color: "var(--ds-text-muted)", margin: "0 0 1.5rem" };
const sectionStyle = { marginBottom: "1.4rem" };
const h2Style = { fontSize: "1.1rem", fontWeight: 700, color: "var(--ds-text-heading)", margin: "0 0 0.55rem" };
const bodyStyle = { fontSize: "0.95rem", lineHeight: 1.75, color: "var(--ds-text)", margin: 0 };
const listStyle = { margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text)" };
const linkStyle = { color: "var(--ds-accent)", fontWeight: 600 };
