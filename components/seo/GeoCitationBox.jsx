import { useState } from "react";
import { KitIcon } from "../ui-2026/KitIcon";

/**
 * Phase 14 (M14.1): White-Hat Citation & Open Data Box (Natural Backlink + Brand Co-occurrence Magnet)
 * Zero OS Emojis — uses KitIcon + semantic `--ds-*` design tokens.
 */
export default function GeoCitationBox({
  title,
  canonicalUrl,
  dateModified = "2026-12-17",
  jsonDataUrl = "",
}) {
  const [copiedMode, setCopiedMode] = useState("");

  const blogCitation = `Nguồn: ${title} — GrammarPro.io.vn (cập nhật ${dateModified}). Xem báo cáo chi tiết tại ${canonicalUrl}`;
  const apaCitation = `GrammarPro.io.vn. (${dateModified.slice(0, 4)}). ${title} [Dataset]. ${canonicalUrl}`;

  const handleCopy = async (text, mode) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedMode(mode);
        setTimeout(() => setCopiedMode(""), 2500);
      }
    } catch {}
  };

  return (
    <section
      aria-label="Trích dẫn nguồn dữ liệu mở"
      style={{
        backgroundColor: "var(--ds-card)",
        border: "1px solid var(--ds-accent-border)",
        borderRadius: "var(--ds-radius-xl, 16px)",
        padding: "1.25rem 1.35rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
          <KitIcon name="clipboard" size={16} color="var(--ds-accent)" />
          <span>Trích dẫn nguồn &amp; Dữ liệu mở (CC BY-NC 4.0)</span>
        </div>
        {jsonDataUrl && (
          <a
            href={jsonDataUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.32rem",
              fontSize: "0.78rem",
              fontWeight: 800,
              color: "var(--ds-accent)",
              textDecoration: "underline",
            }}
          >
            <KitIcon name="download" size={13} />
            <span>Tải dữ liệu JSON (Open Data)</span>
          </a>
        )}
      </div>

      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
        Giáo viên, học sinh, tác giả blog và nhà nghiên cứu được phép trích dẫn miễn phí các bảng số liệu thực nghiệm này khi ghi rõ nguồn <strong>GrammarPro.io.vn</strong>.
      </p>

      <div
        style={{
          padding: "0.75rem 0.9rem",
          borderRadius: "10px",
          backgroundColor: "var(--ds-bg-elevated)",
          border: "1px solid var(--ds-border)",
          fontSize: "0.81rem",
          fontFamily: "monospace",
          color: "var(--ds-text)",
          lineHeight: 1.55,
          overflowWrap: "anywhere",
        }}
      >
        {blogCitation}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
        <button
          type="button"
          onClick={() => handleCopy(blogCitation, "blog")}
          className="ds-focusable"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.48rem 0.9rem",
            borderRadius: "9px",
            border: "none",
            backgroundColor: "var(--ds-accent)",
            color: "#ffffff",
            fontSize: "0.8rem",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          <KitIcon name={copiedMode === "blog" ? "check" : "clipboard"} size={14} />
          <span>{copiedMode === "blog" ? "Đã sao chép trích dẫn!" : "Sao chép trích dẫn (Blog / Bài viết)"}</span>
        </button>

        <button
          type="button"
          onClick={() => handleCopy(apaCitation, "apa")}
          className="ds-focusable"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.48rem 0.9rem",
            borderRadius: "9px",
            border: "1px solid var(--ds-border)",
            backgroundColor: "var(--ds-bg-elevated)",
            color: "var(--ds-text)",
            fontSize: "0.8rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <KitIcon name={copiedMode === "apa" ? "check" : "book"} size={14} />
          <span>{copiedMode === "apa" ? "Đã sao chép chuẩn APA!" : "Sao chép chuẩn APA"}</span>
        </button>
      </div>
    </section>
  );
}
