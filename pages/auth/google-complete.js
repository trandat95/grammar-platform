import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase/client";

/**
 * Client handoff page for Custom Google OpenID Connect (Zero-PII Blind-Hash)
 * Reads Supabase session tokens from URL #hash, hydrates local session, clears hash, and redirects.
 */
export default function GoogleAuthCompletePage() {
  const [status, setStatus] = useState("Đang hoàn tất đăng nhập Google ẩn danh...");

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const rawHash = window.location.hash.replace(/^#/, "");
        const params = new URLSearchParams(rawHash);
        const accessToken = params.get("access_token");
        const refreshToken = params.get("refresh_token");
        const nextPath = params.get("next") || "/";

        // Scrub tokens from browser address bar immediately
        window.history.replaceState(null, "", "/auth/google-complete");

        if (!accessToken || !refreshToken) {
          if (active) setStatus("Phiên đăng nhập không hợp lệ. Đang quay lại trang chủ...");
          setTimeout(() => {
            window.location.replace("/");
          }, 1200);
          return;
        }

        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (error || !data?.session?.user) {
          if (active) setStatus("Không thể khởi tạo phiên đăng nhập. Đang quay lại trang chủ...");
          setTimeout(() => {
            window.location.replace("/");
          }, 1400);
          return;
        }

        localStorage.setItem("grammar_active_user_id", data.session.user.id);
        const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
        window.location.replace(safeNext);
      } catch {
        if (active) setStatus("Lỗi kết nối. Đang quay lại trang chủ...");
        setTimeout(() => {
          window.location.replace("/");
        }, 1200);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--ds-bg, #f8fafc)",
        color: "var(--ds-text, #0f172a)",
        fontFamily: "system-ui, sans-serif",
        padding: "1.5rem",
        textAlign: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "var(--ds-card, #ffffff)",
          border: "1px solid var(--ds-border, #e2e8f0)",
          borderRadius: "16px",
          padding: "2rem 2.25rem",
          maxWidth: "420px",
          width: "100%",
        }}
      >
        <div style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: "0.45rem" }}>
          GrammarPro.io.vn
        </div>
        <div style={{ fontSize: "0.9rem", color: "var(--ds-text-secondary, #475569)" }}>
          {status}
        </div>
      </div>
    </div>
  );
}
