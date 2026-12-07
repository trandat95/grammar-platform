import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd } from "../lib/seo/constants";
import { SITE_OWNER } from "../lib/legal/site-owner";

export default function ChinhSachHoanTienPage() {
  const breadcrumbs = [{ name: "Chính sách hoàn tiền & khiếu nại", path: "/chinh-sach-hoan-tien" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Chính sách hoàn tiền, hủy gói & giải quyết khiếu nại | GrammarPro.io.vn"
        description="Quy định điều kiện hoàn tiền, hủy gói dịch vụ VIP và quy trình tiếp nhận, giải quyết khiếu nại khách hàng tại GrammarPro.io.vn."
        path="/chinh-sach-hoan-tien"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>BẢO VỆ QUYỀN LỢI NGƯỜI HỌC</span>
        <h1 style={h1Style}>Chính sách hoàn tiền &amp; giải quyết khiếu nại</h1>
        <p style={metaStyle}>
          Cập nhật lần cuối: 07/12/2026 · Minh bạch quyền lợi hoàn trả và cơ chế hỗ trợ khách hàng tại {SITE_OWNER.brandName}.
        </p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Các trường hợp được hoàn tiền 100%</h2>
          <ul style={listStyle}>
            <li>Người dùng đã chuyển khoản thành công nhưng hệ thống gặp lỗi kỹ thuật không thể kích hoạt gói VIP trong vòng 24 giờ kể từ lúc nhận được yêu cầu hỗ trợ.</li>
            <li>Người dùng chuyển khoản trùng lặp (thanh toán 2 lần cho cùng một gói dịch vụ trong cùng thời điểm).</li>
            <li>Dịch vụ thực tế không đúng với tính năng đã công bố công khai tại trang <Link href="/bang-gia" style={linkStyle}>Bảng giá</Link>.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Trường hợp không áp dụng hoàn tiền</h2>
          <p style={bodyStyle}>
            Do tính chất của sản phẩm nội dung số đã được mở khóa quyền truy cập ngay sau khi kích hoạt, các yêu cầu hủy gói vì lý do chủ quan sau khi tài khoản đã kích hoạt và sử dụng nội dung VIP vượt quá <strong>03 ngày</strong> hoặc tài khoản vi phạm <Link href="/dieu-khoan" style={linkStyle}>Điều khoản sử dụng</Link> (chia sẻ thương mại, cào dữ liệu tự động) sẽ không thuộc diện hoàn tiền.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Thời gian &amp; phương thức hoàn tiền</h2>
          <ul style={listStyle}>
            <li>Sau khi xác minh yêu cầu hợp lệ, {SITE_OWNER.brandName} thực hiện hoàn tiền qua <strong>chuyển khoản ngân hàng</strong> về đúng tài khoản người dùng đã thanh toán trong vòng <strong>03 ngày làm việc</strong>.</li>
            <li>Không thu bất kỳ khoản phí xử lý hoàn tiền nào đối với các trường hợp lỗi phát sinh từ hệ thống.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Quy trình tiếp nhận &amp; giải quyết khiếu nại</h2>
          <ol style={listStyle}>
            <li><strong>Bước 1 — Tiếp nhận:</strong> Người dùng gửi khiếu nại qua email <strong>{SITE_OWNER.email}</strong>, Zalo/SĐT <strong>{SITE_OWNER.phoneDisplay}</strong> hoặc trực tiếp tại địa chỉ <strong>{SITE_OWNER.address}</strong> kèm mã giao dịch và mô tả sự việc.</li>
            <li><strong>Bước 2 — Xác minh:</strong> Chủ sở hữu website ({SITE_OWNER.ownerName}) phản hồi xác nhận tiếp nhận trong vòng <strong>24 giờ</strong> và kiểm tra lịch sử giao dịch/hệ thống.</li>
            <li><strong>Bước 3 — Giải quyết:</strong> Đưa ra phương án xử lý thỏa đáng (kích hoạt bù, gia hạn bù hoặc hoàn tiền) trong vòng <strong>03 ngày làm việc</strong>. Trường hợp hai bên chưa đạt được thỏa thuận, mỗi bên có quyền yêu cầu cơ quan quản lý nhà nước có thẩm quyền giải quyết theo quy định pháp luật Việt Nam.</li>
          </ol>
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
