import { ImageResponse } from "next/og";
import { sanitizePublicText } from "../../lib/seo/constants";

export const config = { runtime: "edge" };

const THEMES = {
  dark: {
    bg: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    title: "#ffffff",
    accent: "#38bdf8",
    muted: "#94a3b8",
    badgeBg: "rgba(56, 189, 248, 0.14)",
    badgeBorder: "rgba(56, 189, 248, 0.35)",
  },
  gradient: {
    bg: "linear-gradient(135deg, #1e1b4b 0%, #1d4ed8 100%)",
    title: "#ffffff",
    accent: "#7dd3fc",
    muted: "#cbd5e1",
    badgeBg: "rgba(255, 255, 255, 0.14)",
    badgeBorder: "rgba(255, 255, 255, 0.28)",
  },
  light: {
    bg: "linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)",
    title: "#0f172a",
    accent: "#2563eb",
    muted: "#475569",
    badgeBg: "#dbeafe",
    badgeBorder: "#93c5fd",
  },
} as const;

export default async function handler(req: Request) {
  const { searchParams } = new URL(req.url);
  const typeRaw = searchParams.get("type") || "vocab";
  const type = (
    typeRaw === "grammar" || typeRaw === "diagnostic" || typeRaw === "blog"
      ? typeRaw
      : "vocab"
  ) as "vocab" | "grammar" | "diagnostic" | "blog";

  const themeKey = (searchParams.get("theme") || "gradient") as keyof typeof THEMES;
  const title = sanitizePublicText(searchParams.get("title") || "GrammarPro.io.vn").slice(0, 80);
  const pos = sanitizePublicText(searchParams.get("pos") || "").slice(0, 20);
  const ipa = sanitizePublicText(searchParams.get("ipa") || "").slice(0, 40);
  const sub = sanitizePublicText(
    searchParams.get("sub") || "Học Ngữ Pháp Tiếng Anh & Luyện Thi TOEIC Thông Minh"
  ).slice(0, 120);

  const t = THEMES[themeKey] ?? THEMES.gradient;
  const badgeMap = {
    vocab: "Từ vựng TOEIC",
    grammar: "12 Chuyên đề Ngữ pháp",
    diagnostic: "Test Trình Độ AI Thích Ứng",
    blog: "Cẩm Nang Tự Học TOEIC",
  };

  let fonts: any[] = [];
  try {
    const fontRes = await fetch(new URL("/fonts/BeVietnamPro-Bold.ttf", req.url));
    if (fontRes.ok) {
      fonts = [
        {
          name: "BeVietnamPro",
          data: await fontRes.arrayBuffer(),
          style: "normal",
          weight: 700,
        },
      ];
    }
  } catch {
    // Fallback to system sans-serif if font not yet uploaded
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: t.bg,
          padding: "60px 76px",
          fontFamily: fonts.length ? '"BeVietnamPro"' : "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: "#2563eb",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              G
            </div>
            <span style={{ fontSize: 30, fontWeight: 800, color: t.title }}>
              GrammarPro.io.vn
            </span>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 24px",
              borderRadius: 999,
              backgroundColor: t.badgeBg,
              border: `2px solid ${t.badgeBorder}`,
              color: t.accent,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {badgeMap[type]}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 20, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: type === "vocab" ? 84 : 62,
                fontWeight: 800,
                color: t.title,
                lineHeight: 1.1,
              }}
            >
              {title}
            </span>
            {pos && (
              <span style={{ fontSize: 40, fontWeight: 700, color: t.accent }}>({pos})</span>
            )}
          </div>

          {ipa && <div style={{ fontSize: 34, color: t.muted }}>{ipa}</div>}

          <div style={{ fontSize: 36, fontWeight: 700, color: t.title, opacity: 0.92, marginTop: 6 }}>
            {sub}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            color: t.muted,
          }}
        >
          <span>Ví dụ song ngữ • Word Family • Collocation • Bài tập TOEIC</span>
          <span style={{ color: t.accent, fontWeight: 700 }}>Ôn Tập Thông Minh &amp; AI Thích Ứng</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(fonts.length ? { fonts } : {}),
      headers: {
        "Cache-Control":
          "public, immutable, no-transform, s-maxage=31536000, max-age=31536000",
      },
    }
  );
}
