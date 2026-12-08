import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd } from "../lib/seo/constants";
import { SITE_OWNER } from "../lib/legal/site-owner";

export default function BaoMatPage() {
  const breadcrumbs = [{ name: "Chính sách quyền riêng tư", path: "/bao-mat" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Chính sách quyền riêng tư (Zero-PII) | GrammarPro.io.vn"
        description="GrammarPro.io.vn áp dụng kiến trúc Zero-PII: không thu thập email thật, họ tên thật, số điện thoại hay thông tin định danh cá nhân."
        path="/bao-mat"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>KIẾN TRÚC ZERO-PII</span>
        <h1 style={h1Style}>Chính sách quyền riêng tư &amp; Bảo vệ dữ liệu</h1>
        <p style={metaStyle}>
          Cập nhật ngày 08/12/2026 · Thiết kế theo nguyên tắc <strong>Zero-PII (Không thu thập dữ liệu định danh cá nhân)</strong> nhằm bảo vệ tối đa quyền riêng tư của người học.
        </p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Nguyên tắc Không thu thập Dữ liệu Định danh Cá nhân (Zero-PII)</h2>
          <ul style={listStyle}>
            <li><strong>Không thu thập PII:</strong> {SITE_OWNER.brandName} <strong>không</strong> yêu cầu và <strong>không</strong> lưu trữ email thật, họ tên thật, số điện thoại, địa chỉ, ảnh đại diện cá nhân hay dữ liệu đăng nhập mạng xã hội (Google/Facebook OAuth).</li>
            <li><strong>Tài khoản bằng biệt danh (Username-Only):</strong> Người học chỉ tạo tài khoản bằng <strong>Biệt danh (Username)</strong> không định danh và mật khẩu. Hệ thống chủ động chặn nhập định dạng email hoặc số điện thoại khi đăng ký.</li>
            <li><strong>Mã khôi phục (Recovery Code):</strong> Thay vì dùng email thật để đặt lại mật khẩu, hệ thống cấp một Mã khôi phục ngẫu nhiên hiển thị một lần duy nhất khi đăng ký và chỉ lưu bản băm mật mã (hash) trên máy chủ.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Dữ liệu học tập ẩn danh được lưu trữ</h2>
          <ul style={listStyle}>
            <li>Tiến độ bài học, kết quả kiểm tra chẩn đoán, lịch sử làm bài, danh sách câu sai, lịch ôn tập FSRS-4.5, chuỗi ngày học (streak) và điểm thành thạo từng chủ điểm gắn với mã định danh tài khoản ẩn danh (UUID).</li>
            <li>Khi chưa đăng nhập, toàn bộ dữ liệu học tập chỉ lưu cục bộ ngay trên trình duyệt của bạn (IndexedDB / LocalStorage).</li>
            <li>Thống kê cải thiện bài học được khử nhận dạng hoàn toàn và không lưu địa chỉ IP hay thông tin định danh cá nhân.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Toàn quyền tự xóa dữ liệu bất kỳ lúc nào</h2>
          <p style={bodyStyle}>
            Người học có thể chủ động xóa vĩnh viễn tài khoản cùng toàn bộ dữ liệu tiến độ học tập liên quan ngay lập tức thông qua nút <strong>&ldquo;Xóa tài khoản &amp; toàn bộ dữ liệu&rdquo;</strong> trong mục Hồ sơ tài khoản trên ứng dụng, không cần chờ xét duyệt.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Bảo mật kỹ thuật</h2>
          <ul style={listStyle}>
            <li>Toàn bộ kết nối được mã hóa HTTPS với chuẩn bảo mật HSTS, CSP và cơ sở dữ liệu áp dụng <strong>Row-Level Security (RLS) 100%</strong>, đảm bảo mỗi tài khoản chỉ truy cập được đúng dữ liệu học tập của chính mình.</li>
            <li>Không bán, trao đổi hoặc chia sẻ dữ liệu người học cho bên thứ ba phục vụ mục đích quảng cáo.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>5. Kênh hỗ trợ chính thức</h2>
          <p style={bodyStyle}>
            Mọi thắc mắc hoặc góp ý về quyền riêng tư, vui lòng liên hệ đội ngũ {SITE_OWNER.brandName} qua trang{" "}
            <Link href="/lien-he" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Liên hệ</Link>,{" "}
            <a href={SITE_OWNER.zaloHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Zalo Admin</a>{" "}
            hoặc{" "}
            <a href={SITE_OWNER.facebookHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Facebook Fanpage</a>.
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
