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
        title="Liên hệ & Cộng đồng | GrammarPro.io.vn"
        description="Kênh hỗ trợ tài khoản, hướng dẫn mở khóa VIP qua Zalo Admin và các kênh cộng đồng chính thức Facebook, YouTube, TikTok của GrammarPro.io.vn."
        path="/lien-he"
        jsonLd={[buildOrganizationJsonLd(), buildBreadcrumbJsonLd(breadcrumbs)]}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>HỖ TRỢ &amp; CỘNG ĐỒNG</span>
          <h1 style={h1Style}>Liên hệ đội ngũ GrammarPro</h1>
          <p style={leadStyle}>
            Chúng tôi luôn lắng nghe phản hồi về chất lượng bài học, lời giải câu hỏi, trải nghiệm học tập và hỗ trợ hướng dẫn mở khóa VIP.
          </p>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
          <div style={cardStyle}>
            <h2 style={h2Style}>Hỗ trợ tài khoản &amp; Mở khóa VIP</h2>
            <p style={bodyStyle}>
              Để được hướng dẫn kích hoạt tính năng VIP hoặc nhận hỗ trợ về tài khoản, vui lòng nhắn trực tiếp qua <strong>Zalo Admin</strong> hoặc <strong>Facebook Fanpage</strong> kèm tên đăng nhập (Username) của bạn.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "0.85rem" }}>
              <a
                href={SITE_OWNER.zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ds-focusable"
                style={ctaStyle}
              >
                Liên hệ Zalo Admin
              </a>
              <a
                href={SITE_OWNER.facebookHref}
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
          </div>

          <div style={cardStyle}>
            <h2 style={h2Style}>Báo lỗi nội dung &amp; Đề xuất tính năng</h2>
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
          <h2 style={h2Style}>Kênh truyền thông chính thức của GrammarPro</h2>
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
            <a
              href={SITE_OWNER.zaloHref}
              target="_blank"
              rel="noopener noreferrer"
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
              <span>Zalo Admin</span>
              <span style={{ color: "var(--ds-text-secondary)", fontWeight: 500 }}>(Hỗ trợ trực tiếp)</span>
            </a>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Quyền riêng tư &amp; Tự xóa dữ liệu (Zero-PII)</h2>
          <p style={bodyStyle}>
            Theo <Link href="/bao-mat" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Chính sách quyền riêng tư</Link>, GrammarPro không thu thập email thật hay thông tin cá nhân định danh. Bạn có thể tự xóa toàn bộ tài khoản và dữ liệu học tập bất kỳ lúc nào ngay trong mục <strong>Hồ sơ tài khoản</strong> trên ứng dụng.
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
