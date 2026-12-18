/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2592000,
  },
  experimental: {
    outputFileTracingIncludes: {
      "/api/toeic/**/*": [
        "./data/toeic/**/*",
        "./data/ds/*_lite.json",
        "./ETS_Corpus_Normalized_Enriched_Database/ETS2024/**/reading.json",
        "./ETS_Corpus_Normalized_Enriched_Database/ETS2024/**/listening.json",
        "./ETS_Corpus_Normalized_Enriched_Database/ETS2026/**/reading.json",
        "./ETS_Corpus_Normalized_Enriched_Database/ETS2026/**/listening.json",
        "./ETS_Corpus_Normalized_Enriched_Database/ETS2026/**/dictation.json",
      ],
      "/api/ds/**/*": [
        "./data/ds/*_lite.json",
      ],
      "/api/diagnostic/**/*": [
        "./data/toeic/**/*",
      ],
      "/api/admin/seo-agent": [
        "./seo-agent/**/*",
      ],
      "/sitemap.xml": [
        "./data/ui/preview_data.json",
        "./data/toeic/flashcards_lite.json",
        "./data/seo/blog_posts.json",
        "./data/seo/confusable_pairs.json",
        "./data/seo/vocab_xray_enrichment.json",
        "./data/seo/thpt_seo_index.json",
      ],
      "/llms.txt": [
        "./data/seo/llms_static_corpus.json",
        "./data/seo/blog_posts.json",
        "./data/seo/confusable_pairs.json",
      ],
      "/llms-full.txt": [
        "./data/seo/llms_static_corpus.json",
        "./data/seo/blog_posts.json",
        "./data/seo/confusable_pairs.json",
      ],
      "/tu-vung-toeic/[slug]": [
        "./data/toeic/flashcards_lite.json",
        "./data/seo/unified_vocab_thpt_bridge.json",
        "./data/toeic/vocab_svg_handcrafted.json",
      ],
      "/de-thi-thpt/[slug]": [
        "./data/seo/thpt_seo_index.json",
        "./data/seo/thpt_exams/*.json",
      ],
      "/de-thi-thpt/[slug]/dap-an": [
        "./data/seo/thpt_seo_index.json",
        "./data/seo/thpt_exams/*.json",
      ],
    },
    outputFileTracingExcludes: {
      "*": [
        "./ETS_Corpus_Normalized_Enriched_Database/*.sqlite",
        "./ETS_Corpus_Normalized_Enriched_Database/*.json",
        "./ETS_Corpus_Normalized_Enriched_Database/**/*.md",
        "./ETS_Corpus_Normalized_Enriched_Database/**/answer_keys.json",
        "./ETS_Corpus_Normalized_Enriched_Database/**/vocabulary_*.json",
      ],
    },
  },
  async redirects() {
    return [
      { source: "/bang-gia", destination: "/", permanent: true },
      { source: "/chinh-sach-thanh-toan", destination: "/dieu-khoan", permanent: true },
      { source: "/chinh-sach-hoan-tien", destination: "/dieu-khoan", permanent: true },
      { source: "/chinh-sach-cung-cap-dich-vu", destination: "/dieu-khoan", permanent: true },
      {
        source: "/tu-vung-toeic/:word([a-z0-9-]+)-:num([2-9])",
        destination: "/tu-vung-toeic/:word",
        permanent: true,
      },
    ];
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-XSS-Protection", value: "1; mode=block" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      { key: "X-DNS-Prefetch-Control", value: "on" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(self), geolocation=(), payment=()",
      },
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains",
      },
      {
        key: "Content-Security-Policy",
        value:
          process.env.NODE_ENV === "production"
            ? "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' https://*.supabase.co https://va.vercel-scripts.com https://vitals.vercel-insights.com; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; media-src 'self' data: blob: https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none';"
            : "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; media-src 'self' data: blob: https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none';",
      },
    ];

    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/toeic/(remediation|milestones|mistakes-srs|flashcards|dictation|tests|practice|new-2027)(.*)",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, follow",
          },
        ],
      },
      {
        source: "/thpt/(mistakes|tests|practice|flashcards)(.*)",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, follow",
          },
        ],
      },
      {
        source: "/auth/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000",
          },
        ],
      },
      {
        source: "/data/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
