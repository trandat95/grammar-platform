import React from "react";
import Link from "next/link";
import { SITE_OWNER } from "../../lib/legal/site-owner";

/**
 * Compact, accessible AI-Generated Content transparency badge (strictly var(--ds-*) tokens).
 * Links to /dieu-khoan#minh-bach-ai for full legal disclosure & error-reporting channel.
 */
export default function AiContentBadge({
  label = "Nội dung tạo bởi AI",
  compact = false,
  style = {},
}) {
  return (
    <Link
      href="/dieu-khoan#minh-bach-ai"
      title={SITE_OWNER.aiDisclosureShort}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.3rem",
        padding: compact ? "0.16rem 0.5rem" : "0.24rem 0.65rem",
        borderRadius: "999px",
        border: "1px solid var(--ds-border)",
        backgroundColor: "var(--ds-bg-elevated)",
        color: "var(--ds-text-secondary)",
        fontSize: compact ? "0.7rem" : "0.74rem",
        fontWeight: 700,
        textDecoration: "none",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <span aria-hidden="true" style={{ color: "var(--ds-accent)" }}>
        ✦
      </span>
      <span>{label}</span>
    </Link>
  );
}
