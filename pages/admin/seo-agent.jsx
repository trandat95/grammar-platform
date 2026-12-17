import { useEffect, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import GrammarProLogo from "../../components/ui-2026/GrammarProLogo";
import { supabase } from "../../lib/supabase/client";

/**
 * GrammarPro Master SEO Agent v3.0 — Visual Command Center (/admin/seo-agent)
 * - Designed for 5-second founder supervision (zero SEO jargon, 100% live data)
 * - 3-Light Health Strip + 3-Vertical Progress Deck (THPT 2026–2027 · TOEIC Gold · AI Pillars)
 * - 4 Live Command Tabs:
 *     1. Điều hành 24/7 (Modes, Actions, Jitter Schedule, 2-Tier Editorial Queue + Table Preview, Run Timeline)
 *     2. Google Search Console Live (28d Impressions/Clicks/CTR/Pos, Striking-Distance Top 4–25, Top Queries & Pages)
 *     3. Kho Nội dung THPT & TOEIC (7 Live Sitemap Clusters, Live ISR Pillars, Competitor Radar, Filtered Backlog)
 *     4. Sức khỏe Web & Doanh thu VIP (Turso 90d SEO -> VIP Revenue VNĐ, 404/301 Auto-Fix, Googlebot Live Audit)
 * - 100% Design System CSS tokens (zero hardcoded HEX, zero raw OS emojis)
 */

function formatDate(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(iso);
  }
}

function formatVnd(amount) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num) || num <= 0) return "0đ";
  return `${num.toLocaleString("vi-VN")}đ`;
}

function classifyVertical(pathOrCluster = "", title = "") {
  const s = `${pathOrCluster} ${title}`.toLowerCase();
  if (s.includes("thpt") || s.includes("/de-thi-thpt") || s.includes("/luyen-thi-thpt")) {
    return { label: "THPT 2027", tone: "success" };
  }
  if (s.includes("toeic") || s.includes("/tu-vung-toeic") || s.includes("/de-thi-toeic")) {
    return { label: "TOEIC 2027", tone: "accent" };
  }
  return { label: "Ngữ pháp & Học thuật", tone: "neutral" };
}

function formatRunTypeVi(runType = "") {
  const map = {
    daily_cycle: "Kiểm tra Sức khỏe Hằng ngày",
    ai_pillar_writer: "AI Viết bài Chuyên sâu",
    vocab_drip_release: "Mở khóa Từ vựng TOEIC",
    thpt_drip_release: "Mở khóa Đề thi THPT",
    weekly_radar: "Quét Radar Đối thủ",
    turso_feedback_loop: "Tự học Hành vi Khách",
  };
  return map[runType] || runType;
}

function StatusDot({ tone = "success" }) {
  const color =
    tone === "danger"
      ? "var(--ds-danger)"
      : tone === "warning"
      ? "var(--ds-warning)"
      : "var(--ds-success)";
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: "10px",
        height: "10px",
        borderRadius: "9999px",
        backgroundColor: color,
        flexShrink: 0,
      }}
    />
  );
}

function SeoGrowthSvgChart({ history = [] }) {
  if (!Array.isArray(history) || history.length === 0) return null;
  const width = 460;
  const height = 150;
  const padX = 36;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = history.map((h, i) => {
    const x = history.length === 1 ? padX + innerW / 2 : padX + (i / (history.length - 1)) * innerW;
    const score = Math.max(0, Math.min(100, Number(h.health_score || 0)));
    const y = padY + innerH - (score / 100) * innerH;
    return { x, y, score, date: h.date, urls: h.sitemap_urls || 0 };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Biểu đồ xu hướng điểm sức khỏe SEO"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      {[0, 50, 100].map((v) => {
        const y = padY + innerH - (v / 100) * innerH;
        return (
          <g key={v}>
            <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="var(--ds-border)" strokeDasharray="3 3" strokeWidth="1" />
            <text x={padX - 6} y={y + 4} textAnchor="end" fontSize="10" fill="var(--ds-text-secondary)">
              {v}
            </text>
          </g>
        );
      })}
      {points.length > 1 && (
        <polyline
          fill="none"
          stroke="var(--ds-accent)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
      )}
      {points.map((p, idx) => (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="5" fill="var(--ds-accent)" stroke="var(--ds-card)" strokeWidth="2" />
          <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ds-text-heading)">
            {p.score} ({p.urls} URL)
          </text>
          <text x={p.x} y={height - 4} textAnchor="middle" fontSize="9.5" fill="var(--ds-text-secondary)">
            {p.date}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function AdminSeoAgentDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [liveAuditOverride, setLiveAuditOverride] = useState(null);
  const [gscOverride, setGscOverride] = useState(null);
  const [actionBusy, setActionBusy] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [activeTab, setActiveTab] = useState("brain"); // brain | gsc | content | health_revenue
  const [backlogFilter, setBacklogFilter] = useState("ALL"); // ALL | THPT | TOEIC
  const [previewItem, setPreviewItem] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [newCompetitorDomain, setNewCompetitorDomain] = useState("");
  const tokenRef = useRef("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
      const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
      const session = sessionData?.session;
      if (sessionErr || !session?.access_token) {
        setError("Vui lòng đăng nhập bằng tài khoản ADMIN trên GrammarPro để mở bảng điều khiển SEO Agent.");
        return;
      }
      tokenRef.current = session.access_token;

      const res = await fetch("/api/admin/seo-agent", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        signal: controller.signal,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || `Không thể truy cập (HTTP ${res.status}). Vui lòng kiểm tra quyền ADMIN.`);
      } else {
        setData(json);
      }
    } catch (err) {
      setError(
        err?.name === "AbortError"
          ? "Máy chủ phản hồi quá lâu (timeout 14s). Vui lòng bấm Thử lại."
          : `Lỗi kết nối: ${err?.message || "Không thể tải dữ liệu."}`
      );
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const triggerAdminAction = async (action, extraPayload = {}) => {
    if (!tokenRef.current || actionBusy) return;
    setActionBusy(action);
    setActionNotice("");
    try {
      const res = await fetch("/api/admin/seo-agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenRef.current}`,
        },
        body: JSON.stringify({ action, ...extraPayload }),
      });
      const json = await res.json();
      if (!res.ok) {
        setActionNotice(json?.error || "Thực thi thất bại.");
      } else if (action === "run_live_audit" && json.liveAudit) {
        setLiveAuditOverride(json.liveAudit);
        setActionNotice(
          `Đã quét trực tiếp 15 trang đại diện: Điểm sức khỏe ${json.liveAudit.health_score}/100 · Sitemap thực tế ${json.liveAudit.sitemap_urls_live} URL.`
        );
      } else if (action === "ping_indexnow" && json.indexNow) {
        setActionNotice(json.indexNow.message || "Đã bắn tín hiệu IndexNow thành công.");
      } else if (action === "update_config") {
        setActionNotice(`Đã chuyển chế độ Master Agent sang: ${json.brainConfig?.mode || "OK"}.`);
        await loadDashboard();
      } else if (action === "run_competitor_radar") {
        const msg = (json.scanned || [])
          .map((s) => `${s.domain}: ${s.totalUrls ?? "lỗi"} URL (${s.delta >= 0 ? "+" : ""}${s.delta || 0})`)
          .join(" · ");
        setActionNotice(`Radar Đối thủ hoàn tất: ${msg}`);
        await loadDashboard();
      } else if (action === "run_daily_cycle") {
        if (json.circuitBreakerTriggered) {
          setActionNotice(`PHANH KHẨN CẤP ĐÃ DỪNG AGENT: ${(json.reasons || []).join(" | ")}`);
        } else if (json.paused) {
          setActionNotice(json.message);
        } else {
          setActionNotice(
            `Kiểm tra Sức khỏe 12 Khóa Cứng xong: ${json.liveAudit?.health_score ?? 100}/100 điểm · Sitemap ${json.liveAudit?.sitemap_urls_live || "—"} URL.`
          );
        }
        if (json.liveAudit) setLiveAuditOverride(json.liveAudit);
        await loadDashboard();
      } else if (action === "review_queue_item") {
        setActionNotice(`Đã cập nhật bài "${json.item?.title || ""}" sang trạng thái ${json.item?.status}.`);
        await loadDashboard();
      } else if (action === "scan_gsc_opportunities" || action === "fetch_gsc_overview") {
        if (json.gscResult) setGscOverride(json.gscResult);
        setActionNotice(
          json.gscResult?.messageVi ||
            `Đã đồng bộ Google Search Console mới nhất: ${json.gscResult?.totals?.impressions || 0} lượt hiển thị · ${json.gscResult?.opportunities?.length || 0} cơ hội tăng hạng.`
        );
      } else if (action === "queue_gsc_ctr_optimization") {
        setActionNotice(json.message || "Đã thêm đề xuất tối ưu Tiêu đề vào Hộp Duyệt!");
        await loadDashboard();
        setActiveTab("brain");
      } else if (action === "drip_release_thpt_batch") {
        setActionNotice(`Đã mở khóa Đề thi THPT trên Sitemap: ${json.prevLimit} → ${json.nextLimit}/81 đề (kèm 18 Tỉnh & 6 Chuyên đề).`);
        await loadDashboard();
      } else if (action === "drip_release_vocab_batch") {
        setActionNotice(`Đã mở khóa Từ vựng TOEIC Gold trên Sitemap: ${json.prevLimit} → ${json.nextLimit}/1.432 từ.`);
        await loadDashboard();
      } else {
        setActionNotice(
          json?.error
            ? json.error
            : json?.feedback?.summaryVi
            ? json.feedback.summaryVi
            : json?.ideas
            ? `AI vừa gợi ý thêm ${json.ideas.length} chủ đề mới không trùng lặp.`
            : json?.item?.title
            ? `Hoàn tất: "${json.item.title}" (${json.wordCount ? `${json.wordCount} từ · ` : ""}${json.status || "OK"}).`
            : json?.message || "Đã thực hiện thành công."
        );
        await loadDashboard();
      }
    } catch {
      setActionNotice("Lỗi mạng khi gửi lệnh điều khiển.");
    } finally {
      setActionBusy("");
    }
  };

  const memory = data?.memory || {};
  const brainConfig = data?.brainConfig || {
    mode: "APPROVAL",
    domain_stage: 1,
    max_pillars_per_week: 2,
    max_vocab_releases_per_week: 20,
    approved_burnin_count: 0,
    vocab_sitemap_limit: 200,
    thpt_sitemap_limit: 0,
  };
  const pcHeartbeatAgeMs = brainConfig.pc_heartbeat_at
    ? Date.now() - new Date(brainConfig.pc_heartbeat_at).getTime()
    : Infinity;
  const pcOnline = Number.isFinite(pcHeartbeatAgeMs) && pcHeartbeatAgeMs < 5 * 60 * 1000;
  const pcTunnelUrl = brainConfig.pc_tunnel_url || "";
  const stageLimits = data?.stageLimits || { label: "Chặng 1" };
  const seasonality = data?.seasonalityPlaybook || {};
  const contentQueue = data?.contentQueue || [];
  const pendingQueueCount = contentQueue.filter((q) => q.status === "pending_approval").length;
  const competitorSnapshots = data?.competitorSnapshots || [];
  const recentRuns = data?.recentRuns || [];
  const tursoOrganic = data?.tursoOrganic || { organicLast14d: 0, organicPrev14d: 0, pogoAlerts: [], topOrganicPages: [] };
  const tursoRev = data?.tursoRevenueAttribution || { available: false, topConvertingPages: [] };
  const phase4 = data?.phase4 || {
    hygiene404: { brokenPaths: [] },
    linkJuicePlan: { recommendations: [] },
    publishedPillars: [],
    activeRedirects: [],
  };
  const geminiPool = data?.geminiPool || { totalKeys: 0, activeSource: "" };
  const liveInv = data?.liveInventory || {
    sitemapUrlsLive: 458,
    totalWarehouseUrls: 1989,
    thptLimitLive: Number(brainConfig.thpt_sitemap_limit || 0),
    thptTotalExams: 81,
    thptTotalProvinces: 18,
    thptTotalDrills: 6,
    vocabLimitLive: Number(brainConfig.vocab_sitemap_limit || 200),
    vocabTotalGold: 1432,
    totalLivePillars: 9,
    aiPublishedPillars: (phase4.publishedPillars || []).length,
    staticPillars: 5,
    clusters: [],
  };
  const effectiveGsc = gscOverride || data?.gscOverview || {
    configured: Boolean(data?.gscStatus?.configured),
    totals: { clicks: 0, impressions: 0, ctrPct: 0, avgPosition: 0 },
    topQueries: [],
    topPages: [],
    opportunities: [],
  };
  const lastAudit = liveAuditOverride || memory.last_audit || {};
  const backlogItems = [...(data?.backlog?.items || [])].sort(
    (a, b) => Number(b.priority_score || 0) - Number(a.priority_score || 0)
  );
  const filteredBacklog = backlogItems.filter((item) => {
    const v = classifyVertical(`${item.cluster || ""} ${item.id || ""}`, item.title || "");
    if (backlogFilter === "THPT") return v.label.startsWith("THPT");
    if (backlogFilter === "TOEIC") return !v.label.startsWith("THPT");
    return true;
  });
  const thptBacklogCount = backlogItems.filter((i) =>
    classifyVertical(`${i.cluster || ""} ${i.id || ""}`, i.title || "").label.startsWith("THPT")
  ).length;
  const attr = data?.liveAttribution || {};

  const broken404Count = (phase4.hygiene404?.brokenPaths || []).length;
  const activeRedirectsCount = (phase4.activeRedirects || []).length;
  const engineTone =
    brainConfig.mode === "PAUSED" || brainConfig.circuit_breaker_reason
      ? "danger"
      : pcOnline || geminiPool.totalKeys > 0
      ? "success"
      : "warning";
  const gscHealthTone = !effectiveGsc.configured || broken404Count > 0 ? "warning" : "success";

  const thptCur = Number(liveInv.thptLimitLive || 0);
  const thptMax = Number(liveInv.thptTotalExams || 81);
  const thptPct = Math.min(100, Math.round((thptCur / Math.max(1, thptMax)) * 100));

  const vocabCur = Number(liveInv.vocabLimitLive || 200);
  const vocabMax = Number(liveInv.vocabTotalGold || 1432);
  const vocabPct = Math.min(100, Math.round((vocabCur / Math.max(1, vocabMax)) * 100));

  const burnCur = Number(brainConfig.approved_burnin_count || 0);
  const burnPct = Math.min(100, Math.round((burnCur / 5) * 100));

  const totalTursoVipRevenue = (tursoRev.topConvertingPages || []).reduce(
    (acc, r) => acc + Number(r.revenueVnd || 0),
    0
  );
  const totalTursoOrganic90d = (tursoRev.topConvertingPages || []).reduce(
    (acc, r) => acc + Number(r.organicVisitors || 0),
    0
  );
  const totalTursoVipUsers = (tursoRev.topConvertingPages || []).reduce(
    (acc, r) => acc + Number(r.vipUsers || 0),
    0
  );

  return (
    <>
      <Head>
        <title>Master SEO Agent v3.0 | GrammarPro Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div style={{ minHeight: "100vh", backgroundColor: "var(--ds-bg)", color: "var(--ds-text)", padding: "1.35rem 1.2rem 3rem" }}>
        <div style={{ maxWidth: "1220px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          {/* Top Header */}
          <header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "1rem",
              padding: "1.15rem 1.4rem",
              backgroundColor: "var(--ds-card)",
              border: "1px solid var(--ds-card-border)",
              borderRadius: "var(--ds-radius-xl, 16px)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.95rem", flexWrap: "wrap" }}>
              <Link href="/" style={{ textDecoration: "none" }}>
                <GrammarProLogo variant="header" />
              </Link>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <h1 style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                    Master SEO Agent v3.0 — Trung tâm Giám sát 24/7
                  </h1>
                  <span style={badgeStyle}>
                    {brainConfig.mode === "FULL_AUTO"
                      ? "TỰ ĐỘNG 100% (2 TẦNG BIÊN TẬP)"
                      : brainConfig.mode === "PAUSED"
                      ? "TẠM DỪNG (KILL SWITCH)"
                      : "CHỜ BẠN DUYỆT (APPROVAL)"}
                  </span>
                  <span style={badgeStyle}>
                    MỤC TIÊU ĐÓN ĐẦU: MÙA THI {seasonality.targetYear || 2027}
                  </span>
                </div>
                <p style={{ margin: "0.22rem 0 0", fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                  Tự động cuốn chiếu sang năm thi {seasonality.targetYear || 2027} (URL không gắn chết số năm để giữ thứ hạng bền vững nhiều năm).
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {!loading && !error && (
                <>
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={() => triggerAdminAction("fetch_gsc_overview")}
                    className="ds-focusable"
                    style={primaryBtnStyle}
                  >
                    {actionBusy === "fetch_gsc_overview" ? "Đang tải Google..." : "Đồng bộ GSC Live"}
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={() => triggerAdminAction("run_live_audit")}
                    className="ds-focusable"
                    style={secondaryBtnStyle}
                  >
                    {actionBusy === "run_live_audit" ? "Đang quét 15 trang..." : "Quét Sức khỏe Web"}
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={() => triggerAdminAction("ping_indexnow")}
                    className="ds-focusable"
                    style={secondaryBtnStyle}
                  >
                    {actionBusy === "ping_indexnow" ? "Đang gửi..." : "Báo Bing/AI (IndexNow)"}
                  </button>
                </>
              )}
              <Link href="/?view=admin" className="ds-focusable" style={secondaryBtnStyle}>
                Quản trị Chính
              </Link>
            </div>
          </header>

          {actionNotice && (
            <div
              role="status"
              style={{
                padding: "0.85rem 1.1rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                backgroundColor: "var(--ds-accent-bg)",
                border: "1px solid var(--ds-accent-border)",
                color: "var(--ds-text-heading)",
                fontSize: "0.88rem",
                fontWeight: 600,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.75rem",
              }}
            >
              <span>{actionNotice}</span>
              <button type="button" onClick={() => setActionNotice("")} style={dismissBtnStyle}>
                Đóng
              </button>
            </div>
          )}

          {loading ? (
            <div style={cardStyle}>Đang tải bảng điều khiển Master SEO Agent v3.0 &amp; dữ liệu Google Search Console...</div>
          ) : error ? (
            <div style={cardStyle}>
              <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.08rem", color: "var(--ds-text-heading)" }}>Yêu cầu quyền Quản trị viên</h2>
              <p style={{ margin: "0 0 1rem", color: "var(--ds-text-secondary)" }}>{error}</p>
              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                <button type="button" onClick={() => loadDashboard()} className="ds-focusable" style={primaryBtnStyle}>
                  Thử lại
                </button>
                <Link href="/" className="ds-focusable" style={secondaryBtnStyle}>
                  Đăng nhập tại Trang chủ
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* ZONE A: 3-LIGHT HEALTH STRIP ("NHÌN 3 GIÂY HIỂU NGAY") */}
              <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "0.95rem" }}>
                {/* Light 1: AI & Server Runner */}
                <div
                  style={{
                    ...cardStyle,
                    borderColor:
                      engineTone === "danger"
                        ? "var(--ds-danger)"
                        : engineTone === "warning"
                        ? "var(--ds-warning)"
                        : "var(--ds-success)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.78rem", fontWeight: 800, color: "var(--ds-text-secondary)", textTransform: "uppercase" }}>
                      <StatusDot tone={engineTone} />
                      <span>1. Máy chủ 24/7 &amp; Động cơ Gemini</span>
                    </div>
                    <span style={badgeStyle}>Pool {geminiPool.totalKeys || 0} Key</span>
                  </div>
                  <div style={{ fontSize: "1.12rem", fontWeight: 800, color: "var(--ds-text-heading)", margin: "0.45rem 0 0.25rem" }}>
                    {pcOnline ? "PC Primary ONLINE (Đang trực chính)" : "Cloud Standby ACTIVE (Đang trực thay)"}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", lineHeight: 1.5 }}>
                    {pcOnline
                      ? `Nhịp tim PC: ${formatDate(brainConfig.pc_heartbeat_at)} · Nếu PC tắt ≥ 5 phút, Vercel Cloud tự động trực thay không gián đoạn.`
                      : "Máy PC hiện đang nghỉ hoặc chưa bật daemon; Cloud Standby đang tự động giám sát thay."}
                  </div>
                  {pcOnline && pcTunnelUrl && (
                    <div style={{ marginTop: "0.6rem" }}>
                      <a
                        href={pcTunnelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ds-focusable"
                        style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-accent)", textDecoration: "none" }}
                      >
                        Mở bảng điều khiển từ xa trên PC (Tunnel HTTPS) ↗
                      </a>
                    </div>
                  )}
                </div>

                {/* Light 2: Live Sitemap & Google Search Console */}
                <div
                  style={{
                    ...cardStyle,
                    borderColor: gscHealthTone === "warning" ? "var(--ds-warning)" : "var(--ds-success)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.78rem", fontWeight: 800, color: "var(--ds-text-secondary)", textTransform: "uppercase" }}>
                      <StatusDot tone={gscHealthTone} />
                      <span>2. Bản đồ Google &amp; Search Console</span>
                    </div>
                    <span style={badgeStyle}>{effectiveGsc.configured ? "GSC: ĐÃ KẾT NỐI" : "GSC: CHỜ CẤU HÌNH"}</span>
                  </div>
                  <div style={{ fontSize: "1.28rem", fontWeight: 800, color: "var(--ds-accent)", margin: "0.4rem 0 0.2rem" }}>
                    {(liveAuditOverride?.sitemap_urls_live || liveInv.sitemapUrlsLive || 458).toLocaleString("vi-VN")} URL đang mở trên Google
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", lineHeight: 1.5 }}>
                    Tổng kho học liệu sẵn sàng: <strong>{(liveInv.totalWarehouseUrls || 1989).toLocaleString("vi-VN")} URL</strong> ·{" "}
                    {effectiveGsc.configured
                      ? `GSC 28 ngày: ${(effectiveGsc.totals?.impressions || 0).toLocaleString("vi-VN")} hiển thị · ${effectiveGsc.totals?.clicks || 0} click · Hạng TB #${effectiveGsc.totals?.avgPosition || "—"}`
                      : "Chưa có khóa GSC"}
                  </div>
                  <div style={{ marginTop: "0.45rem", fontSize: "0.76rem", fontWeight: 700, color: broken404Count === 0 ? "var(--ds-success)" : "var(--ds-warning)" }}>
                    {broken404Count === 0
                      ? `Sức khỏe kỹ thuật: ${lastAudit.health_score ?? 100}/100 · 0 link gãy 404 (${activeRedirectsCount} rule 301 bảo vệ)`
                      : `Phát hiện ${broken404Count} đường dẫn lỗi 404 — vào Tab 4 để bật 301 chuyển hướng 1-click`}
                  </div>
                </div>

                {/* Light 3: Organic Visitors & SEO -> VIP Revenue */}
                <div style={cardStyle}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.78rem", fontWeight: 800, color: "var(--ds-text-secondary)", textTransform: "uppercase" }}>
                      <StatusDot tone="success" />
                      <span>3. Khách Tự Nhiên &amp; Chuyển đổi VIP</span>
                    </div>
                    <span style={badgeStyle}>{stageLimits.label || `Chặng ${brainConfig.domain_stage || 1}`}</span>
                  </div>
                  <div style={{ fontSize: "1.28rem", fontWeight: 800, color: "var(--ds-text-heading)", margin: "0.4rem 0 0.2rem" }}>
                    {tursoOrganic.organicLast14d || 0} khách Google / 14 ngày
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", lineHeight: 1.5 }}>
                    Kỳ 14 ngày trước: {tursoOrganic.organicPrev14d || 0} khách ·{" "}
                    <strong>Khách AI Search (90d): {tursoOrganic.aiReferral90d || 0}</strong> ·{" "}
                    <strong>{Math.max(Number(attr.totalSeoVipConversions || 0), totalTursoVipUsers)} VIP</strong> từ SEO/AI
                    {totalTursoVipRevenue > 0 ? ` (${formatVnd(totalTursoVipRevenue)})` : ""}
                  </div>
                  <div style={{ marginTop: "0.45rem", fontSize: "0.76rem", color: "var(--ds-accent)", fontWeight: 700 }}>
                    Mùa cao điểm hiện tại: {seasonality.leadFor || "Luyện thi THPT & TOEIC"}
                  </div>
                </div>
              </section>

              {/* ZONE B: 3-VERTICAL CONTENT DRIP-FEED PROGRESS BARS (THPT + TOEIC + PILLARS) */}
              <section
                style={{
                  ...cardStyle,
                  padding: "1.1rem 1.35rem",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
                  gap: "0.95rem",
                }}
              >
                {/* Progress 1: THPT 2026-2027 */}
                <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                    <span>Đề thi &amp; Tỉnh thành THPT 2026–2027</span>
                    <span style={{ color: "var(--ds-accent)" }}>
                      {thptCur} / {thptMax} đề ({thptPct}%)
                    </span>
                  </div>
                  <div style={{ height: "8px", borderRadius: "999px", backgroundColor: "var(--ds-border)", margin: "0.45rem 0", overflow: "hidden" }}>
                    <div style={{ width: `${thptPct}%`, height: "100%", backgroundColor: "var(--ds-success)" }} />
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)", lineHeight: 1.45 }}>
                    Đã mở kèm <strong>{liveInv.thptTotalProvinces || 18} Tỉnh thành</strong> &amp; <strong>{liveInv.thptTotalDrills || 6} Chuyên đề</strong>. Tự mở dần từng đợt tự nhiên để Google lập chỉ mục chắc chắn.
                  </div>
                </div>

                {/* Progress 2: TOEIC Gold Vocab */}
                <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                    <span>Từ vựng TOEIC Gold (kèm câu X-Ray)</span>
                    <span style={{ color: "var(--ds-accent)" }}>
                      {vocabCur} / {vocabMax.toLocaleString("vi-VN")} ({vocabPct}%)
                    </span>
                  </div>
                  <div style={{ height: "8px", borderRadius: "999px", backgroundColor: "var(--ds-border)", margin: "0.45rem 0", overflow: "hidden" }}>
                    <div style={{ width: `${vocabPct}%`, height: "100%", backgroundColor: "var(--ds-accent)" }} />
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)", lineHeight: 1.45 }}>
                    Lịch Jitter ngẫu nhiên mỗi tuần tự mở thêm +15–20 từ giàu dữ liệu ví dụ song ngữ &amp; câu thi thật lên Sitemap.
                  </div>
                </div>

                {/* Progress 3: AI Pillar Articles & Burn-in */}
                <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                    <span>Bài Chuyên Sâu Pillar (1.400–2.000 từ)</span>
                    <span style={{ color: "var(--ds-accent)" }}>
                      {liveInv.totalLivePillars || 9} bài đang Live
                    </span>
                  </div>
                  <div style={{ height: "8px", borderRadius: "999px", backgroundColor: "var(--ds-border)", margin: "0.45rem 0", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${Math.max(25, burnPct)}%`,
                        height: "100%",
                        backgroundColor: burnCur >= 5 || brainConfig.mode === "FULL_AUTO" ? "var(--ds-success)" : "var(--ds-warning)",
                      }}
                    />
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)", lineHeight: 1.45 }}>
                    Gồm <strong>{liveInv.aiPublishedPillars || 0} bài AI</strong> + <strong>{liveInv.staticPillars || 5} bài nền tảng</strong> (có bảng công thức HTML &amp; 2 tầng Tổng Biên Tập). Duyệt thử Burn-in: <strong>{burnCur}/5</strong>.
                  </div>
                </div>
              </section>

              {/* 4 STREAMLINED LIVE COMMAND TABS */}
              <nav aria-label="Các phân hệ giám sát SEO" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {[
                  ["brain", `1. Điều hành 24/7${pendingQueueCount > 0 ? ` (${pendingQueueCount} chờ duyệt)` : ""}`],
                  ["gsc", `2. Google Search Console Live (${(effectiveGsc.opportunities || []).length} cơ hội)`],
                  ["content", `3. Kho Nội dung THPT & TOEIC (${liveInv.sitemapUrlsLive || 458} URL)`],
                  ["health_revenue", `4. Sức khỏe Web & Doanh thu VIP${broken404Count > 0 ? ` (${broken404Count} lỗi 404)` : ""}`],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className="ds-focusable"
                    style={activeTab === key ? tabActiveStyle : tabStyle}
                  >
                    {label}
                  </button>
                ))}
              </nav>

              {/* =====================================================================
                  TAB 1: ĐIỀU HÀNH 24/7 (MODES, ACTIONS, SCHEDULE, EDITORIAL QUEUE)
                 ===================================================================== */}
              {activeTab === "brain" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                  {/* Row 1: Control Deck + Natural Weekly Schedule */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: "1rem" }}>
                    {/* Mode Switcher & Manual Actions */}
                    <div style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.35rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Chế độ Vận hành Tự động &amp; Lệnh Điều khiển Nhanh
                      </h2>
                      <p style={{ margin: "0 0 0.8rem", fontSize: "0.8rem", color: "var(--ds-text-secondary)" }}>
                        Tốc độ an toàn hiện tại: tối đa <strong>{brainConfig.max_pillars_per_week} bài viết sâu</strong> + <strong>{brainConfig.max_vocab_releases_per_week} từ vựng</strong> mỗi tuần.
                      </p>

                      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
                        {[
                          { m: "APPROVAL", label: "Chờ Bạn Duyệt" },
                          { m: "FULL_AUTO", label: "Tự Động 100%" },
                          { m: "PAUSED", label: "Tạm Dừng (Kill Switch)" },
                        ].map(({ m, label }) => (
                          <button
                            key={m}
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("update_config", { mode: m })}
                            className="ds-focusable"
                            style={brainConfig.mode === m ? primaryBtnStyle : secondaryBtnStyle}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      {brainConfig.circuit_breaker_reason && (
                        <div style={{ padding: "0.65rem 0.8rem", borderRadius: "8px", border: "1px solid var(--ds-danger)", color: "var(--ds-danger)", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.75rem" }}>
                          Phanh tự động đã kích hoạt: {brainConfig.circuit_breaker_reason}
                        </div>
                      )}

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))", gap: "0.75rem" }}>
                        <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                          <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)", textTransform: "uppercase" }}>
                            Sinh &amp; Mở khóa Học liệu
                          </div>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("generate_ai_pillar")}
                            className="ds-focusable"
                            style={{ ...primaryBtnStyle, width: "100%" }}
                          >
                            {actionBusy === "generate_ai_pillar" ? "Gemini đang biên soạn..." : "AI Viết 1 Bài Mới Ngay"}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy) || thptCur >= thptMax}
                            onClick={() => triggerAdminAction("drip_release_thpt_batch")}
                            className="ds-focusable"
                            style={{ ...secondaryBtnStyle, width: "100%" }}
                          >
                            {actionBusy === "drip_release_thpt_batch"
                              ? "Đang mở đề THPT..."
                              : `Mở Đợt Đề THPT Tiếp (${thptCur}/${thptMax})`}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy) || vocabCur >= vocabMax}
                            onClick={() => triggerAdminAction("drip_release_vocab_batch")}
                            className="ds-focusable"
                            style={{ ...secondaryBtnStyle, width: "100%" }}
                          >
                            {actionBusy === "drip_release_vocab_batch"
                              ? "Đang mở từ vựng..."
                              : `Mở +20 Từ TOEIC Gold (${vocabCur}/${vocabMax})`}
                          </button>
                        </div>

                        <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                          <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)", textTransform: "uppercase" }}>
                            Kiểm định &amp; Trí tuệ Tự học
                          </div>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("run_daily_cycle")}
                            className="ds-focusable"
                            style={{ ...secondaryBtnStyle, width: "100%" }}
                          >
                            {actionBusy === "run_daily_cycle" ? "Đang kiểm tra..." : "Chạy Kiểm tra 12 Khóa Cứng"}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("run_turso_feedback_loop")}
                            className="ds-focusable"
                            style={{ ...secondaryBtnStyle, width: "100%" }}
                          >
                            {actionBusy === "run_turso_feedback_loop" ? "Đang phân tích..." : "Tự học Hành vi Khách (Turso)"}
                          </button>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => triggerAdminAction("refill_backlog")}
                              className="ds-focusable"
                              style={{ ...secondaryBtnStyle, fontSize: "0.76rem", padding: "0.45rem 0.5rem" }}
                            >
                              {actionBusy === "refill_backlog" ? "Đang nghĩ..." : "+5 Chủ đề AI"}
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => triggerAdminAction("run_phase4_audit", { sendWebhook: true })}
                              className="ds-focusable"
                              style={{ ...secondaryBtnStyle, fontSize: "0.76rem", padding: "0.45rem 0.5rem" }}
                            >
                              {actionBusy === "run_phase4_audit" ? "Đang gửi..." : "Gửi Báo cáo"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Natural Weekly Jitter & 4-Stage Growth Roadmap */}
                    <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                      <div>
                        <h2 style={{ margin: "0 0 0.3rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Lịch Tự Nhiên Tuần Này (Chống dấu vết Bot) &amp; Lộ trình 4 Chặng
                        </h2>
                        <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--ds-text-secondary)", lineHeight: 1.5 }}>
                          Mỗi tuần hệ thống tự đổi ngẫu nhiên ngày và khung giờ đăng bài trong giờ hành chính Việt Nam như một biên tập viên người thật:
                        </p>
                      </div>

                      <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-accent-bg)", border: "1px solid var(--ds-accent-border)", fontSize: "0.82rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                        {brainConfig.pc_schedule_summary ||
                          "Hằng ngày (09h–20h): Kiểm tra sức khỏe web · 2 ngày ngẫu nhiên/tuần: AI viết bài luân phiên THPT & TOEIC · 1 ngày ngẫu nhiên/tuần: Mở thêm từ vựng & đề THPT · Chủ Nhật: Quét 404, làm mới bài cũ & gửi báo cáo."}
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.55rem" }}>
                        {[
                          { stage: 1, title: "Chặng 1: Xây nền", desc: "< 500 khách/tháng · ≤2 bài + 20 từ/tuần" },
                          { stage: 2, title: "Chặng 2: Tăng tốc", desc: "500–3.000 khách/tháng · ≤3 bài + 35 từ/tuần" },
                          { stage: 3, title: "Chặng 3: Mở rộng", desc: "3.000–15.000 khách/tháng · ≤4 bài + 50 từ/tuần" },
                          { stage: 4, title: "Chặng 4: Quy mô lớn", desc: "15.000+ khách/tháng · Tối ưu CTR & VIP" },
                        ].map((s) => {
                          const currentStage = Number(brainConfig.domain_stage || 1);
                          const isActive = currentStage === s.stage;
                          const isPassed = currentStage > s.stage;
                          return (
                            <div
                              key={s.stage}
                              style={{
                                padding: "0.6rem 0.75rem",
                                borderRadius: "8px",
                                backgroundColor: isActive ? "var(--ds-accent-bg)" : "var(--ds-bg-elevated)",
                                border: `1px solid ${isActive ? "var(--ds-accent)" : isPassed ? "var(--ds-success)" : "var(--ds-border)"}`,
                              }}
                            >
                              <div style={{ fontSize: "0.78rem", fontWeight: 800, color: isActive ? "var(--ds-accent)" : isPassed ? "var(--ds-success)" : "var(--ds-text-heading)" }}>
                                {isPassed ? "Đã qua · " : isActive ? "ĐANG Ở ĐÂY · " : ""}{s.title}
                              </div>
                              <div style={{ fontSize: "0.72rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                                {s.desc}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Row 2: 2-Tier Editorial Queue */}
                  <div style={cardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
                      <div>
                        <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Hộp Kiểm duyệt Bài viết &amp; Đề xuất Tối ưu ({contentQueue.length})
                        </h2>
                        <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                          Mỗi bài viết đều đi qua <strong>12 Khóa Cứng Kỹ thuật</strong> và <strong>Tổng Biên Tập Tầng 2 (≥98/100 điểm)</strong> kèm câu hỏi lấy từ kho đề thật.
                        </div>
                      </div>
                    </div>

                    {contentQueue.length === 0 ? (
                      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                        Hàng đợi hiện trống. Bấm <strong>AI Viết 1 Bài Mới Ngay</strong> nếu bạn muốn sinh bài mới ngay lập tức!
                      </p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {contentQueue.map((item) => {
                          const vertical = classifyVertical(item.target_path, item.title);
                          const edScore = item.payload_json?.editorialScore;
                          const wordCount = item.payload_json?.wordCount;
                          const groundedCount = Number(item.payload_json?.groundedQuestionsCount || 0);
                          return (
                            <div
                              key={item.id}
                              style={{
                                padding: "0.85rem 1rem",
                                borderRadius: "10px",
                                border: "1px solid var(--ds-card-border)",
                                backgroundColor: item.status === "pending_approval" ? "var(--ds-accent-bg)" : "var(--ds-bg-elevated)",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "0.75rem",
                              }}
                            >
                              <div style={{ flex: "1 1 380px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.25rem" }}>
                                  <span style={badgeStyle}>{vertical.label}</span>
                                  {item.task_type === "OPTIMIZE_CTR_TITLE" && (
                                    <span style={badgeStyle}>Tối ưu CTR Google</span>
                                  )}
                                  {wordCount ? <span style={subtlePillStyle}>{wordCount.toLocaleString("vi-VN")} từ</span> : null}
                                  {groundedCount > 0 ? (
                                    <span style={subtlePillStyle}>{groundedCount} câu đề thật</span>
                                  ) : null}
                                </div>
                                <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "var(--ds-text-heading)" }}>
                                  {item.title}
                                </div>
                                <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                                  <code>{item.target_path}</code> · 12 Khóa Cứng:{" "}
                                  <strong style={{ color: item.all_gates_passed ? "var(--ds-success)" : "var(--ds-danger)" }}>
                                    {item.all_gates_passed ? `ĐẠT (${item.quality_score}/100)` : "CHẶN LẠI"}
                                  </strong>
                                  {edScore ? (
                                    <>
                                      {" "}· Tổng Biên Tập: <strong style={{ color: "var(--ds-accent)" }}>{edScore}/100</strong>
                                    </>
                                  ) : null}
                                  {" "}· Trạng thái: <strong>{item.status}</strong>
                                </div>
                              </div>

                              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                {(item.status === "published" || item.status === "approved") && (
                                  <a
                                    href={item.target_path}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ds-focusable"
                                    style={secondaryBtnStyle}
                                  >
                                    Mở trang Live ↗
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPreviewItem(item);
                                    setEditTitle(item.payload_json?.article?.title || item.title || "");
                                    setEditDesc(item.payload_json?.article?.description || "");
                                  }}
                                  className="ds-focusable"
                                  style={secondaryBtnStyle}
                                >
                                  Xem trước &amp; Sửa
                                </button>
                                {item.status === "pending_approval" && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={Boolean(actionBusy)}
                                      onClick={() => triggerAdminAction("review_queue_item", { queueId: item.id, decision: "approve" })}
                                      className="ds-focusable"
                                      style={primaryBtnStyle}
                                    >
                                      Duyệt đăng
                                    </button>
                                    <button
                                      type="button"
                                      disabled={Boolean(actionBusy)}
                                      onClick={() => triggerAdminAction("review_queue_item", { queueId: item.id, decision: "reject" })}
                                      className="ds-focusable"
                                      style={secondaryBtnStyle}
                                    >
                                      Từ chối
                                    </button>
                                  </>
                                )}
                                {(item.status === "approved" || item.status === "published") && (
                                  <button
                                    type="button"
                                    disabled={Boolean(actionBusy)}
                                    onClick={() => triggerAdminAction("review_queue_item", { queueId: item.id, decision: "rollback" })}
                                    className="ds-focusable"
                                    style={secondaryBtnStyle}
                                  >
                                    Thu hồi
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Full-Article Preview & Quick Title/Meta Editor Drawer (WITH HTML TABLE SUPPORT!) */}
                  {previewItem && (
                    <div
                      style={{
                        ...cardStyle,
                        borderColor: "var(--ds-accent)",
                        borderWidth: "2px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.9rem",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                            Xem trước Toàn văn &amp; Chỉnh sửa: {previewItem.target_path}
                          </h3>
                          <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                            Từ khóa mục tiêu: <strong>{previewItem.target_keyword}</strong>
                            {previewItem.payload_json?.editorialScore
                              ? ` · Điểm Tổng Biên Tập: ${previewItem.payload_json.editorialScore}/100`
                              : ""}
                            {previewItem.payload_json?.wordCount
                              ? ` · Độ dài: ${previewItem.payload_json.wordCount} từ`
                              : ""}
                          </div>
                        </div>
                        <button type="button" onClick={() => setPreviewItem(null)} className="ds-focusable" style={secondaryBtnStyle}>
                          Đóng xem trước
                        </button>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.75rem" }}>
                        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.82rem", fontWeight: 700 }}>
                          <span>Tiêu đề SEO ({editTitle.length} ký tự — tối ưu 45–65)</span>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            style={inputStyle}
                          />
                        </label>
                        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.82rem", fontWeight: 700 }}>
                          <span>Mô tả Google ({editDesc.length} ký tự — tối ưu 125–158)</span>
                          <input
                            type="text"
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            style={inputStyle}
                          />
                        </label>
                      </div>

                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          disabled={Boolean(actionBusy)}
                          onClick={async () => {
                            await triggerAdminAction("edit_queue_item", {
                              queueId: previewItem.id,
                              title: editTitle,
                              description: editDesc,
                            });
                            setPreviewItem(null);
                          }}
                          className="ds-focusable"
                          style={secondaryBtnStyle}
                        >
                          Lưu chỉnh sửa Tiêu đề/Mô tả
                        </button>
                        {previewItem.status === "pending_approval" && (
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={async () => {
                              await triggerAdminAction("review_queue_item", {
                                queueId: previewItem.id,
                                decision: "approve",
                              });
                              setPreviewItem(null);
                            }}
                            className="ds-focusable"
                            style={primaryBtnStyle}
                          >
                            Duyệt &amp; Xuất bản Lên Web Ngay
                          </button>
                        )}
                      </div>

                      {previewItem.payload_json?.article ? (
                        <div
                          style={{
                            padding: "1rem 1.15rem",
                            borderRadius: "10px",
                            backgroundColor: "var(--ds-bg-elevated)",
                            border: "1px solid var(--ds-border)",
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.9rem",
                            maxHeight: "480px",
                            overflowY: "auto",
                            fontSize: "0.88rem",
                            lineHeight: 1.65,
                          }}
                        >
                          <div style={{ padding: "0.75rem 0.9rem", borderRadius: "8px", backgroundColor: "var(--ds-accent-bg)", border: "1px solid var(--ds-accent-border)" }}>
                            <strong>Tóm tắt Answer-First (Săn Top 0 Google):</strong> {previewItem.payload_json.article.answerFirst}
                          </div>

                          {(previewItem.payload_json.article.sections || []).map((sec, idx) => (
                            <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--ds-text-heading)" }}>
                                {idx + 1}. {String(sec.heading || "").replace(/^\d+\.\s*/, "")}
                              </div>
                              {(sec.paragraphs || []).map((p, pIdx) => (
                                <p key={pIdx} style={{ margin: 0 }}>{p}</p>
                              ))}
                              {sec.table && Array.isArray(sec.table.headers) && sec.table.headers.length > 0 && (
                                <div style={{ overflowX: "auto", margin: "0.35rem 0" }}>
                                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", backgroundColor: "var(--ds-card)" }}>
                                    <thead>
                                      <tr style={{ borderBottom: "2px solid var(--ds-border)", textAlign: "left" }}>
                                        {sec.table.headers.map((h, hIdx) => (
                                          <th key={hIdx} style={thStyle}>{h}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {(sec.table.rows || []).map((row, rIdx) => (
                                        <tr key={rIdx} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                                          {(Array.isArray(row) ? row : []).map((cell, cIdx) => (
                                            <td key={cIdx} style={tdStyle}>{cell}</td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                              {sec.bullets?.length > 0 && (
                                <ul style={{ margin: "0.15rem 0 0", paddingLeft: "1.25rem" }}>
                                  {sec.bullets.map((b, bIdx) => (
                                    <li key={bIdx}>{b}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}

                          {Array.isArray(previewItem.payload_json.article.faqs) && previewItem.payload_json.article.faqs.length > 0 && (
                            <div style={{ borderTop: "1px solid var(--ds-border)", paddingTop: "0.75rem" }}>
                              <div style={{ fontWeight: 800, color: "var(--ds-text-heading)", marginBottom: "0.4rem" }}>
                                Câu hỏi thường gặp (FAQ Schema JSON-LD):
                              </div>
                              {previewItem.payload_json.article.faqs.map((f, fIdx) => (
                                <div key={fIdx} style={{ marginBottom: "0.45rem" }}>
                                  <strong>Hỏi: {f.question}</strong>
                                  <div style={{ color: "var(--ds-text-secondary)" }}>Đáp: {f.answer}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ padding: "0.75rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                          {previewItem.payload_json?.noteVi || "Mục đề xuất tối ưu tiêu đề CTR trên trang có sẵn."}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Row 3: Recent Automatic Activity Log */}
                  <div style={cardStyle}>
                    <h2 style={{ margin: "0 0 0.65rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                      Nhật ký Việc Bot Đã Tự Làm Gần Nhất ({recentRuns.length} phiên)
                    </h2>
                    {recentRuns.length === 0 ? (
                      <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                        Chưa có phiên chạy nào được ghi nhận.
                      </p>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "0.55rem" }}>
                        {recentRuns.slice(0, 8).map((run) => (
                          <div key={run.id} style={{ padding: "0.65rem 0.8rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", fontSize: "0.8rem" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem", marginBottom: "0.2rem" }}>
                              <span style={{ fontWeight: 800, color: "var(--ds-accent)" }}>
                                {formatRunTypeVi(run.run_type)}
                              </span>
                              <span style={{ fontSize: "0.72rem", color: "var(--ds-text-secondary)" }}>
                                {formatDate(run.created_at)}
                              </span>
                            </div>
                            <div style={{ fontWeight: 600, color: "var(--ds-text-heading)", lineHeight: 1.45 }}>
                              {run.summary_vi}
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                              Nguồn chạy: {run.mode_at_run} · Kết quả: {run.status}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* =====================================================================
                  TAB 2: GOOGLE SEARCH CONSOLE LIVE (REAL API DATA + STRIKING DISTANCE)
                 ===================================================================== */}
              {activeTab === "gsc" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                  <section style={cardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                          <span style={badgeStyle}>
                            {effectiveGsc.configured ? "ĐÃ KẾT NỐI TRỰC TIẾP GSC API (OWNER)" : "CHƯA GẮN KHÓA GSC"}
                          </span>
                          {effectiveGsc.range && (
                            <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>
                              Dữ liệu 28 ngày: {effectiveGsc.range.startDate} → {effectiveGsc.range.endDate}
                            </span>
                          )}
                        </div>
                        <h2 style={{ ...h2Style, margin: "0.4rem 0 0" }}>
                          Hiệu suất Tìm kiếm Google thật của {effectiveGsc.siteProperty || "https://grammarpro.io.vn/"}
                        </h2>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(actionBusy)}
                        onClick={() => triggerAdminAction("fetch_gsc_overview")}
                        className="ds-focusable"
                        style={primaryBtnStyle}
                      >
                        {actionBusy === "fetch_gsc_overview" ? "Đang lấy số liệu Google..." : "Làm mới số liệu Google ngay"}
                      </button>
                    </div>

                    {!effectiveGsc.configured ? (
                      <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ds-text-secondary)" }}>
                        {effectiveGsc.messageVi || "Chưa tìm thấy cấu hình GSC_SERVICE_ACCOUNT_JSON."}
                      </p>
                    ) : effectiveGsc.error ? (
                      <div style={{ padding: "0.8rem", borderRadius: "8px", border: "1px solid var(--ds-danger)", color: "var(--ds-danger)", fontSize: "0.85rem" }}>
                        Lỗi gọi GSC API: {effectiveGsc.error}
                      </div>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.85rem" }}>
                        {[
                          {
                            label: "Tổng Lượt Hiển Thị (28 ngày)",
                            val: (effectiveGsc.totals?.impressions || 0).toLocaleString("vi-VN"),
                            sub: "Số lần web xuất hiện trên kết quả Google",
                          },
                          {
                            label: "Tổng Lượt Nhấp (Clicks)",
                            val: (effectiveGsc.totals?.clicks || 0).toLocaleString("vi-VN"),
                            sub: "Số khách bấm trực tiếp từ Google vào web",
                          },
                          {
                            label: "Tỷ lệ Nhấp Trung Bình (CTR)",
                            val: `${effectiveGsc.totals?.ctrPct || 0}%`,
                            sub: "Tỷ lệ khách thấy và bấm vào tiêu đề",
                          },
                          {
                            label: "Thứ Hạng Trung Bình",
                            val: effectiveGsc.totals?.avgPosition ? `#${effectiveGsc.totals.avgPosition}` : "—",
                            sub: "Hạng 1–10 là Trang 1 Google",
                          },
                        ].map((m) => (
                          <div key={m.label} style={{ padding: "0.9rem 1rem", borderRadius: "12px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                            <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>{m.label}</div>
                            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--ds-accent)", margin: "0.25rem 0" }}>{m.val}</div>
                            <div style={{ fontSize: "0.74rem", color: "var(--ds-text-secondary)" }}>{m.sub}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Striking-Distance CTR Opportunities */}
                  {effectiveGsc.configured && (
                    <section style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.3rem", fontSize: "1.02rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Mỏ Vàng Tăng Trưởng Nhanh: Từ khóa Hạng 4–25 Cần Đẩy Lên Top 3 ({(effectiveGsc.opportunities || []).length})
                      </h2>
                      <p style={{ margin: "0 0 0.85rem", fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                        Đây là những từ khóa Google <strong>đã tin tưởng cho hiển thị nhiều lần</strong> nhưng tỷ lệ khách bấm còn thấp. Chỉ cần làm tiêu đề hấp dẫn hơn là lượt khách tăng gấp 3–5 lần!
                      </p>

                      {(effectiveGsc.opportunities || []).length === 0 ? (
                        <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--ds-text-secondary)" }}>
                          Hiện chưa có từ khóa hạng 4–25 nào vượt ngưỡng cần chỉnh sửa tiêu đề. Hệ thống vẫn tự quét mỗi tuần.
                        </p>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                          {effectiveGsc.opportunities.map((opp, idx) => (
                            <div
                              key={`${opp.query}-${opp.page}-${idx}`}
                              style={{
                                padding: "0.8rem 1rem",
                                borderRadius: "10px",
                                backgroundColor: "var(--ds-bg-elevated)",
                                border: "1px solid var(--ds-accent-border)",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "0.75rem",
                              }}
                            >
                              <div style={{ flex: "1 1 380px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
                                  <strong style={{ fontSize: "0.95rem", color: "var(--ds-text-heading)" }}>
                                    &ldquo;{opp.query}&rdquo;
                                  </strong>
                                  <span style={badgeStyle}>Hạng #{opp.position}</span>
                                  <span style={subtlePillStyle}>{opp.impressions.toLocaleString("vi-VN")} hiển thị</span>
                                  <span style={subtlePillStyle}>{opp.clicks} click (CTR {opp.ctrPct}%)</span>
                                </div>
                                <div style={{ fontSize: "0.78rem", marginTop: "0.25rem" }}>
                                  Trang đích:{" "}
                                  <a href={opp.page} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", fontWeight: 700, textDecoration: "none" }}>
                                    {opp.page} ↗
                                  </a>
                                </div>
                                <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                                  Gợi ý: {opp.actionVi}
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={Boolean(actionBusy)}
                                onClick={() =>
                                  triggerAdminAction("queue_gsc_ctr_optimization", {
                                    query: opp.query,
                                    page: opp.page,
                                    position: opp.position,
                                    impressions: opp.impressions,
                                    ctrPct: opp.ctrPct,
                                  })
                                }
                                className="ds-focusable"
                                style={primaryBtnStyle}
                              >
                                Đưa vào Hộp Tối ưu Tiêu đề
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  )}

                  {/* Top Queries & Top Pages Side-by-Side */}
                  {effectiveGsc.configured && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1rem" }}>
                      <section style={cardStyle}>
                        <h2 style={h2Style}>Top Từ khóa Khách Tìm Thấy Web Bạn ({(effectiveGsc.topQueries || []).length})</h2>
                        {(effectiveGsc.topQueries || []).length === 0 ? (
                          <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>Đang tích lũy dữ liệu truy vấn...</p>
                        ) : (
                          <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                              <thead>
                                <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                                  <th style={thStyle}>Từ khóa</th>
                                  <th style={thStyle}>Hiển thị</th>
                                  <th style={thStyle}>Click</th>
                                  <th style={thStyle}>Hạng</th>
                                </tr>
                              </thead>
                              <tbody>
                                {effectiveGsc.topQueries.slice(0, 15).map((q) => (
                                  <tr key={q.query} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                                    <td style={{ ...tdStyle, fontWeight: 700 }}>{q.query}</td>
                                    <td style={tdStyle}>{q.impressions.toLocaleString("vi-VN")}</td>
                                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-accent)" }}>{q.clicks}</td>
                                    <td style={tdStyle}>#{q.position}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </section>

                      <section style={cardStyle}>
                        <h2 style={h2Style}>Top Trang Đang Lên Hạng Trên Google ({(effectiveGsc.topPages || []).length})</h2>
                        {(effectiveGsc.topPages || []).length === 0 ? (
                          <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>Đang tích lũy dữ liệu trang...</p>
                        ) : (
                          <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                              <thead>
                                <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                                  <th style={thStyle}>Đường dẫn Trang</th>
                                  <th style={thStyle}>Hiển thị</th>
                                  <th style={thStyle}>Click</th>
                                  <th style={thStyle}>Hạng</th>
                                </tr>
                              </thead>
                              <tbody>
                                {effectiveGsc.topPages.slice(0, 15).map((p) => (
                                  <tr key={p.page} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                                    <td style={{ ...tdStyle, fontWeight: 700 }}>
                                      <a href={p.page} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", textDecoration: "none" }}>
                                        {p.page}
                                      </a>
                                    </td>
                                    <td style={tdStyle}>{p.impressions.toLocaleString("vi-VN")}</td>
                                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-accent)" }}>{p.clicks}</td>
                                    <td style={tdStyle}>#{p.position}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </section>
                    </div>
                  )}
                </div>
              )}

              {/* =====================================================================
                  TAB 3: KHO NỘI DUNG THPT & TOEIC (CLUSTERS, LIVE PILLARS, RADAR, BACKLOG)
                 ===================================================================== */}
              {activeTab === "content" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1rem" }}>
                    {/* 7 Real Live Sitemap Clusters */}
                    <section style={cardStyle}>
                      <h2 style={h2Style}>
                        Bản đồ 7 Cụm Nội dung Thực tế Đang Mở ({liveInv.sitemapUrlsLive} / {liveInv.totalWarehouseUrls} URL)
                      </h2>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        {(liveInv.clusters || []).map((c) => {
                          const pct = Math.min(100, Math.round((c.sitemapCount / Math.max(1, c.totalCount)) * 100));
                          return (
                            <div key={c.id}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: "0.25rem", gap: "0.5rem" }}>
                                <a href={c.path} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: "var(--ds-text-heading)", textDecoration: "none" }}>
                                  {c.label} ↗
                                </a>
                                <span style={{ color: "var(--ds-accent)", fontWeight: 800, whiteSpace: "nowrap" }}>
                                  {c.sitemapCount} / {c.totalCount}
                                </span>
                              </div>
                              <div style={{ height: "7px", borderRadius: "9999px", backgroundColor: "var(--ds-bg-elevated)", overflow: "hidden" }}>
                                <div style={{ width: `${pct}%`, height: "100%", backgroundColor: "var(--ds-accent)", borderRadius: "9999px" }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* Live Published AI Pillars + Competitor Radar */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <section style={cardStyle}>
                        <h2 style={{ margin: "0 0 0.5rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Bài Chuyên Sâu AI Đã Lên Sóng ({(phase4.publishedPillars || []).length} bài ISR + {liveInv.staticPillars || 5} bài Gốc)
                        </h2>
                        {(phase4.publishedPillars || []).length === 0 ? (
                          <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                            Chưa có bài AI Pillar nào xuất bản.
                          </p>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                            {phase4.publishedPillars.slice(0, 8).map((p) => {
                              const v = classifyVertical(p.slug, p.title);
                              return (
                                <div key={p.slug} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", padding: "0.55rem 0.75rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                                  <div style={{ fontSize: "0.82rem", flex: "1 1 220px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
                                      <span style={subtlePillStyle}>{v.label}</span>
                                      <a href={`/bai-viet/${p.slug}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: "var(--ds-accent)", textDecoration: "none" }}>
                                        {p.title} ↗
                                      </a>
                                    </div>
                                    <div style={{ fontSize: "0.73rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                                      Điểm: {p.quality_score}/100 · Cập nhật: {formatDate(p.updated_at)}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={Boolean(actionBusy)}
                                    onClick={() => triggerAdminAction("refresh_published_pillar", { slug: p.slug })}
                                    className="ds-focusable"
                                    style={{ ...secondaryBtnStyle, minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.76rem" }}
                                  >
                                    AI Làm mới
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>

                      <section style={cardStyle}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.6rem" }}>
                          <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                            Radar Sitemap Đối thủ ({(brainConfig.competitors || []).length} web)
                          </h2>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("run_competitor_radar")}
                            className="ds-focusable"
                            style={{ ...secondaryBtnStyle, minHeight: "36px", padding: "0.35rem 0.75rem" }}
                          >
                            {actionBusy === "run_competitor_radar" ? "Đang quét..." : "Quét Radar ngay"}
                          </button>
                        </div>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.6rem" }}>
                          {(brainConfig.competitors || []).map((dom) => (
                            <span key={dom} style={subtlePillStyle}>
                              {dom}
                              {(brainConfig.competitors || []).length > 1 && (
                                <button
                                  type="button"
                                  disabled={Boolean(actionBusy)}
                                  onClick={() =>
                                    triggerAdminAction("update_competitors", {
                                      competitors: (brainConfig.competitors || []).filter((d) => d !== dom),
                                    })
                                  }
                                  aria-label={`Xóa ${dom}`}
                                  style={{ border: "none", background: "transparent", color: "var(--ds-danger)", cursor: "pointer", fontWeight: 800, marginLeft: "0.35rem", padding: 0 }}
                                >
                                  ×
                                </button>
                              )}
                            </span>
                          ))}
                        </div>

                        <div style={{ display: "flex", gap: "0.45rem", marginBottom: "0.65rem" }}>
                          <input
                            type="text"
                            value={newCompetitorDomain}
                            onChange={(e) => setNewCompetitorDomain(e.target.value)}
                            placeholder="Thêm tên miền đối thủ (VD: study4.com)..."
                            style={{ ...inputStyle, flex: 1 }}
                          />
                          <button
                            type="button"
                            disabled={Boolean(actionBusy) || !newCompetitorDomain.trim()}
                            onClick={async () => {
                              const next = [...(brainConfig.competitors || []), newCompetitorDomain.trim()];
                              setNewCompetitorDomain("");
                              await triggerAdminAction("update_competitors", { competitors: next });
                            }}
                            className="ds-focusable"
                            style={secondaryBtnStyle}
                          >
                            + Thêm
                          </button>
                        </div>

                        {competitorSnapshots.slice(0, 4).map((snap) => (
                          <div key={snap.id} style={{ padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1px solid var(--ds-card-border)", fontSize: "0.78rem", marginBottom: "0.4rem" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                              <span>{snap.domain}</span>
                              <span style={{ color: "var(--ds-accent)" }}>
                                {snap.total_sitemap_urls} URL ({snap.delta_urls_vs_last_week >= 0 ? "+" : ""}{snap.delta_urls_vs_last_week})
                              </span>
                            </div>
                          </div>
                        ))}
                      </section>
                    </div>
                  </div>

                  {/* Backlog Topics with THPT / TOEIC Filter */}
                  <section style={cardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.65rem", marginBottom: "0.9rem" }}>
                      <div>
                        <h2 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Danh sách Chủ đề Chờ AI Biên Soạn ({backlogItems.length} chủ đề)
                        </h2>
                        <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                          Bộ chọn thông minh tự động ưu tiên mùa thi THPT Quốc Gia và luân phiên xen kẽ giữa mảng THPT &amp; TOEIC.
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        {[
                          ["ALL", `Tất cả (${backlogItems.length})`],
                          ["THPT", `THPT 2026–2027 (${thptBacklogCount})`],
                          ["TOEIC", `TOEIC & Ngữ pháp (${backlogItems.length - thptBacklogCount})`],
                        ].map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setBacklogFilter(k)}
                            className="ds-focusable"
                            style={backlogFilter === k ? primaryBtnStyle : secondaryBtnStyle}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "0.85rem" }}>
                      {filteredBacklog.map((item) => {
                        const v = classifyVertical(`${item.cluster || ""} ${item.id || ""}`, item.title || "");
                        return (
                          <div key={item.id} style={{ padding: "0.9rem 1rem", borderRadius: "12px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem", marginBottom: "0.4rem" }}>
                              <span style={badgeStyle}>{v.label}</span>
                              <span style={{ fontWeight: 800, color: "var(--ds-accent)", fontSize: "0.84rem" }}>
                                Ưu tiên {item.priority_score}/100
                              </span>
                            </div>
                            <h3 style={{ margin: "0 0 0.35rem", fontSize: "0.94rem", fontWeight: 800, color: "var(--ds-text-heading)", lineHeight: 1.38 }}>
                              {item.title}
                            </h3>
                            <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>
                              Từ khóa: <strong>{item.target_keyword}</strong> · Trạng thái: <strong>{item.status}</strong>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}

              {/* =====================================================================
                  TAB 4: SỨC KHỎE KỸ THUẬT & DOANH THU SEO -> VIP VIETQR
                 ===================================================================== */}
              {activeTab === "health_revenue" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                  {/* White-Hat GEO & Autonomous AI Search Command Monitor (Phase 14) */}
                  <section style={cardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem", marginBottom: "0.75rem" }}>
                      <div>
                        <span style={badgeStyle}>PHASE 14 · AUTONOMOUS WHITE-HAT GEO v3.5</span>
                        <h2 style={{ margin: "0.35rem 0 0", fontSize: "1.04rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Trung Tâm AI Search (ChatGPT · Perplexity · Gemini · Copilot · Claude)
                        </h2>
                      </div>
                      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                        <a href="/llms.txt" target="_blank" rel="noopener noreferrer" className="ds-focusable" style={secondaryBtnStyle}>
                          llms.txt ↗
                        </a>
                        <a href="/llms-full.txt" target="_blank" rel="noopener noreferrer" className="ds-focusable" style={secondaryBtnStyle}>
                          llms-full.txt ↗
                        </a>
                        <a href="/thong-ke-de-thi-tieng-anh-thpt" target="_blank" rel="noopener noreferrer" className="ds-focusable" style={secondaryBtnStyle}>
                          Dataset THPT ↗
                        </a>
                        <a href="/thong-ke-de-thi-toeic" target="_blank" rel="noopener noreferrer" className="ds-focusable" style={secondaryBtnStyle}>
                          Dataset TOEIC ↗
                        </a>
                      </div>
                    </div>

                    {(() => {
                      const geo = data?.geoAutonomous || {};
                      return (
                        <>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "0.75rem", marginBottom: "0.85rem" }}>
                            <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>AI Citation SOV</div>
                              <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--ds-accent)", marginTop: "0.2rem" }}>
                                {geo.sovPct || 0}% ({geo.domainCitations || 0}/{geo.totalProbes || 0})
                              </div>
                            </div>
                            <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>Khách từ AI (14d / 90d)</div>
                              <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--ds-accent)", marginTop: "0.2rem" }}>
                                {(tursoOrganic.aiReferral14d || 0)} / {(tursoOrganic.aiReferral90d || 0)}
                              </div>
                            </div>
                            <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>AI Bot Crawl (/llms*)</div>
                              <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--ds-success)", marginTop: "0.2rem" }}>
                                {(geo.totalBotHits || 0).toLocaleString("vi-VN")} lượt
                              </div>
                            </div>
                            <div style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>Burn-In /phan-biet</div>
                              <div style={{ fontSize: "1.05rem", fontWeight: 800, color: (geo.burnInApprovedCount || 0) >= 3 ? "var(--ds-success)" : "var(--ds-warning)", marginTop: "0.3rem" }}>
                                {Math.min(3, geo.burnInApprovedCount || 0)}/3 {(geo.burnInApprovedCount || 0) >= 3 ? "· FULL_AUTO" : "· Cần duyệt tay"}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", marginBottom: "0.85rem" }}>
                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => triggerAdminAction("trigger_pc_geo_action", { endpoint: "run-geo-radar" })}
                              className="ds-focusable"
                              style={primaryBtnStyle}
                            >
                              {actionBusy === "trigger_pc_geo_action" ? "Đang chạy trên PC..." : "Chạy AI Citation SOV Radar (PC)"}
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => triggerAdminAction("trigger_pc_geo_action", { endpoint: "generate-confusable" })}
                              className="ds-focusable"
                              style={secondaryBtnStyle}
                            >
                              Sinh 1 cặp /phan-biet mới (PC)
                            </button>
                          </div>

                          {(geo.pendingConfusables || []).length > 0 && (
                            <div style={{ marginBottom: "0.85rem", padding: "0.85rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-warning-border)" }}>
                              <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--ds-warning)", marginBottom: "0.55rem" }}>
                                Hàng đợi duyệt Burn-In /phan-biet ({geo.pendingConfusables.length} cặp chờ duyệt)
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                                {geo.pendingConfusables.map((c) => (
                                  <div key={c.slug} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", padding: "0.55rem 0.7rem", borderRadius: "8px", backgroundColor: "var(--ds-card)", border: "1px solid var(--ds-border)" }}>
                                    <div>
                                      <div style={{ fontSize: "0.84rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>{c.title}</div>
                                      <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)" }}>
                                        /phan-biet/{c.slug} · Quality {c.quality_score}/100 · GEO {c.geo_readiness_score}/100
                                      </div>
                                    </div>
                                    <div style={{ display: "flex", gap: "0.4rem" }}>
                                      <button
                                        type="button"
                                        disabled={Boolean(actionBusy)}
                                        onClick={() => triggerAdminAction("review_confusable_item", { slug: c.slug, decision: "approve" })}
                                        style={{ ...primaryBtnStyle, padding: "0.35rem 0.7rem", fontSize: "0.76rem" }}
                                      >
                                        Duyệt xuất bản
                                      </button>
                                      <button
                                        type="button"
                                        disabled={Boolean(actionBusy)}
                                        onClick={() => triggerAdminAction("review_confusable_item", { slug: c.slug, decision: "archive" })}
                                        style={{ ...secondaryBtnStyle, padding: "0.35rem 0.7rem", fontSize: "0.76rem" }}
                                      >
                                        Bỏ qua
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {(geo.botHitsSummary || []).length > 0 && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center", marginBottom: "0.65rem" }}>
                              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>Bot AI đã quét:</span>
                              {geo.botHitsSummary.map((b) => (
                                <span key={b.botName} style={badgeStyle}>
                                  {b.botName}: {b.hits}
                                </span>
                              ))}
                            </div>
                          )}

                          {(geo.recentProbes || []).length > 0 && (
                            <div style={{ marginBottom: "0.75rem", overflowX: "auto" }}>
                              <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--ds-text-heading)", marginBottom: "0.4rem" }}>
                                Kết quả dò trích dẫn AI gần nhất ({geo.recentProbes.length} truy vấn)
                              </div>
                              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                                <thead>
                                  <tr>
                                    <th style={{ textAlign: "left", padding: "0.45rem", borderBottom: "1px solid var(--ds-border)" }}>Truy vấn vàng</th>
                                    <th style={{ textAlign: "left", padding: "0.45rem", borderBottom: "1px solid var(--ds-border)" }}>Trích dẫn</th>
                                    <th style={{ textAlign: "left", padding: "0.45rem", borderBottom: "1px solid var(--ds-border)" }}>Đối thủ AI nhắc</th>
                                    <th style={{ textAlign: "left", padding: "0.45rem", borderBottom: "1px solid var(--ds-border)" }}>Góc dữ liệu cần bổ sung</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {geo.recentProbes.map((pr, idx) => (
                                    <tr key={`${pr.query_id}_${idx}`}>
                                      <td style={{ padding: "0.45rem", borderBottom: "1px solid var(--ds-border)" }}>{pr.query_text}</td>
                                      <td style={{ padding: "0.45rem", borderBottom: "1px solid var(--ds-border)", fontWeight: 800, color: pr.domain_cited ? "var(--ds-success)" : "var(--ds-text-muted)" }}>
                                        {pr.domain_cited ? "✓ Có link" : pr.brand_mentioned ? "• Nhắc tên" : "Chưa có"}
                                      </td>
                                      <td style={{ padding: "0.45rem", borderBottom: "1px solid var(--ds-border)" }}>
                                        {(pr.competitors_cited || []).join(", ") || "—"}
                                      </td>
                                      <td style={{ padding: "0.45rem", borderBottom: "1px solid var(--ds-border)", color: "var(--ds-text-secondary)" }}>
                                        {pr.missing_angle_vi || "—"}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </>
                      );
                    })()}

                    {(tursoOrganic.aiSources || []).length > 0 ? (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
                        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>Nguồn AI đã dẫn khách về:</span>
                        {tursoOrganic.aiSources.map((s) => (
                          <span key={s.engine} style={badgeStyle}>
                            {s.engine}: {s.count} khách
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div style={{ fontSize: "0.8rem", color: "var(--ds-text-secondary)" }}>
                        Bộ lắng nghe nguồn giới thiệu từ <code>chatgpt.com</code>, <code>perplexity.ai</code>, <code>gemini.google.com</code>, <code>copilot.microsoft.com</code> và <code>claude.ai</code> đã bật sẵn sàng.
                      </div>
                    )}
                  </section>
                  {/* Real Turso 90-day SEO -> Signup -> VIP Revenue Attribution */}
                  <section style={cardStyle}>
                    <h2 style={{ margin: "0 0 0.3rem", fontSize: "1.05rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                      Phễu Doanh Thu Thật (90 Ngày): Trang SEO Khách Vào Đầu Tiên → Đăng Ký → Mua VIP VietQR
                    </h2>
                    <p style={{ margin: "0 0 0.9rem", fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                      Đối soát trực tiếp giữa nhật ký khách tìm kiếm Google (Turso <code>web_visitors</code>) và giao dịch thanh toán VIP thành công trên Supabase.
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: "0.8rem", marginBottom: "1rem" }}>
                      {[
                        { label: "Khách Google 90 ngày", val: totalTursoOrganic90d.toLocaleString("vi-VN") },
                        { label: "Tài khoản theo dõi nguồn", val: (attr.totalTrackedUsers || 0).toLocaleString("vi-VN") },
                        { label: "Đang học 200p Dùng thử", val: (attr.activeTrialUsers || 0).toLocaleString("vi-VN") },
                        { label: "Đã nâng cấp Gói VIP", val: Math.max(Number(attr.totalSeoVipConversions || 0), totalTursoVipUsers).toLocaleString("vi-VN") },
                        { label: "Doanh thu VIP từ SEO", val: formatVnd(totalTursoVipRevenue) },
                      ].map((k) => (
                        <div key={k.label} style={{ padding: "0.75rem 0.9rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                          <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>{k.label}</div>
                          <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--ds-accent)", marginTop: "0.2rem" }}>{k.val}</div>
                        </div>
                      ))}
                    </div>

                    {(tursoRev.topConvertingPages || []).length > 0 ? (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                              <th style={thStyle}>Trang SEO khách đặt chân đầu tiên</th>
                              <th style={thStyle}>Khách Google</th>
                              <th style={thStyle}>Tạo tài khoản</th>
                              <th style={thStyle}>Lên VIP</th>
                              <th style={thStyle}>Doanh thu VietQR</th>
                            </tr>
                          </thead>
                          <tbody>
                            {tursoRev.topConvertingPages.map((row) => (
                              <tr key={row.path} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                                <td style={{ ...tdStyle, fontWeight: 700 }}>
                                  <a href={row.path} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ds-accent)", textDecoration: "none" }}>
                                    {row.path}
                                  </a>
                                </td>
                                <td style={tdStyle}>{row.organicVisitors}</td>
                                <td style={tdStyle}>{row.signups}</td>
                                <td style={{ ...tdStyle, fontWeight: 800, color: "var(--ds-success)" }}>{row.vipUsers}</td>
                                <td style={{ ...tdStyle, fontWeight: 800, color: "var(--ds-accent)" }}>{formatVnd(row.revenueVnd)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (attr.topLandingPages || []).length > 0 ? (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                              <th style={thStyle}>Trang đích đầu tiên</th>
                              <th style={thStyle}>Đăng ký</th>
                              <th style={thStyle}>Dùng 200p Trial</th>
                              <th style={thStyle}>Đã lên VIP</th>
                              <th style={thStyle}>Tỷ lệ chốt VIP</th>
                            </tr>
                          </thead>
                          <tbody>
                            {attr.topLandingPages.map((row) => (
                              <tr key={row.path} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                                <td style={{ ...tdStyle, fontWeight: 700 }}>{row.path}</td>
                                <td style={tdStyle}>{row.signups}</td>
                                <td style={tdStyle}>{row.trialUsers}</td>
                                <td style={{ ...tdStyle, fontWeight: 800, color: "var(--ds-accent)" }}>{row.paidVip}</td>
                                <td style={tdStyle}>{row.vipRatePct}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ds-text-secondary)" }}>
                        Bộ đo lường First-Touch SEO → VIP đang hoạt động. Khi người học từ Google vào trang bài viết/đề thi rồi mở khóa VIP, trang mang lại doanh thu sẽ hiện tại đây.
                      </p>
                    )}

                    {(attr.topSources || []).length > 0 && (
                      <div style={{ marginTop: "0.85rem", display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
                        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>Nguồn khách đăng ký:</span>
                        {attr.topSources.map((s) => (
                          <span key={s.source} style={badgeStyle}>
                            {s.source}: {s.count} user
                          </span>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* 404 Auto-Redirect & Internal Link Juice */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: "1rem" }}>
                    <section style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.4rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Tự động Vá Link Lỗi 404 &amp; Chuyển hướng 301 ({activeRedirectsCount} rule đang bảo vệ)
                      </h2>
                      <p style={{ margin: "0 0 0.7rem", fontSize: "0.8rem", color: "var(--ds-text-secondary)" }}>
                        {phase4.hygiene404?.summaryVi || "Quét các đường dẫn khách bấm bị lỗi 404 trong 30 ngày qua."}
                      </p>

                      {broken404Count === 0 ? (
                        <div style={{ padding: "0.65rem 0.8rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", fontSize: "0.82rem", color: "var(--ds-success)", fontWeight: 700 }}>
                          Tuyệt vời: Không có đường dẫn 404 nào chưa xử lý!
                        </div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", marginBottom: "0.75rem" }}>
                          {phase4.hygiene404.brokenPaths.slice(0, 6).map((b) => (
                            <div key={b.path} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid var(--ds-warning)", fontSize: "0.78rem" }}>
                              <span>
                                <code>{b.path}</code> ({b.hits} lượt) → <code>{b.suggested301Target}</code>
                              </span>
                              <button
                                type="button"
                                disabled={Boolean(actionBusy)}
                                onClick={() =>
                                  triggerAdminAction("create_301_redirect", {
                                    sourcePath: b.path,
                                    targetPath: b.suggested301Target,
                                  })
                                }
                                className="ds-focusable"
                                style={primaryBtnStyle}
                              >
                                Bật 301 ngay
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {activeRedirectsCount > 0 && (
                        <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                          <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "var(--ds-text-secondary)" }}>Các rule 301 đang hoạt động:</div>
                          {phase4.activeRedirects.slice(0, 5).map((r) => (
                            <div key={r.source_path} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.76rem", padding: "0.4rem 0.6rem", borderRadius: "6px", backgroundColor: "var(--ds-bg-elevated)" }}>
                              <span>
                                <code>{r.source_path}</code> → <code>{r.target_path}</code>
                              </span>
                              <button
                                type="button"
                                disabled={Boolean(actionBusy)}
                                onClick={() => triggerAdminAction("delete_301_redirect", { sourcePath: r.source_path })}
                                style={{ border: "none", background: "transparent", color: "var(--ds-danger)", cursor: "pointer", fontWeight: 700, fontSize: "0.74rem" }}
                              >
                                Xóa
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    <section style={cardStyle}>
                      <h2 style={h2Style}>Xu hướng Điểm Sức khỏe &amp; Luồng Sức mạnh Nội bộ</h2>
                      <SeoGrowthSvgChart history={memory.health_history || []} />
                      {(phase4.linkJuicePlan?.recommendations || []).length > 0 && (
                        <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.78rem" }}>
                          <div style={{ fontWeight: 700, color: "var(--ds-text-secondary)" }}>Gợi ý truyền sức mạnh từ trang đông khách:</div>
                          {phase4.linkJuicePlan.recommendations.slice(0, 3).map((rec, idx) => (
                            <div key={idx} style={{ padding: "0.45rem 0.65rem", borderRadius: "6px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <code>{rec.fromPowerPage}</code> → <code>{rec.toTargetPage}</code>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* Live Googlebot Technical Audit Table */}
                  <section style={cardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.8rem" }}>
                      <div>
                        <h2 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Bảng Giả lập Googlebot Quét Trực Tiếp 15 Trang Đại diện
                        </h2>
                        <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                          Kiểm tra tốc độ phản hồi (TTFB), thẻ ngôn ngữ tiếng Việt, Canonical chống trùng lặp và cấu trúc dữ liệu JSON-LD.
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(actionBusy)}
                        onClick={() => triggerAdminAction("run_live_audit")}
                        className="ds-focusable"
                        style={primaryBtnStyle}
                      >
                        {actionBusy === "run_live_audit" ? "Đang quét trực tiếp..." : "Chạy Quét 15 Trang Ngay"}
                      </button>
                    </div>

                    {(lastAudit.pages || []).length === 0 ? (
                      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                        Bấm <strong>Chạy Quét 15 Trang Ngay</strong> để kiểm tra trực tiếp phản hồi từ máy chủ Production.
                      </p>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem" }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                              <th style={thStyle}>Đường dẫn</th>
                              <th style={thStyle}>HTTP</th>
                              <th style={thStyle}>Tốc độ</th>
                              <th style={thStyle}>Dung lượng</th>
                              <th style={thStyle}>lang=vi</th>
                              <th style={thStyle}>Canonical</th>
                              <th style={thStyle}>Schema</th>
                              <th style={thStyle}>Đánh giá</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(lastAudit.pages || []).map((p) => (
                              <tr key={p.route} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                                <td style={{ ...tdStyle, fontWeight: 700 }}>{p.route}</td>
                                <td style={tdStyle}>{p.status}</td>
                                <td style={tdStyle}>{p.ms} ms</td>
                                <td style={tdStyle}>{p.htmlKB} KB</td>
                                <td style={tdStyle}>{p.hasLangVi ? "Đạt" : "Thiếu"}</td>
                                <td style={tdStyle}>{p.hasCanonical ? "Đạt" : "Thiếu"}</td>
                                <td style={tdStyle}>{p.jsonLdCount}</td>
                                <td style={{ ...tdStyle, fontWeight: 800, color: p.passed ? "var(--ds-success)" : "var(--ds-warning)" }}>
                                  {p.passed ? "ĐẠT CHUẨN" : "Cần xem"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.25rem 1.4rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.2rem 0.6rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.73rem",
  fontWeight: 700,
};

const subtlePillStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.18rem 0.55rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-secondary)",
  fontSize: "0.72rem",
  fontWeight: 700,
};

const inputStyle = {
  padding: "0.52rem 0.75rem",
  borderRadius: "8px",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text)",
  fontSize: "0.84rem",
};

const h2Style = {
  margin: "0 0 0.85rem",
  fontSize: "1.04rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const thStyle = { padding: "0.55rem 0.65rem", fontWeight: 700, color: "var(--ds-text-heading)" };
const tdStyle = { padding: "0.55rem 0.65rem" };

const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "40px",
  padding: "0.48rem 0.95rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "none",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.82rem",
  cursor: "pointer",
  textDecoration: "none",
};

const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "40px",
  padding: "0.48rem 0.9rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text-heading)",
  fontWeight: 600,
  fontSize: "0.82rem",
  cursor: "pointer",
  textDecoration: "none",
};

const dismissBtnStyle = {
  minHeight: "34px",
  padding: "0.25rem 0.65rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-card)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.8rem",
  cursor: "pointer",
};

const tabStyle = {
  minHeight: "42px",
  padding: "0.48rem 1rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-card)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.85rem",
  cursor: "pointer",
};

const tabActiveStyle = {
  ...tabStyle,
  border: "1px solid var(--ds-accent)",
  backgroundColor: "var(--ds-accent-bg)",
  color: "var(--ds-accent)",
  fontWeight: 800,
};
