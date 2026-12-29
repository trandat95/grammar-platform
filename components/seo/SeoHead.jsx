import Head from "next/head";
import {
  SITE_NAME,
  SITE_DISPLAY_NAME,
  DEFAULT_OG_IMAGE,
  buildCanonicalUrl,
  sanitizePublicText,
} from "../../lib/seo/constants";

/**
 * Milestone 5.1: Standardized SEO Head Component
 * - Deterministic Canonical URL, OpenGraph, Twitter Card & JSON-LD
 * - Automatic IP Hygiene sanitization on title & description
 */
function clampMetaDescription(rawText, maxChars = 155) {
  const clean = String(rawText || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars - 1);
  const lastBreak = Math.max(
    sliced.lastIndexOf(". "),
    sliced.lastIndexOf("; "),
    sliced.lastIndexOf(", "),
    sliced.lastIndexOf(" ")
  );
  const trimmed = (lastBreak >= 95 ? sliced.slice(0, lastBreak) : sliced).replace(/[,;:\s–-]+$/, "");
  return trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
}

export default function SeoHead({
  title,
  description,
  path = "/",
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  noIndex = false,
  jsonLd = null,
}) {
  const safeTitle = sanitizePublicText(title || `${SITE_NAME} — Tự học Ngữ pháp Tiếng Anh & Luyện thi TOEIC`);
  let fullTitle = safeTitle;
  if (!/grammarpro/i.test(safeTitle)) {
    if (safeTitle.length <= 44) {
      fullTitle = `${safeTitle} | ${SITE_DISPLAY_NAME}`;
    } else if (safeTitle.length <= 49) {
      fullTitle = `${safeTitle} | ${SITE_NAME}`;
    }
  }
  const safeDescription = clampMetaDescription(sanitizePublicText(description || ""), 155);
  const canonicalUrl = buildCanonicalUrl(path);
  const resolvedOgImage = ogImage && ogImage.startsWith("http") ? ogImage : DEFAULT_OG_IMAGE;

  const jsonLdList = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : jsonLd ? [jsonLd] : [];

  return (
    <Head>
      <title key="title">{fullTitle}</title>
      {safeDescription && <meta key="description" name="description" content={safeDescription} />}
      <link key="canonical" rel="canonical" href={canonicalUrl} />
      <link key="hreflang-vi" rel="alternate" hrefLang="vi-VN" href={canonicalUrl} />
      <link key="hreflang-default" rel="alternate" hrefLang="x-default" href={canonicalUrl} />
      {!noIndex && (
        <link
          key="llms-txt"
          rel="alternate"
          type="text/plain"
          href="https://grammarpro.io.vn/llms.txt"
          title="GrammarPro LLM & AI Search Knowledge Index"
        />
      )}
      <meta
        key="robots"
        name="robots"
        content={
          noIndex
            ? "noindex, follow"
            : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        }
      />

      <meta key="og:type" property="og:type" content={ogType} />
      <meta key="og:site_name" property="og:site_name" content={SITE_DISPLAY_NAME} />
      <meta key="og:locale" property="og:locale" content="vi_VN" />
      <meta key="og:url" property="og:url" content={canonicalUrl} />
      <meta key="og:title" property="og:title" content={fullTitle} />
      {safeDescription && <meta key="og:description" property="og:description" content={safeDescription} />}
      <meta key="og:image" property="og:image" content={resolvedOgImage} />
      <meta key="og:image:width" property="og:image:width" content="1200" />
      <meta key="og:image:height" property="og:image:height" content="630" />

      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:title" name="twitter:title" content={fullTitle} />
      {safeDescription && <meta key="twitter:description" name="twitter:description" content={safeDescription} />}
      <meta key="twitter:image" name="twitter:image" content={resolvedOgImage} />

      {jsonLdList.map((schema, idx) => (
        <script
          key={`jsonld-${idx}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </Head>
  );
}
