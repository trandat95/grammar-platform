import { useEffect, useState } from "react";
import Link from "next/link";

const INITIAL_LINKS = [
  { href: "/phan-biet/affect-va-effect", label: "Phân biệt Affect và Effect (Bảng 3 giây)", tag: "Phân biệt từ" },
  { href: "/phan-biet/economic-va-economical", label: "Phân biệt Economic và Economical (Part 5)", tag: "Phân biệt từ" },
  { href: "/de-thi-toeic/de-mo-phong-01/dap-an", label: "Đáp án Đề Mô phỏng 01 & 5 câu bẫy X-Ray", tag: "Đáp án TOEIC" },
  { href: "/phan-biet/rise-va-raise", label: "Phân biệt Rise và Raise (Nội / Ngoại động từ)", tag: "Phân biệt từ" },
];

/**
 * Phase 4 — Auto Internal Link Juice Strip
 * Placed inside PublicSeoLayout so every newly published AI Pillar immediately receives
 * contextual internal links from high-traffic Power Pages (zero manual edits).
 */
export default function DynamicLinkJuiceStrip() {
  const [links, setLinks] = useState(INITIAL_LINKS);

  useEffect(() => {
    let active = true;
    fetch("/api/seo/featured-links")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.links) && json.links.length > 0) {
          setLinks(json.links);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <aside
      aria-label="Chủ đề Ngữ pháp và TOEIC nổi bật"
      style={{
        maxWidth: "1120px",
        width: "100%",
        boxSizing: "border-box",
        margin: "0 auto 1.5rem",
        padding: "0 1rem",
      }}
    >
      <div
        style={{
          backgroundColor: "var(--ds-card)",
          border: "1px solid var(--ds-card-border)",
          borderRadius: "var(--ds-radius-xl, 16px)",
          padding: "1.15rem 1.35rem",
        }}
      >
        <div
          style={{
            fontSize: "0.8rem",
            fontWeight: 800,
            color: "var(--ds-accent)",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            marginBottom: "0.65rem",
          }}
        >
          Chủ đề Ngữ pháp &amp; TOEIC mới cập nhật
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "0.6rem",
          }}
        >
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="ds-focusable"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
                padding: "0.65rem 0.85rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                backgroundColor: "var(--ds-bg-elevated)",
                border: "1px solid var(--ds-border)",
                textDecoration: "none",
              }}
            >
              <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--ds-accent)" }}>
                {item.tag}
              </span>
              <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.4 }}>
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
