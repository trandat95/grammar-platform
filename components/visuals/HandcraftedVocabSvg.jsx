import React, { useId, useMemo } from "react";

function speakWord(text) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  } catch {}
}

export default function HandcraftedVocabSvg({
  svgEntry,
  word,
  meaning,
  size = 280,
  compact = false,
}) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  const scopedInnerSvg = useMemo(() => {
    if (!svgEntry || !svgEntry.innerSvg) return "";
    return String(svgEntry.innerSvg).replace(
      /url\(#(gBlueSoft|gGreenSoft|gGreen|gAmber|gIndigo)\)/g,
      (_, name) => `url(#${uid}-${name})`
    );
  }, [svgEntry, uid]);

  if (!svgEntry || !scopedInnerSvg) return null;

  const svgNode = (
    <svg
      viewBox={svgEntry.viewBox || "0 0 280 180"}
      width={compact ? undefined : size}
      style={
        compact
          ? {
              width: "100%",
              height: "100%",
              maxHeight: "100%",
              display: "block",
              backgroundColor: "#ffffff",
            }
          : { height: "auto", maxWidth: "100%", display: "block" }
      }
      role="img"
      aria-label={`${word || svgEntry.id}: ${svgEntry.labelVi || meaning || ""}`}
    >
      <defs>
        <linearGradient id={`${uid}-gBlueSoft`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <linearGradient id={`${uid}-gGreenSoft`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ECFDF5" />
          <stop offset="100%" stopColor="#D1FAE5" />
        </linearGradient>
        <linearGradient id={`${uid}-gGreen`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={`${uid}-gAmber`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-gIndigo`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
      </defs>
      <g dangerouslySetInnerHTML={{ __html: scopedInnerSvg }} />
    </svg>
  );

  if (compact) {
    return svgNode;
  }

  return (
    <figure className="inline-flex flex-col items-center" style={{ margin: 0 }}>
      <div
        onClick={() => word && speakWord(word)}
        style={{
          cursor: word ? "pointer" : "default",
          borderRadius: "16px",
          border: "1px solid #e2e8f0",
          backgroundColor: "#ffffff",
          padding: "0.75rem",
          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.06)",
        }}
        title={word ? `Bấm để nghe phát âm "${word}"` : undefined}
      >
        {svgNode}
      </div>
      {(svgEntry.labelVi || svgEntry.description) && (
        <figcaption
          className="mt-2 text-center"
          style={{ maxWidth: "280px", fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}
        >
          {svgEntry.labelVi && (
            <div style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>
              {svgEntry.labelVi}
            </div>
          )}
          {svgEntry.description && (
            <div style={{ marginTop: "0.15rem" }}>{svgEntry.description}</div>
          )}
        </figcaption>
      )}
    </figure>
  );
}
