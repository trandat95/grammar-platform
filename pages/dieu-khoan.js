import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd } from "../lib/seo/constants";
import { SITE_OWNER } from "../lib/legal/site-owner";

export default function DieuKhoanPage() {
  const breadcrumbs = [{ name: "Điều khoản sử dụng", path: "/dieu-khoan" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Điều khoản sử dụng | GrammarPro.io.vn"
        description="Quy định sử dụng nền tảng tự học tiếng Anh GrammarPro.io.vn, tài khoản người dùng, gói VIP VietQR và quyền sở hữu trí tuệ."
        path="/dieu-khoan"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>PHÁP LÝ</span>
        <h1 style={h1Style}>Điều khoản sử dụng</h1>
        <p style={metaStyle}>Cập nhật lần cuối: 02/12/2026</p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Phạm vi dịch vụ</h2>
          <p style={bodyStyle}>
            GrammarPro.io.vn cung cấp nền tảng tự học Ngữ pháp Tiếng Anh và luyện thi trực tuyến. Khi truy cập hoặc tạo tài khoản trên hệ thống, bạn đồng ý tuân thủ các điều khoản dưới đây.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Tài khoản & Sử dụng hợp lệ</h2>
          <ul style={listStyle}>
            <li>Mỗi tài khoản chỉ dành cho mục đích học tập cá nhân; không chia sẻ tài khoản thương mại hoặc sử dụng công cụ tự động cào dữ liệu (scraping) làm ảnh hưởng tới hệ thống.</li>
            <li>Hệ thống áp dụng cơ chế bảo vệ công bằng (chống gian lận XP/bảng xếp hạng và giới hạn tần suất gọi API) nhằm duy trì môi trường học tập ổn định cho mọi người dùng.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Gói VIP & Thanh toán</h2>
          <ul style={listStyle}>
            <li>Các gói VIP được thanh toán một lần theo chu kỳ hiển thị rõ tại trang <Link href="/bang-gia" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Bảng giá</Link> thông qua chuyển khoản VietQR tự động.</li>
            <li>GrammarPro <strong>không tự động gia hạn</strong>. Quyền lợi VIP tự động hết hiệu lực khi kết thúc thời hạn gói đã mua.</li>
            <li>Trong trường hợp phát sinh lỗi kỹ thuật khiến gói không kích hoạt đúng sau khi chuyển khoản thành công, vui lòng liên hệ <Link href="/lien-he" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>hỗ trợ</Link> để được kích hoạt thủ công hoặc hoàn tiền trong vòng 3 ngày làm việc.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Quyền sở hữu trí tuệ</h2>
          <p style={bodyStyle}>
            Giao diện, mã nguồn, sơ đồ trực quan hóa, lời giải sư phạm biên soạn riêng, hệ thống thẻ từ vựng và các thuật toán chẩn đoán thuộc quyền sở hữu của GrammarPro. Nghiêm cấm sao chép hàng loạt nhằm mục đích thương mại khi chưa có sự đồng ý bằng văn bản.
          </p>
        </section>

        <section id="minh-bach-ai" style={sectionStyle}>
          <h2 style={h2Style}>5. Minh bạch nội dung do AI tạo lập &amp; Miễn trừ trách nhiệm</h2>
          <ul style={listStyle}>
            <li>
              <strong>Nguồn gốc nội dung AI:</strong> Toàn bộ bài học ngữ pháp, câu hỏi luyện tập, đề thi mô phỏng, lời giải chi tiết, câu ví dụ từ vựng, bài viết hướng dẫn và âm thanh luyện nghe trên {SITE_OWNER.brandName} được <strong>tạo lập bởi hệ thống trí tuệ nhân tạo (AI-Generated Educational Content)</strong> và định dạng sư phạm cho mục đích tự học cá nhân.
            </li>
            <li>
              <strong>Độc lập với tổ chức khảo thí:</strong> {SITE_OWNER.brandName} là nền tảng phần mềm tự học độc lập, không liên kết, không đại diện và không sử dụng đề thi chính thức của bất kỳ tổ chức khảo thí quốc tế nào.
            </li>
            <li>
              <strong>Cơ chế tiếp nhận báo lỗi &amp; hiệu đính:</strong> Dù hệ thống đã áp dụng quy trình kiểm tra tự động, nội dung do AI tạo lập vẫn có thể phát sinh sai sót học thuật hoặc diễn đạt chưa tối ưu. Người học có thể gửi góp ý/báo lỗi trực tiếp qua email <strong>{SITE_OWNER.email}</strong> hoặc SĐT/Zalo <strong>{SITE_OWNER.phoneDisplay}</strong> để đội ngũ rà soát và hiệu đính kịp thời.
            </li>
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
const metaStyle = { margin: "0 0 1.5rem", fontSize: "0.85rem", color: "var(--ds-text-secondary)" };
const sectionStyle = { marginBottom: "1.5rem" };
const h2Style = { margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const bodyStyle = { margin: 0, fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
const listStyle = { margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
