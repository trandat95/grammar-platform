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
        description="Quy định sử dụng nền tảng tự học tiếng Anh GrammarPro.io.vn, tài khoản ẩn danh Zero-PII, kích hoạt VIP và quyền sở hữu trí tuệ."
        path="/dieu-khoan"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>ĐIỀU KHOẢN</span>
        <h1 style={h1Style}>Điều khoản sử dụng</h1>
        <p style={metaStyle}>Cập nhật lần cuối: 08/12/2026</p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Phạm vi nền tảng</h2>
          <p style={bodyStyle}>
            {SITE_OWNER.brandName} cung cấp nền tảng phần mềm tự học Ngữ pháp Tiếng Anh và luyện tập trực tuyến. Khi truy cập hoặc tạo tài khoản trên hệ thống, bạn đồng ý tuân thủ các điều khoản dưới đây.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Tài khoản ẩn danh &amp; Sử dụng hợp lệ</h2>
          <ul style={listStyle}>
            <li>Hệ thống áp dụng cơ chế đăng ký bằng biệt danh (Username) không chứa thông tin định danh cá nhân (không nhập tên thật, email hoặc số điện thoại).</li>
            <li>Người dùng có trách nhiệm tự lưu giữ Mã khôi phục (Recovery Code) được cấp một lần khi tạo tài khoản để sử dụng khi quên mật khẩu.</li>
            <li>Mỗi tài khoản chỉ dành cho mục đích tự học cá nhân; không sử dụng công cụ tự động cào dữ liệu (scraping) hoặc gây ảnh hưởng tới hệ thống.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Quyền truy cập tính năng VIP</h2>
          <ul style={listStyle}>
            <li>Website không tích hợp giỏ hàng hay cổng thanh toán trực tuyến.</li>
            <li>Các tính năng học tập nâng cao (VIP) được mở khóa bằng <strong>Mã kích hoạt VIP (VIP Key)</strong> hoặc thông qua hướng dẫn trực tiếp từ{" "}
              <a href={SITE_OWNER.zaloHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Zalo Admin</a>.
            </li>
            <li>Quyền VIP tự động hết hiệu lực khi kết thúc thời hạn kích hoạt và không tự động gia hạn.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Quyền sở hữu trí tuệ</h2>
          <p style={bodyStyle}>
            Giao diện, mã nguồn, sơ đồ trực quan hóa, lời giải sư phạm biên soạn riêng, hệ thống thẻ từ vựng và các thuật toán chẩn đoán thuộc quyền sở hữu của {SITE_OWNER.brandName}. Nghiêm cấm sao chép hàng loạt nhằm mục đích thương mại khi chưa có sự đồng ý bằng văn bản.
          </p>
        </section>

        <section id="minh-bach-ai" style={sectionStyle}>
          <h2 style={h2Style}>5. Minh bạch nội dung do AI tạo lập &amp; Miễn trừ trách nhiệm</h2>
          <ul style={listStyle}>
            <li>
              <strong>Nguồn gốc nội dung AI:</strong> Toàn bộ bài học ngữ pháp, câu hỏi luyện tập, đề mô phỏng, lời giải chi tiết, câu ví dụ từ vựng, bài viết hướng dẫn và âm thanh luyện nghe trên {SITE_OWNER.brandName} được <strong>tạo lập bởi hệ thống trí tuệ nhân tạo (AI-Generated Educational Content)</strong> và định dạng sư phạm cho mục đích tự học cá nhân.
            </li>
            <li>
              <strong>Độc lập với tổ chức khảo thí:</strong> {SITE_OWNER.brandName} là nền tảng phần mềm tự học độc lập, không liên kết, không đại diện và không sử dụng đề thi chính thức của bất kỳ tổ chức khảo thí quốc tế nào.
            </li>
            <li>
              <strong>Tiếp nhận báo lỗi &amp; hiệu đính:</strong> Người học có thể gửi góp ý hoặc báo lỗi trực tiếp trong ứng dụng hoặc qua trang{" "}
              <Link href="/lien-he" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Liên hệ</Link>.
            </li>
          </ul>
        </section>

        <section id="ban-quyen" style={sectionStyle}>
          <h2 style={h2Style}>6. Tuyên bố nhãn hiệu độc lập &amp; Cơ chế Thông báo – Gỡ bỏ (24–48 giờ)</h2>
          <ul style={listStyle}>
            <li>
              <strong>Tuyên bố nhãn hiệu:</strong> Mọi tên kỳ thi chuẩn hóa (như TOEIC) hoặc nhãn hiệu thương mại được nhắc tới trên website thuộc quyền sở hữu của chủ sở hữu hợp pháp tương ứng. Việc đề cập chỉ nhằm mục đích mô tả mục tiêu tự ôn luyện.
            </li>
            <li>
              <strong>Thông báo &amp; Gỡ bỏ:</strong> Nếu bất kỳ cá nhân hoặc tổ chức nào cho rằng nội dung trên nền tảng có dấu hiệu trùng lặp hoặc xâm phạm quyền sở hữu trí tuệ hợp pháp, vui lòng gửi thông báo kèm đường dẫn (URL) qua{" "}
              <a href={SITE_OWNER.facebookHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Facebook Fanpage</a>{" "}
              hoặc{" "}
              <a href={SITE_OWNER.zaloHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Zalo Admin</a>{" "}
              để đội ngũ xác minh và <strong>tạm ẩn hoặc gỡ bỏ trong vòng 24 – 48 giờ</strong>.
            </li>
          </ul>
        </section>

        <section id="gioi-han-trach-nhiem" style={sectionStyle}>
          <h2 style={h2Style}>7. Miễn trừ cam kết điểm số</h2>
          <p style={bodyStyle}>
            Điểm thi thử, điểm chẩn đoán AI và lộ trình gợi ý trên {SITE_OWNER.brandName} chỉ mang tính chất tham khảo phục vụ tự ôn luyện, không phải cam kết hay bảo đảm cho kết quả kỳ thi chứng chỉ thực tế.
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
const metaStyle = { margin: "0 0 1.5rem", fontSize: "0.85rem", color: "var(--ds-text-secondary)" };
const sectionStyle = { marginBottom: "1.5rem" };
const h2Style = { margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const bodyStyle = { margin: 0, fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
const listStyle = { margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
