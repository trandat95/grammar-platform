/**
 * Milestone 5.1: Centralized SEO Metadata, JSON-LD Builders & IP Hygiene Sanitizer
 * - Strict Brand & IP Hygiene: zero third-party textbook author or exam publisher mentions
 * - 100% GrammarPro proprietary curriculum positioning
 */

export const SITE_URL = "https://grammarpro.io.vn";
export const SITE_NAME = "GrammarPro";
export const SITE_DISPLAY_NAME = "GrammarPro.io.vn";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-grammarpro.png`;

export const OFFICIAL_SOCIAL_LINKS = [
  {
    id: "facebook",
    label: "Facebook Fanpage",
    handle: "GrammarPro Vietnam",
    url: "https://www.facebook.com/Grammarprovn",
  },
  {
    id: "tiktok",
    label: "TikTok",
    handle: "@grammarpro7",
    url: "https://www.tiktok.com/@grammarpro7",
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: "@grammarprovn",
    url: "https://www.youtube.com/@grammarprovn",
  },
];

export const SOCIAL_SAME_AS = OFFICIAL_SOCIAL_LINKS.map((item) => item.url);

export const SITE_DESCRIPTION =
  "Nền tảng tự học Ngữ pháp Tiếng Anh chuẩn hóa và luyện thi TOEIC thông minh ứng dụng AI & Data Science: 12 chuyên đề, 53 bài học trực quan, 1.000 từ vựng FSRS-4.5 và lộ trình cá nhân hóa cho người Việt.";

/**
 * Restricted third-party author/publisher trademarks that MUST NEVER appear
 * on any public-facing SEO page, meta tag, JSON-LD, or sitemap.
 */
export const RESTRICTED_PUBLIC_TERMS = [
  /mai\s+lan\s+h[uư][oơ]ng/gi,
  /h[aà]\s+thanh\s+uy[eê]n/gi,
  /\bets(?:\s*202[0-9])?\b/gi,
  /\bhacker(?:s)?(?:\s*[1-9])?\b/gi,
  /\biig(?:\s+vi[eệ]t\s+nam)?\b/gi,
  /\b(?:tailieuchuan|loigiaihay|vietjack|tuyensinh247|hocmai)(?:\.[a-z]+)?\b/gi,
  /\bmoon\.vn\b/gi,
];

/**
 * Sanitizes public text to guarantee zero leaks of restricted third-party names.
 */
export function sanitizePublicText(input) {
  if (typeof input !== "string" || !input) return "";
  let out = input;
  for (const pattern of RESTRICTED_PUBLIC_TERMS) {
    out = out.replace(pattern, "").replace(/\s{2,}/g, " ");
  }
  return out.trim();
}

export function buildCanonicalUrl(path = "/") {
  const clean = String(path || "/").startsWith("/") ? String(path || "/") : `/${path}`;
  if (clean === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${clean.replace(/\/+$/, "")}`;
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: [SITE_DISPLAY_NAME, "GrammarPro Vietnam"],
    url: `${SITE_URL}/`,
    inLanguage: "vi",
    description: SITE_DESCRIPTION,
  };
}

export function buildOrganizationJsonLd(sameAs = SOCIAL_SAME_AS) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: [SITE_DISPLAY_NAME],
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/apple-touch-icon.png`,
    ...(Array.isArray(sameAs) && sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildBreadcrumbJsonLd(items = []) {
  const list = [
    { name: "Trang chủ", path: "/" },
    ...items.filter((i) => i && i.name && i.path),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: list.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: sanitizePublicText(item.name),
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildLearningResourceJsonLd({
  name,
  description,
  path,
  educationalLevel = "Beginner to Advanced",
  about = null,
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: sanitizePublicText(name),
    description: sanitizePublicText(description),
    url: buildCanonicalUrl(path),
    inLanguage: "vi",
    isAccessibleForFree: true,
    educationalLevel,
    ...(about ? { about } : { about: { "@type": "Language", name: "Tiếng Anh", alternateName: "en" } }),
  };
}

export function buildFaqJsonLd(faqs = []) {
  const valid = faqs.filter((f) => f && f.question && f.answer);
  if (valid.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: valid.map((f) => ({
      "@type": "Question",
      name: sanitizePublicText(f.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: sanitizePublicText(f.answer),
      },
    })),
  };
}

export function buildDatasetJsonLd({
  name,
  description,
  path,
  dateModified = "2026-12-17",
  keywords = [],
  variableMeasured = [],
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: sanitizePublicText(name),
    description: sanitizePublicText(description),
    url: buildCanonicalUrl(path),
    inLanguage: "vi",
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    dateModified,
    creator: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    ...(Array.isArray(keywords) && keywords.length > 0
      ? { keywords: keywords.map((k) => sanitizePublicText(k)) }
      : {}),
    ...(Array.isArray(variableMeasured) && variableMeasured.length > 0
      ? { variableMeasured: variableMeasured.map((v) => sanitizePublicText(v)) }
      : {}),
  };
}

/**
 * Core static public routes included in sitemap.xml (M5.1).
 * M5.2 & M5.3 will append programmatic routes cleanly.
 */
export const CORE_SITEMAP_ROUTES = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/toeic/diagnostic", changefreq: "weekly", priority: "0.9" },
  { path: "/cong-cu/phan-tich-cau", changefreq: "weekly", priority: "0.9" },
  { path: "/cong-cu/tinh-diem-toeic", changefreq: "weekly", priority: "0.9" },
  { path: "/thong-ke-de-thi-tieng-anh-thpt", changefreq: "monthly", priority: "0.9", lastmod: "2026-12-17" },
  { path: "/top-loi-ngu-phap-nguoi-viet", changefreq: "monthly", priority: "0.9" },
  { path: "/lich-thi-toeic", changefreq: "weekly", priority: "0.8" },
  { path: "/ve-chung-toi", changefreq: "monthly", priority: "0.7" },
  { path: "/lien-he", changefreq: "monthly", priority: "0.5" },
  { path: "/dieu-khoan", changefreq: "yearly", priority: "0.3" },
  { path: "/bao-mat", changefreq: "yearly", priority: "0.3" },
];
