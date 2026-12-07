import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd } from "../lib/seo/constants";
import { SITE_OWNER } from "../lib/legal/site-owner";

export default function ChinhSachThanhToanPage() {
  const breadcrumbs = [{ name: "Chính sách thanh toán", path: "/chinh-sach-thanh-toan" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Chính sách thanh toán | GrammarPro.io.vn"
        description="Hướng dẫn phương thức thanh toán chuyển khoản VietQR, quy trình xác nhận giao dịch và cam kết bảo mật thanh toán tại GrammarPro.io.vn."
        path="/chinh-sach-thanh-toan"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>CHÍNH SÁCH GIAO DỊCH</span>
        <h1 style={h1Style}>Chính sách thanh toán</h1>
        <p style={metaStyle}>
          Cập nhật lần cuối: 07/12/2026 · Áp dụng cho mọi giao dịch nâng cấp gói VIP tại {SITE_OWNER.brandName}.
        </p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Phương thức thanh toán được hỗ trợ</h2>
          <p style={bodyStyle}>
            Người dùng có thể nâng cấp gói học VIP bằng hình thức <strong>chuyển khoản ngân hàng qua mã VietQR</strong> trực tiếp trên ứng dụng ngân hàng hoặc ví điện tử hỗ trợ QR Napas 247. Mọi mức giá đều được niêm yết công khai bằng Việt Nam Đồng (VNĐ) tại trang{" "}
            <Link href="/bang-gia" style={linkStyle}>Bảng giá</Link> và không phát sinh chi phí ẩn.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Quy trình thanh toán &amp; xác nhận giao dịch</h2>
          <ol style={listStyle}>
            <li>Người dùng đăng nhập tài khoản tại {SITE_OWNER.brandName} và chọn gói VIP phù hợp.</li>
            <li>Hệ thống tạo mã VietQR kèm nội dung chuyển khoản định danh duy nhất cho đơn hàng.</li>
            <li>Người dùng kiểm tra đúng số tiền, tên người thụ hưởng và thực hiện chuyển khoản.</li>
            <li>Hệ thống đối soát tự động (webhook ngân hàng) xác nhận giao dịch trong vòng <strong>10 giây – 2 phút</strong> và hiển thị trạng thái kích hoạt ngay trên màn hình.</li>
          </ol>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Quy định không tự động gia hạn</h2>
          <p style={bodyStyle}>
            {SITE_OWNER.brandName} áp dụng hình thức thanh toán một lần theo chu kỳ gói đã chọn và <strong>không tự động trừ tiền hay tự động gia hạn</strong>. Khi hết thời hạn VIP, tài khoản tự động trở về gói miễn phí mà không phát sinh khoản phí nào.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. An toàn &amp; bảo mật thanh toán</h2>
          <ul style={listStyle}>
            <li>Toàn bộ phiên thanh toán được truyền tải qua giao thức mã hóa HTTPS.</li>
            <li>{SITE_OWNER.brandName} <strong>không thu thập, không yêu cầu và không lưu trữ</strong> số thẻ ngân hàng, mã CVV, mật khẩu ngân hàng hay mã OTP của người dùng.</li>
            <li>Trường hợp chuyển khoản sai nội dung hoặc giao dịch chậm đối soát quá 5 phút, vui lòng liên hệ ngay SĐT/Zalo <strong>{SITE_OWNER.phoneDisplay}</strong> hoặc email <strong>{SITE_OWNER.email}</strong> kèm ảnh biên lai để được hỗ trợ xác nhận thủ công trong vòng 30 phút – 24 giờ.</li>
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
