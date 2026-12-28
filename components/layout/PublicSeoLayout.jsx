import { useState } from "react";
import Link from "next/link";
import GrammarProLogo from "../ui-2026/GrammarProLogo";
import DynamicLinkJuiceStrip from "../seo/DynamicLinkJuiceStrip";
import { SITE_OWNER, LEGAL_POLICY_LINKS } from "../../lib/legal/site-owner";

const SEO_NAV_LINKS = [
  { href: "/ngu-phap", label: "Ngữ pháp" },
  { href: "/de-thi-thpt", label: "Đề THPT" },
  { href: "/de-thi-toeic", label: "Đề TOEIC" },
  { href: "/tu-vung-toeic", label: "Từ vựng" },
  { href: "/phan-biet", label: "Phân biệt từ" },
  { href: "/nghe-chep-chinh-ta", label: "Nghe chép" },
  { href: "/cong-cu/phan-tich-cau", label: "Bóc tách câu" },
  { href: "/bai-viet", label: "Bài viết" },
];

/**
 * Milestone 5.1 + M9.1: Lightweight Public SEO Layout
 * - Reuses 100% Design System CSS tokens (zero hardcoded HEX violations)
 * - Strict border-box & zero horizontal overflow on 390px mobile
 * - Compact <= 64px mobile header with toggleable menu drawer
 */
export default function PublicSeoLayout({ children, breadcrumbs = [] }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div
      className="ge-public-seo-root"
      style={{
        minHeight: "100vh",
        width: "100%",
        maxWidth: "100vw",
        overflowX: "clip",
        boxSizing: "border-box",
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
          width: "100%",
          boxSizing: "border-box",
          backgroundColor: "var(--ds-card)",
          borderBottom: "1px solid var(--ds-border)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div
          style={{
            maxWidth: "1120px",
            width: "100%",
            boxSizing: "border-box",
            margin: "0 auto",
            padding: "0.55rem 1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <Link
            href="/"
            className="ds-focusable"
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: "44px", flexShrink: 0 }}
            aria-label="GrammarPro.io.vn — Về trang chủ"
          >
            <GrammarProLogo variant="header" />
          </Link>

          {/* Desktop nav (>= 768px) */}
          <nav
            aria-label="Điều hướng chính"
            className="ge-mobile-hide"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.45rem",
              flexWrap: "wrap",
            }}
          >
            {SEO_NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="ds-focusable" style={navLinkStyle}>
                {item.label}
              </Link>
            ))}
            <Link
              href="/"
              className="ds-focusable"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "40px",
                padding: "0.45rem 1rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontWeight: 700,
                fontSize: "0.85rem",
                textDecoration: "none",
              }}
            >
              Vào học ngay
            </Link>
          </nav>

          {/* Mobile compact actions (< 768px) */}
          <div className="ge-show-mobile-only" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <Link
              href="/"
              className="ds-focusable"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "38px",
                padding: "0.35rem 0.85rem",
                borderRadius: "10px",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontWeight: 700,
                fontSize: "0.8rem",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Vào học
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu điều hướng"}
              className="ds-focusable"
              style={{
                minWidth: "40px",
                minHeight: "38px",
                padding: "0.35rem 0.6rem",
                borderRadius: "10px",
                border: "1px solid var(--ds-border)",
                backgroundColor: "var(--ds-bg-elevated)",
                color: "var(--ds-text-heading)",
                fontWeight: 700,
                fontSize: "0.9rem",
                cursor: "pointer",
              }}
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Menu di động"
            style={{
              borderTop: "1px solid var(--ds-border)",
              padding: "0.65rem 1rem 0.85rem",
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "0.45rem",
              backgroundColor: "var(--ds-card)",
              boxSizing: "border-box",
            }}
          >
            {SEO_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="ds-focusable"
                style={{
                  ...navLinkStyle,
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border-subtle)",
                  borderRadius: "8px",
                  justifyContent: "center",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main
        id="main-content"
        style={{
          flex: 1,
          width: "100%",
          maxWidth: "1040px",
          boxSizing: "border-box",
          margin: "0 auto",
          padding: "1.5rem 1rem 3rem",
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

      <DynamicLinkJuiceStrip />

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
            <h2 style={footerHeadingStyle}>Học liệu cốt lõi</h2>
            <ul style={footerListStyle}>
              <li>
                <Link href="/ngu-phap" style={footerLinkStyle}>
                  12 Chuyên đề Ngữ pháp (50 bài)
                </Link>
              </li>
              <li>
                <Link href="/de-thi-thpt" style={footerLinkStyle}>
                  58 Đề Sở GD &amp; Chuyên THPT 2027
                </Link>
              </li>
              <li>
                <Link href="/de-thi-toeic" style={footerLinkStyle}>
                  40 Đề Mô phỏng TOEIC
                </Link>
              </li>
              <li>
                <Link href="/tu-vung-toeic" style={footerLinkStyle}>
                  1.919 Từ vựng TOEIC IPA US
                </Link>
              </li>
              <li>
                <Link href="/phan-biet" style={footerLinkStyle}>
                  Phân biệt Cặp từ Dễ nhầm
                </Link>
              </li>
              <li>
                <Link href="/nghe-chep-chinh-ta" style={footerLinkStyle}>
                  Nghe chép Chính tả Studio 3.0
                </Link>
              </li>
              <li>
                <Link href="/bai-viet" style={footerLinkStyle}>
                  Cẩm nang &amp; Lộ trình Ôn thi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 style={footerHeadingStyle}>Số liệu thực nghiệm &amp; Công cụ</h2>
            <ul style={footerListStyle}>
              <li>
                <Link href="/thong-ke-de-thi-tieng-anh-thpt" style={footerLinkStyle}>
                  Thống kê Ma trận 81 Đề THPT
                </Link>
              </li>
              <li>
                <Link href="/thong-ke-de-thi-toeic" style={footerLinkStyle}>
                  Thống kê 4.000 Câu TOEIC Reading
                </Link>
              </li>
              <li>
                <Link href="/thong-ke-nghe-tieng-anh-toeic" style={footerLinkStyle}>
                  Thống kê 1.620 Bài Nghe &amp; Nối Âm
                </Link>
              </li>
              <li>
                <Link href="/top-loi-ngu-phap-nguoi-viet" style={footerLinkStyle}>
                  Top 15 Bẫy Ngữ pháp Người Việt
                </Link>
              </li>
              <li>
                <Link href="/toeic/diagnostic" style={footerLinkStyle}>
                  Test Chẩn đoán Trình độ TOEIC
                </Link>
              </li>
              <li>
                <Link href="/cong-cu/phan-tich-cau" style={footerLinkStyle}>
                  Bóc tách Cấu trúc Câu X-Ray
                </Link>
              </li>
              <li>
                <Link href="/cong-cu/tinh-diem-toeic" style={footerLinkStyle}>
                  Tính điểm Quy đổi TOEIC 990
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 style={footerHeadingStyle}>Về GrammarPro &amp; Pháp lý</h2>
            <ul style={footerListStyle}>
              <li>
                <Link href="/ve-chung-toi" style={footerLinkStyle}>
                  Ban Biên soạn &amp; Phương pháp
                </Link>
              </li>
              <li>
                <Link href="/lich-thi-toeic" style={footerLinkStyle}>
                  Lịch thi TOEIC cập nhật
                </Link>
              </li>
              <li>
                <Link href="/lien-he" style={footerLinkStyle}>
                  Góp ý &amp; Liên hệ
                </Link>
              </li>
              {LEGAL_POLICY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} style={footerLinkStyle}>
                    {item.label}
                  </Link>
                </li>
              ))}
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
            flexDirection: "column",
            gap: "0.45rem",
            lineHeight: 1.6,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem 1.25rem", alignItems: "center" }}>
            <span style={{ display: "inline-flex", flexWrap: "wrap", gap: "0.65rem", alignItems: "center" }}>
              <strong>Kênh chính thức:</strong>
              <a href={SITE_OWNER.facebookHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", textDecoration: "none", fontWeight: 600 }}>
                Facebook
              </a>
              <span>·</span>
              <a href={SITE_OWNER.youtubeHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", textDecoration: "none", fontWeight: 600 }}>
                YouTube
              </a>
              <span>·</span>
              <a href={SITE_OWNER.tiktokHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", textDecoration: "none", fontWeight: 600 }}>
                TikTok
              </a>
              <span>·</span>
              <a href={SITE_OWNER.zaloHref} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", textDecoration: "none", fontWeight: 600 }}>
                Zalo Admin
              </a>
            </span>
            <span>© 2026 {SITE_OWNER.brandName}</span>
          </div>
          <div style={{ fontSize: "0.76rem", color: "var(--ds-text-muted)", paddingTop: "0.25rem" }}>
            {SITE_OWNER.aiDisclosureShort}{" "}
            <Link href="/ve-chung-toi#phuong-phap-bien-soan" style={{ color: "var(--ds-accent)", textDecoration: "none", fontWeight: 600 }}>
              Quy chuẩn biên soạn &amp; dữ liệu
            </Link>
          </div>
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
