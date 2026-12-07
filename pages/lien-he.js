import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd, buildOrganizationJsonLd, OFFICIAL_SOCIAL_LINKS } from "../lib/seo/constants";
import { SITE_OWNER } from "../lib/legal/site-owner";

export default function LienHePage() {
  const breadcrumbs = [{ name: "Liên hệ", path: "/lien-he" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Liên hệ & Góp ý | GrammarPro.io.vn"
        description="Kênh tiếp nhận góp ý nội dung, báo lỗi kỹ thuật, hỗ trợ thanh toán VietQR và yêu cầu về dữ liệu cá nhân tại GrammarPro.io.vn."
        path="/lien-he"
        jsonLd={[buildOrganizationJsonLd(), buildBreadcrumbJsonLd(breadcrumbs)]}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>HỖ TRỢ & GÓP Ý</span>
          <h1 style={h1Style}>Liên hệ đội ngũ GrammarPro</h1>
          <p style={leadStyle}>
            Chúng tôi đọc mọi phản hồi về chất lượng bài học, lời giải câu hỏi, trải nghiệm trên thiết bị di động và các yêu cầu hỗ trợ tài khoản.
          </p>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
          <div style={cardStyle}>
            <h2 style={h2Style}>Hỗ trợ tài khoản &amp; Thanh toán VIP</h2>
            <p style={bodyStyle}>
              Nếu giao dịch VietQR của bạn chưa tự động kích hoạt sau 2 phút, chuyển nhầm nội dung hoặc cần hỗ trợ mã ưu đãi, hãy nhắn trực tiếp Zalo hoặc Facebook kèm mã đơn hàng để đội ngũ đối soát ngay.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "0.85rem" }}>
              <a
                href="https://zalo.me/0901569147"
                target="_blank"
                rel="noopener noreferrer"
                className="ds-focusable"
                style={ctaStyle}
              >
                Nhắn Zalo: 0901 569 147
              </a>
              <a
                href="https://www.facebook.com/Grammarprovn"
                target="_blank"
                rel="noopener noreferrer"
                className="ds-focusable"
                style={{
                  ...ctaStyle,
                  backgroundColor: "var(--ds-bg-subtle)",
                  color: "var(--ds-text-heading)",
                  border: "1px solid var(--ds-border)",
                }}
              >
                Nhắn Facebook GrammarPro
              </a>
            </div>
            <p style={{ margin: "0.75rem 0 0", fontWeight: 700, color: "var(--ds-accent)", fontSize: "0.88rem" }}>
              Email: trandat120995@gmail.com
            </p>
          </div>

          <div style={cardStyle}>
            <h2 style={h2Style}>Báo lỗi nội dung & Đề xuất tính năng</h2>
            <p style={bodyStyle}>
              Khi đang làm bài trên ứng dụng, bạn có thể bấm trực tiếp nút <strong>Báo lỗi</strong> tại mỗi câu hỏi để hệ thống tự đính kèm mã câu hỏi, giúp đội ngũ biên tập xử lý nhanh nhất.
            </p>
            <div style={{ marginTop: "0.85rem" }}>
              <Link href="/" className="ds-focusable" style={ctaStyle}>
                Mở ứng dụng GrammarPro
              </Link>
            </div>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Kênh cộng đồng chính thức của GrammarPro</h2>
          <p style={bodyStyle}>
            Theo dõi mẹo ngữ pháp thực chiến, video ngắn dễ nhớ và lộ trình tự học tiếng Anh mới nhất trên các kênh chính thức:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1rem" }}>
            {OFFICIAL_SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer me"
                className="ds-focusable"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  minHeight: "44px",
                  padding: "0.55rem 1rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-bg-subtle)",
                  border: "1px solid var(--ds-border)",
                  color: "var(--ds-text-heading)",
                  fontWeight: 700,
                  fontSize: "0.875rem",
                  textDecoration: "none",
                }}
              >
                <span>{item.label}</span>
                <span style={{ color: "var(--ds-text-secondary)", fontWeight: 500 }}>({item.handle})</span>
              </a>
            ))}
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Thông tin chủ sở hữu website</h2>
          <ul style={{ margin: "0.5rem 0 0", paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.94rem", lineHeight: 1.65, color: "var(--ds-text)" }}>
            <li><strong>Chủ sở hữu:</strong> {SITE_OWNER.ownerName} ({SITE_OWNER.ownerType})</li>
            <li><strong>Mã số thuế cá nhân:</strong> {SITE_OWNER.taxId}</li>
            <li><strong>Địa chỉ liên hệ:</strong> {SITE_OWNER.address}</li>
            <li><strong>Điện thoại / Zalo:</strong> {SITE_OWNER.phoneDisplay}</li>
            <li><strong>Email:</strong> {SITE_OWNER.email}</li>
          </ul>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Yêu cầu về dữ liệu cá nhân</h2>
          <p style={bodyStyle}>
            Theo quy định tại <Link href="/bao-mat" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Chính sách quyền riêng tư</Link>, bạn có quyền yêu cầu truy cập, chỉnh sửa hoặc xóa toàn bộ dữ liệu tài khoản của mình bằng cách gửi email từ địa chỉ đã đăng ký tới <strong>trandat120995@gmail.com</strong> với tiêu đề <em>[Yêu cầu dữ liệu cá nhân]</em>.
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
  padding: "1.75rem",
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

const h1Style = {
  margin: "0 0 0.75rem",
  fontSize: "clamp(1.6rem, 3vw, 2.1rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const h2Style = {
  margin: "0 0 0.65rem",
  fontSize: "1.1rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "1rem",
  lineHeight: 1.7,
  color: "var(--ds-text-secondary)",
};

const bodyStyle = {
  margin: 0,
  fontSize: "0.92rem",
  lineHeight: 1.7,
  color: "var(--ds-text-secondary)",
};

const ctaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.55rem 1.1rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.875rem",
  textDecoration: "none",
};
