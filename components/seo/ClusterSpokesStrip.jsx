import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * 2-Way Topic Cluster Strip (Money Hub -> Long-Tail Spokes)
 * Placed on /ngu-phap, /tu-vung-toeic, /de-thi-toeic to close the 2-way Hub <-> Spoke loop
 * automatically whenever AI publishes new long-tail Pillar articles in that cluster.
 */
export default function ClusterSpokesStrip({
  cluster = "grammar_hub",
  heading = "Cẩm nang & Bài hướng dẫn chuyên sâu trong chủ đề này",
  initialLinks = [],
}) {
  const [links, setLinks] = useState(Array.isArray(initialLinks) ? initialLinks : []);

  useEffect(() => {
    if (Array.isArray(initialLinks) && initialLinks.length > 0) return;
    let active = true;
    fetch(`/api/seo/featured-links?cluster=${encodeURIComponent(cluster)}`)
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
  }, [cluster, initialLinks]);

  if (links.length === 0) return null;

  return (
    <section
      aria-label={heading}
      style={{
        backgroundColor: "var(--ds-card)",
        border: "1px solid var(--ds-card-border)",
        borderRadius: "var(--ds-radius-xl, 16px)",
        padding: "1.5rem",
        boxShadow: "var(--ds-shadow-sm)",
      }}
    >
      <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "var(--ds-accent)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.35rem" }}>
        TOPIC CLUSTER · ĐỌC THÊM CHUYÊN SÂU
      </div>
      <h2 style={{ margin: "0 0 1rem", fontSize: "1.15rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
        {heading}
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.75rem" }}>
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="ds-focusable"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.3rem",
              padding: "0.9rem 1rem",
              borderRadius: "var(--ds-radius-lg, 12px)",
              backgroundColor: "var(--ds-bg-elevated)",
              border: "1px solid var(--ds-border)",
              textDecoration: "none",
            }}
          >
            <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--ds-accent)" }}>{item.tag}</span>
            <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.4 }}>
              {item.label} →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
