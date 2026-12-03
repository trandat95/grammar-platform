import Link from "next/link";
import GrammarProLogo from "../ui-2026/GrammarProLogo";

/**
 * Milestone 5.1: Lightweight Public SEO Layout
 * - Reuses 100% Design System CSS tokens (zero hardcoded HEX violations)
 * - WCAG 2.2 AA touch targets (>= 44px) & focus rings
 * - Multi-column SEO footer with clean internal linking
 */
export default function PublicSeoLayout({ children, breadcrumbs = [] }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--ds-bg)",
        color: "var(--ds-text)",
      }}
    >
      <a
        href="#main-content"
        className="ds-focusable"
        style={{
          position: "absolute",
          left: "-9999px",
          top: "0",
          padding: "0.75rem 1rem",
          backgroundColor: "var(--ds-btn-primary)",
          color: "var(--ds-text-on-accent)",
          zIndex: 100,
        }}
      >
        Chuyển tới nội dung chính
      </a>

      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backgroundColor: "var(--ds-card)",
          borderBottom: "1px solid var(--ds-border)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div
          style={{
            maxWidth: "1120px",
            margin: "0 auto",
            padding: "0.75rem 1.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/"
            className="ds-focusable"
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: "44px" }}
            aria-label="GrammarPro.io.vn — Về trang chủ"
          >
            <GrammarProLogo variant="header" />
          </Link>

          <nav
            aria-label="Điều hướng chính"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              flexWrap: "wrap",
            }}
          >
            <Link href="/ngu-phap" className="ds-focusable" style={navLinkStyle}>
              Ngữ pháp
            </Link>
            <Link href="/tu-vung-toeic" className="ds-focusable" style={navLinkStyle}>
              Từ vựng
            </Link>
            <Link href="/de-thi-toeic" className="ds-focusable" style={navLinkStyle}>
              Đề TOEIC
            </Link>
            <Link href="/cong-cu/phan-tich-cau" className="ds-focusable" style={navLinkStyle}>
              Bóc tách câu
            </Link>
            <Link href="/bai-viet" className="ds-focusable" style={navLinkStyle}>
              Bài viết
            </Link>
            <Link href="/bang-gia" className="ds-focusable" style={navLinkStyle}>
              Bảng giá
            </Link>
            <Link href="/lien-he" className="ds-focusable" style={navLinkStyle}>
              Liên hệ
            </Link>
            <Link
              href="/"
              className="ds-focusable"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "44px",
                padding: "0.5rem 1.1rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontWeight: 700,
                fontSize: "0.875rem",
                textDecoration: "none",
              }}
            >
              Vào học ngay
            </Link>
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        style={{
          flex: 1,
          width: "100%",
          maxWidth: "1040px",
          margin: "0 auto",
          padding: "2rem 1.25rem 3.5rem",
        }}
      >
        {Array.isArray(breadcrumbs) && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" style={{ marginBottom: "1.25rem" }}>
            <ol
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.85rem",
                color: "var(--ds-text-secondary)",
              }}
            >
              <li>
                <Link href="/" style={{ color: "var(--ds-accent)", textDecoration: "none", fontWeight: 600 }}>
                  Trang chủ
                </Link>
              </li>
              {breadcrumbs.map((crumb, idx) => (
                <li key={crumb.path || crumb.name} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                  <span aria-hidden="true">/</span>
                  {idx === breadcrumbs.length - 1 || !crumb.path ? (
                    <span aria-current="page" style={{ color: "var(--ds-text-heading)", fontWeight: 600 }}>
                      {crumb.name}
                    </span>
                  ) : (
                    <Link href={crumb.path} style={{ color: "var(--ds-accent)", textDecoration: "none", fontWeight: 600 }}>
                      {crumb.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {children}
      </main>

      <footer
        style={{
          borderTop: "1px solid var(--ds-border)",
          backgroundColor: "var(--ds-card)",
          padding: "2.5rem 1.25rem",
        }}
      >
        <div
          style={{
            maxWidth: "1120px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "2rem",
          }}
        >
          <div>
            <GrammarProLogo variant="header" />
            <p
              style={{
                marginTop: "0.75rem",
                fontSize: "0.875rem",
                lineHeight: 1.65,
                color: "var(--ds-text-secondary)",
              }}
            >
              Nền tảng tự học Ngữ pháp Tiếng Anh chuẩn hóa và luyện thi TOEIC thích ứng ứng dụng AI & Data Science dành cho người Việt.
            </p>
          </div>

          <div>
            <h2 style={footerHeadingStyle}>Học tập</h2>
            <ul style={footerListStyle}>
              <li>
                <Link href="/ngu-phap" style={footerLinkStyle}>
                  12 Chuyên đề Ngữ pháp (53 bài)
                </Link>
              </li>
              <li>
                <Link href="/?view=diagnostic" style={footerLinkStyle}>
                  Chẩn đoán trình độ AI
                </Link>
              </li>
              <li>
                <Link href="/de-thi-toeic" style={footerLinkStyle}>
                  20 Đề Mô phỏng TOEIC
                </Link>
              </li>
              <li>
                <Link href="/tu-vung-toeic" style={footerLinkStyle}>
                  1.000 Từ vựng TOEIC (FSRS)
                </Link>
              </li>
              <li>
                <Link href="/cong-cu/phan-tich-cau" style={footerLinkStyle}>
                  X-Quang Câu miễn phí
                </Link>
              </li>
              <li>
                <Link href="/cong-cu/tinh-diem-toeic" style={footerLinkStyle}>
                  Tính điểm quy đổi TOEIC
                </Link>
              </li>
              <li>
                <Link href="/top-loi-ngu-phap-nguoi-viet" style={footerLinkStyle}>
                  Top 15 Bẫy Ngữ pháp
                </Link>
              </li>
              <li>
                <Link href="/lich-thi-toeic" style={footerLinkStyle}>
                  Lịch thi & Chiến thuật TOEIC
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 style={footerHeadingStyle}>Về GrammarPro</h2>
            <ul style={footerListStyle}>
              <li>
                <Link href="/ve-chung-toi" style={footerLinkStyle}>
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link href="/bang-gia" style={footerLinkStyle}>
                  Bảng giá & Gói VIP
                </Link>
              </li>
              <li>
                <Link href="/lien-he" style={footerLinkStyle}>
                  Góp ý & Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 style={footerHeadingStyle}>Pháp lý & Dữ liệu</h2>
            <ul style={footerListStyle}>
              <li>
                <Link href="/dieu-khoan" style={footerLinkStyle}>
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link href="/bao-mat" style={footerLinkStyle}>
                  Chính sách quyền riêng tư
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" style={footerLinkStyle}>
                  Sơ đồ trang (Sitemap)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            maxWidth: "1120px",
            margin: "2rem auto 0",
            paddingTop: "1.25rem",
            borderTop: "1px solid var(--ds-border)",
            fontSize: "0.8rem",
            color: "var(--ds-text-secondary)",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <span>© 2026 GrammarPro · grammarpro.io.vn</span>
          <span>Hệ thống Ngữ pháp Tiếng Anh Chuẩn hóa & Luyện thi TOEIC Thích ứng</span>
        </div>
      </footer>
    </div>
  );
}

const navLinkStyle = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "44px",
  padding: "0.4rem 0.75rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  color: "var(--ds-text)",
  fontSize: "0.9rem",
  fontWeight: 600,
  textDecoration: "none",
};

const footerHeadingStyle = {
  margin: "0 0 0.75rem",
  fontSize: "0.9rem",
  fontWeight: 700,
  color: "var(--ds-text-heading)",
};

const footerListStyle = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
};

const footerLinkStyle = {
  fontSize: "0.875rem",
  color: "var(--ds-text-secondary)",
  textDecoration: "none",
};
