import { useEffect, useState } from "react";
import {
  detectInAppBrowser,
  collectAnonymousProgressSnapshot,
  restoreAnonymousProgressSnapshot,
} from "../../lib/browser/in-app-detect";

/**
 * Milestone 5.5: In-App Browser Handoff Banner & One-Time Token Claimer
 * - Renders ONLY when inside TikTok/Facebook/Zalo/Instagram WebView OR when claiming ?handoff=...
 * - Zero overhead on regular Chrome/Safari visits
 * - 100% Design System CSS tokens (zero hardcoded HEX)
 */
export default function InAppHandoffBanner() {
  const [inAppInfo, setInAppInfo] = useState({ isInApp: false, appKey: "other", appLabel: "" });
  const [dismissed, setDismissed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [handoffUrl, setHandoffUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Detect In-App Browser (TikTok, Facebook, Zalo, Instagram)
    const info = detectInAppBrowser(window.navigator.userAgent);
    if (info.isInApp) {
      setInAppInfo(info);
    }

    // 2. Auto-claim ?handoff=<token> on Chrome / Safari via POST (immune to preview bots)
    const params = new URLSearchParams(window.location.search);
    const token = params.get("handoff");
    if (token && token.length >= 16) {
      // Remove token from address bar immediately
      params.delete("handoff");
      const nextSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
      window.history.replaceState({}, "", cleanUrl);

      fetch("/api/handoff/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      })
        .then((r) => r.json().then((d) => ({ status: r.status, data: d })))
        .then(({ status, data }) => {
          if (status === 200 && data?.ok) {
            restoreAnonymousProgressSnapshot(data.payload);
            setStatusMessage(
              "Đã khôi phục tiến độ học từ trình duyệt trước! Bạn có thể đăng nhập để đồng bộ lâu dài."
            );
          } else {
            setErrorMessage(
              data?.error || "Link chuyển tiến độ đã dùng hoặc đã hết hạn sau 1 giờ."
            );
          }
        })
        .catch(() => {
          setErrorMessage("Không thể kết nối máy chủ để khôi phục tiến độ. Vui lòng thử lại.");
        });
    }
  }, []);

  const handleCreateHandoff = async () => {
    if (creating) return;
    setCreating(true);
    setErrorMessage("");
    setCopied(false);

    try {
      const payload = collectAnonymousProgressSnapshot();
      const res = await fetch("/api/handoff/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceApp: inAppInfo.appKey, payload }),
      });
      const data = await res.json();
      if (!res.ok || !data?.handoffUrl) {
        setErrorMessage(data?.error || "Không thể tạo link chuyển tiến độ.");
      } else {
        setHandoffUrl(data.handoffUrl);
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(data.handoffUrl).catch(() => {});
          setCopied(true);
        }
      }
    } catch {
      setErrorMessage("Lỗi mạng khi tạo link chuyển tiến độ.");
    } finally {
      setCreating(false);
    }
  };

  const showToast = Boolean(statusMessage || errorMessage);
  const showInAppBanner = inAppInfo.isInApp && !dismissed;

  if (!showToast && !showInAppBanner) return null;

  return (
    <div
      role="region"
      aria-label="Chuyển tiến độ sang trình duyệt ngoài"
      style={{
        position: "relative",
        zIndex: 60,
        backgroundColor: "var(--ds-card)",
        borderBottom: "1px solid var(--ds-accent-border)",
        padding: "0.75rem 1rem",
        color: "var(--ds-text)",
      }}
    >
      <div
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "0.6rem",
        }}
      >
        {showToast && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              flexWrap: "wrap",
              padding: "0.65rem 0.9rem",
              borderRadius: "var(--ds-radius-md, 8px)",
              backgroundColor: "var(--ds-accent-bg)",
              border: "1px solid var(--ds-accent-border)",
              fontSize: "0.88rem",
            }}
          >
            <span style={{ fontWeight: 600, color: "var(--ds-text-heading)" }}>
              {statusMessage || errorMessage}
            </span>
            <button
              type="button"
              onClick={() => {
                setStatusMessage("");
                setErrorMessage("");
              }}
              className="ds-focusable"
              style={dismissBtnStyle}
            >
              Đóng
            </button>
          </div>
        )}

        {showInAppBanner && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              flexWrap: "wrap",
            }}
          >
            <div style={{ flex: "1 1 260px", fontSize: "0.86rem", lineHeight: 1.5 }}>
              <strong style={{ color: "var(--ds-text-heading)" }}>
                Bạn đang mở từ trình duyệt trong {inAppInfo.appLabel}.
              </strong>{" "}
              <span style={{ color: "var(--ds-text-secondary)" }}>
                Google không cho đăng nhập tại đây. Bấm nút bên cạnh để tạo link 1 lần (hết hạn sau 1 giờ) và dán vào Chrome/Safari mà không mất tiến độ vừa học.
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={handleCreateHandoff}
                disabled={creating}
                className="ds-focusable"
                style={primaryBtnStyle}
              >
                {creating
                  ? "Đang tạo link..."
                  : copied
                  ? "Đã chép link · Dán vào Chrome/Safari"
                  : "Sao chép link mở trên Chrome/Safari"}
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="ds-focusable"
                style={dismissBtnStyle}
              >
                Để sau
              </button>
            </div>

            {handoffUrl && (
              <div style={{ width: "100%", fontSize: "0.8rem", color: "var(--ds-text-secondary)", wordBreak: "break-all" }}>
                Link dùng 1 lần (không chia sẻ cho người khác):{" "}
                <strong style={{ color: "var(--ds-accent)" }}>{handoffUrl}</strong>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const primaryBtnStyle = {
  minHeight: "44px",
  padding: "0.45rem 0.95rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "none",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.84rem",
  cursor: "pointer",
};

const dismissBtnStyle = {
  minHeight: "40px",
  padding: "0.35rem 0.75rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.82rem",
  cursor: "pointer",
};
