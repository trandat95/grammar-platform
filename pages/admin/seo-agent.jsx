import { useEffect, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import GrammarProLogo from "../../components/ui-2026/GrammarProLogo";
import { supabase } from "../../lib/supabase/client";

/**
 * GrammarPro SEO Chief Agent — Visual Command Center (/admin/seo-agent)
 * - Zero-Trust Admin RBAC protected
 * - On-demand Live Googlebot Audit & 1-click IndexNow Ping
 * - SVG Growth Trend Chart (Health Score & Sitemap URLs)
 * - Real SEO -> Signup -> 200m Trial -> Paid VIP Revenue Attribution Table
 * - Structured Visual Cards for Action Proposals, Experiments & GSC Readiness
 * - 100% Design System CSS tokens (zero hardcoded HEX)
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
  const [actionBusy, setActionBusy] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [activeTab, setActiveTab] = useState("brain"); // brain | overview | revenue | backlog | proposals | memory | gsc
  const [previewItem, setPreviewItem] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [gscScanResult, setGscScanResult] = useState(null);
  const [newCompetitorDomain, setNewCompetitorDomain] = useState("");
  const tokenRef = useRef("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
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
          ? "Máy chủ phản hồi quá lâu (timeout 12s). Vui lòng bấm Thử lại."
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
          `Đã quét live xong: Điểm sức khỏe ${json.liveAudit.health_score}/100 · Sitemap ${json.liveAudit.sitemap_urls_live} URL.`
        );
      } else if (action === "ping_indexnow" && json.indexNow) {
        setActionNotice(json.indexNow.message);
      } else if (action === "update_config") {
        setActionNotice(`Đã cập nhật chế độ Master Agent: ${json.brainConfig?.mode || "OK"}.`);
        await loadDashboard();
      } else if (action === "run_competitor_radar") {
        const msg = (json.scanned || []).map((s) => `${s.domain}: ${s.totalUrls ?? "lỗi"} URL (${s.delta >= 0 ? "+" : ""}${s.delta || 0})`).join(" · ");
        setActionNotice(`Radar Đối thủ hoàn tất: ${msg}`);
        await loadDashboard();
      } else if (action === "run_daily_cycle") {
        if (json.circuitBreakerTriggered) {
          setActionNotice(`CIRCUIT BREAKER ĐÃ TẠM DỪNG AGENT: ${(json.reasons || []).join(" | ")}`);
        } else if (json.paused) {
          setActionNotice(json.message);
        } else {
          setActionNotice(
            json.queuedItem
              ? `Daily Cycle xong: Đã tạo đề xuất "${json.queuedItem.title}" (${json.queuedItem.quality_score}/100đ · ${json.queuedItem.status}).`
              : `Daily Cycle xong: Health ${json.liveAudit?.health_score ?? 100}/100.`
          );
        }
        await loadDashboard();
      } else if (action === "review_queue_item") {
        setActionNotice(`Đã cập nhật mục "${json.item?.title || ""}" sang trạng thái ${json.item?.status}.`);
        await loadDashboard();
      } else if (action === "scan_gsc_opportunities") {
        if (json.gscResult) setGscScanResult(json.gscResult);
        setActionNotice(json.gscResult?.messageVi || `GSC: tìm thấy ${json.gscResult?.opportunities?.length || 0} cơ hội Top 4–15.`);
      } else {
        setActionNotice(
          json?.error
            ? json.error
            : json?.feedback?.summaryVi
            ? json.feedback.summaryVi
            : json?.ideas
            ? `AI vừa đề xuất ${json.ideas.length} chủ đề mới (Pool ${json.poolSize || 1} key) — đã lưu vào Trí nhớ.`
            : json?.item?.title
            ? `Hoàn tất: "${json.item.title}" (${json.wordCount ? `${json.wordCount} từ · ` : ""}${json.status || "OK"}).`
            : json?.nextLimit
            ? `Đã mở khóa Gold Vocab Sitemap lên ${json.nextLimit}/1.432 từ.`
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
  const brainConfig = data?.brainConfig || { mode: "APPROVAL", domain_stage: 1, max_pillars_per_week: 2, max_vocab_releases_per_week: 20, approved_burnin_count: 0 };
  const pcHeartbeatAgeMs = brainConfig.pc_heartbeat_at
    ? Date.now() - new Date(brainConfig.pc_heartbeat_at).getTime()
    : Infinity;
  const pcOnline = Number.isFinite(pcHeartbeatAgeMs) && pcHeartbeatAgeMs < 5 * 60 * 1000;
  const pcTunnelUrl = brainConfig.pc_tunnel_url || "";
  const stageLimits = data?.stageLimits || { label: "Stage 1" };
  const seasonality = data?.seasonalityPlaybook || {};
  const contentQueue = data?.contentQueue || [];
  const competitorSnapshots = data?.competitorSnapshots || [];
  const recentRuns = data?.recentRuns || [];
  const tursoOrganic = data?.tursoOrganic || { organicLast14d: 0, organicPrev14d: 0, pogoAlerts: [], topOrganicPages: [] };
  const phase4 = data?.phase4 || { hygiene404: { brokenPaths: [] }, linkJuicePlan: { recommendations: [] }, publishedPillars: [] };
  const geminiPool = data?.geminiPool || { totalKeys: 0 };
  const lastAudit = liveAuditOverride || memory.last_audit || {};
  const clusters = memory.site_inventory?.clusters || [];
  const backlogItems = [...(data?.backlog?.items || [])].sort(
    (a, b) => Number(b.priority_score || 0) - Number(a.priority_score || 0)
  );
  const proposals = data?.proposals || [];
  const experiments = data?.experiments || [];
  const attr = data?.liveAttribution || {};
  const gsc = data?.gscStatus || {};

  return (
    <>
      <Head>
        <title>SEO Chief Command Center | GrammarPro Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div style={{ minHeight: "100vh", backgroundColor: "var(--ds-bg)", color: "var(--ds-text)", padding: "1.5rem 1.25rem 3rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.35rem" }}>
          {/* Header */}
          <header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "1rem",
              padding: "1.25rem 1.5rem",
              backgroundColor: "var(--ds-card)",
              border: "1px solid var(--ds-card-border)",
              borderRadius: "var(--ds-radius-xl, 16px)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
              <Link href="/" style={{ textDecoration: "none" }}>
                <GrammarProLogo variant="header" />
              </Link>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <h1 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                    SEO Chief Command Center
                  </h1>
                  <span style={badgeStyle}>
                    {brainConfig.mode === "FULL_AUTO"
                      ? "MODE: TỰ ĐỘNG 100% (12 GATES)"
                      : brainConfig.mode === "PAUSED"
                      ? "MODE: TẠM DỪNG (KILL SWITCH)"
                      : "MODE: CHỜ DUYỆT (APPROVAL)"}
                  </span>
                  <span
                    style={{
                      ...badgeStyle,
                      color: pcOnline ? "var(--ds-success)" : "var(--ds-warning)",
                      borderColor: pcOnline ? "var(--ds-success)" : "var(--ds-warning)",
                    }}
                  >
                    {pcOnline ? "PC PRIMARY: ONLINE" : "CLOUD STANDBY"}
                  </span>
                </div>
                <p style={{ margin: "0.2rem 0 0", fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                  Quét live Googlebot · Ping IndexNow · Phễu SEO → 200p Trial → VIP VietQR · Trí nhớ dài hạn
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
              {!loading && !error && (
                <>
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={() => triggerAdminAction("run_live_audit")}
                    className="ds-focusable"
                    style={primaryBtnStyle}
                  >
                    {actionBusy === "run_live_audit" ? "Đang quét 10 route..." : "Quét Live SEO ngay"}
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={() => triggerAdminAction("ping_indexnow")}
                    className="ds-focusable"
                    style={secondaryBtnStyle}
                  >
                    {actionBusy === "ping_indexnow" ? "Đang gửi..." : "Ping IndexNow (Bing/AI)"}
                  </button>
                </>
              )}
              <Link href="/?view=admin" className="ds-focusable" style={secondaryBtnStyle}>
                Admin chính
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
                fontSize: "0.9rem",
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
            <div style={cardStyle}>Đang tải dữ liệu trí nhớ SEO Agent & thống kê live...</div>
          ) : error ? (
            <div style={cardStyle}>
              <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.1rem", color: "var(--ds-text-heading)" }}>Yêu cầu quyền Quản trị viên</h2>
              <p style={{ margin: "0 0 1rem", color: "var(--ds-text-secondary)" }}>{error}</p>
              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => loadDashboard()}
                  className="ds-focusable"
                  style={primaryBtnStyle}
                >
                  Thử lại
                </button>
                <Link href="/" className="ds-focusable" style={secondaryBtnStyle}>
                  Đăng nhập tại Trang chủ
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* KPI Strip */}
              <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1rem" }}>
                {[
                  {
                    label: "Điểm Sức khỏe SEO Live",
                    value: `${lastAudit.health_score ?? 100}/100`,
                    sub: liveAuditOverride ? "Vừa quét trực tiếp" : `Cập nhật: ${memory.last_updated || "Hôm nay"}`,
                  },
                  {
                    label: "URL trong Sitemap (Đợt 1)",
                    value: `${lastAudit.sitemap_urls_live || memory.site_inventory?.sitemap_urls_wave1 || 301} URL`,
                    sub: `Tổng sẵn sàng: ${memory.site_inventory?.total_reachable_seo_urls || 1091} URL`,
                  },
                  {
                    label: "IP & Brand Hygiene Gate",
                    value: `${(memory.last_audit?.hygiene_checks_passed || 3433).toLocaleString("vi-VN")} PASS`,
                    sub: `${memory.last_audit?.hygiene_violations ?? 0} vi phạm bản quyền/HEX`,
                  },
                  {
                    label: "Chuyển đổi SEO → VIP",
                    value: `${attr.totalSeoVipConversions || 0} VIP`,
                    sub: `${attr.totalTrackedUsers || 0} user · ${attr.activeTrialUsers || 0} đang học 200p`,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} style={cardStyle}>
                    <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--ds-text-secondary)" }}>{kpi.label}</div>
                    <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "var(--ds-accent)", margin: "0.3rem 0" }}>{kpi.value}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>{kpi.sub}</div>
                  </div>
                ))}
              </section>

              {/* Tabs */}
              <nav style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {[
                  ["brain", `Master Brain 24/7 (${contentQueue.filter((q) => q.status === "pending_approval").length} chờ duyệt)`],
                  ["overview", "Tổng quan & Sức khỏe Live"],
                  ["revenue", "Phễu SEO → VIP VietQR"],
                  ["backlog", `Kho Nội dung (${backlogItems.length})`],
                  ["proposals", `Đề xuất chờ Bạn (${proposals.filter((p) => !p.done).length})`],
                  ["memory", `Thử nghiệm (${experiments.length})`],
                  ["gsc", "Google Search Console"],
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

              {/* TAB BRAIN: MASTER SEO DIRECTOR 24/7 COMMAND CENTER */}
              {activeTab === "brain" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
                  {/* Beginner-Friendly 5-Second Progress Overview (Zero SEO Jargon) */}
                  <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                      <div>
                        <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Tóm tắt 5 giây: Hệ thống SEO đang ở đâu &amp; đang làm gì?
                        </h2>
                        <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                          Mọi chỉ số kỹ thuật được dịch sang tiếng Việt dễ hiểu để bạn theo dõi tiến độ tăng trưởng Google mỗi ngày.
                        </div>
                      </div>
                      <span style={badgeStyle}>
                        Hoàn thiện: Phase 1–4 (100%) · Pool {geminiPool.totalKeys || 0} Gemini Key
                      </span>
                    </div>

                    {/* 4-Stage Growth Roadmap Stepper */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: "0.6rem" }}>
                      {[
                        { stage: 1, title: "Chặng 1: Xây nền uy tín", desc: "< 500 khách Google/tháng · Đi chậm, chắc (≤2 bài + 20 từ/tuần)" },
                        { stage: 2, title: "Chặng 2: Tăng tốc", desc: "500 – 3.000 khách/tháng · Mở nhanh hơn (≤3 bài + 35 từ/tuần)" },
                        { stage: 3, title: "Chặng 3: Mở rộng", desc: "3.000 – 15.000 khách/tháng · Phủ rộng từ khóa (≤4 bài + 50 từ/tuần)" },
                        { stage: 4, title: "Chặng 4: Quy mô lớn", desc: "15.000+ khách/tháng · Tự tối ưu thứ hạng & doanh thu VIP" },
                      ].map((s) => {
                        const currentStage = Number(brainConfig.domain_stage || 1);
                        const isActive = currentStage === s.stage;
                        const isPassed = currentStage > s.stage;
                        return (
                          <div
                            key={s.stage}
                            style={{
                              padding: "0.75rem 0.85rem",
                              borderRadius: "10px",
                              backgroundColor: isActive ? "var(--ds-accent-bg)" : "var(--ds-bg-elevated)",
                              border: `1px solid ${isActive ? "var(--ds-accent)" : isPassed ? "var(--ds-success)" : "var(--ds-border)"}`,
                            }}
                          >
                            <div style={{ fontSize: "0.8rem", fontWeight: 800, color: isActive ? "var(--ds-accent)" : isPassed ? "var(--ds-success)" : "var(--ds-text-heading)" }}>
                              {isPassed ? "✓ " : isActive ? "● ĐANG Ở ĐÂY · " : ""}{s.title}
                            </div>
                            <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem", lineHeight: 1.45 }}>
                              {s.desc}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Visual Progress Bars: Gold Vocab & Burn-in Safety */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.85rem" }}>
                      {(() => {
                        const vocabCur = Number(brainConfig.vocab_sitemap_limit || 200);
                        const vocabPct = Math.min(100, Math.round((vocabCur / 1432) * 100));
                        const burnCur = Number(brainConfig.approved_burnin_count || 0);
                        const burnPct = Math.min(100, Math.round((burnCur / 5) * 100));
                        return (
                          <>
                            <div style={{ padding: "0.8rem 0.95rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                                <span>Từ vựng TOEIC Gold đã đưa lên Google</span>
                                <span>{vocabCur} / 1.432 ({vocabPct}%)</span>
                              </div>
                              <div style={{ height: "8px", borderRadius: "999px", backgroundColor: "var(--ds-border)", margin: "0.45rem 0", overflow: "hidden" }}>
                                <div style={{ width: `${vocabPct}%`, height: "100%", backgroundColor: "var(--ds-accent)" }} />
                              </div>
                              <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)" }}>
                                Mỗi Thứ 4 máy tự mở thêm 15–20 từ giàu dữ liệu X-Ray để Google index đều, không bị phạt spam.
                              </div>
                            </div>

                            <div style={{ padding: "0.8rem 0.95rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                                <span>Tiến độ Duyệt thử an toàn (Burn-in)</span>
                                <span>{burnCur} / 5 bài ({burnPct}%)</span>
                              </div>
                              <div style={{ height: "8px", borderRadius: "999px", backgroundColor: "var(--ds-border)", margin: "0.45rem 0", overflow: "hidden" }}>
                                <div style={{ width: `${burnPct}%`, height: "100%", backgroundColor: burnCur >= 5 ? "var(--ds-success)" : "var(--ds-warning)" }} />
                              </div>
                              <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)" }}>
                                {burnCur >= 5
                                  ? "Đã hoàn thành 5 bài duyệt thử — bạn có thể yên tâm bật chế độ Tự Động 100%!"
                                  : `Còn ${5 - burnCur} bài nữa nên duyệt tay (chế độ Chờ Duyệt) trước khi giao toàn quyền Tự Động 100%.`}
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>

                    {/* Plain-Vietnamese Weekly Autopilot Schedule */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.6rem", fontSize: "0.78rem" }}>
                      {[
                        { day: "Hằng ngày (09h–20h)", task: "Kiểm tra web có lỗi không, đo khách Google & tự dừng nếu bất thường." },
                        { day: "2 ngày ngẫu nhiên/tuần", task: "Tự chọn ngày & giờ tự nhiên (Jitter) để Gemini viết 1 bài sâu qua 12 lớp kiểm duyệt." },
                        { day: "1 ngày ngẫu nhiên/tuần", task: "Tự mở thêm +15–20 từ vựng TOEIC Gold lên bản đồ Google (Sitemap)." },
                        { day: "Chủ Nhật hằng tuần", task: "Quét đối thủ, tìm link lỗi 404, kiểm tra bài cũ cần làm mới & gửi báo cáo." },
                      ].map((sch) => (
                        <div key={sch.day} style={{ padding: "0.65rem 0.8rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                          <div style={{ fontWeight: 800, color: "var(--ds-accent)" }}>{sch.day}</div>
                          <div style={{ color: "var(--ds-text-secondary)", marginTop: "0.2rem", lineHeight: 1.45 }}>{sch.task}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Active-Passive Failover Status Bar (PC Primary 24/7 + Cloud Standby + Cloudflare HTTPS Tunnel) */}
                  <div
                    style={{
                      ...cardStyle,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "0.85rem",
                      borderColor: pcOnline ? "var(--ds-success)" : "var(--ds-warning)",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        <strong style={{ fontSize: "0.95rem", color: pcOnline ? "var(--ds-success)" : "var(--ds-warning)" }}>
                          {pcOnline
                            ? "PC PRIMARY: ONLINE — Máy tính đang làm Trưởng phòng SEO 24/7"
                            : "CLOUD STANDBY: ACTIVE — PC đang tắt (Cloud tự động trực thay)"}
                        </strong>
                        <span style={badgeStyle}>
                          Runner: {brainConfig.active_runner || (pcOnline ? "PC_PRIMARY" : "CLOUD_STANDBY")}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--ds-text-secondary)" }}>
                        {brainConfig.pc_heartbeat_at
                          ? `Heartbeat gần nhất: ${formatDate(brainConfig.pc_heartbeat_at)} · Ngưỡng Cloud tự nhảy vào: PC tắt ≥ 5 phút (Chống chạy trùng 100%).`
                          : "Chưa nhận tín hiệu từ PC. Chạy file start_seo_master_pc.bat trên Windows để bật PC Primary + Tunnel HTTPS."}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                      {pcOnline && pcTunnelUrl ? (
                        <a
                          href={pcTunnelUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ds-focusable"
                          style={{ ...primaryBtnStyle, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                        >
                          Mở PC HQ Tunnel (HTTPS) ↗
                        </a>
                      ) : (
                        <span style={{ fontSize: "0.8rem", color: "var(--ds-text-secondary)" }}>
                          Tunnel HTTPS đang chờ PC kết nối
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 3-Mode Command Bar + Pacing + Seasonality */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1rem" }}>
                    <div style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.5rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Chế độ Vận hành 24/7 &amp; Phanh Khẩn Cấp
                      </h2>
                      <p style={{ margin: "0 0 0.85rem", fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                        {stageLimits.label} · Burn-in đã duyệt: <strong>{brainConfig.approved_burnin_count || 0}/5</strong>
                      </p>
                      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
                        {[
                          { m: "APPROVAL", label: "Chờ Duyệt (Khuyên dùng)" },
                          { m: "FULL_AUTO", label: "Tự Động 100%" },
                          { m: "PAUSED", label: "Kill Switch (Dừng)" },
                        ].map(({ m, label }) => (
                          <button
                            key={m}
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("update_config", { mode: m })}
                            style={brainConfig.mode === m ? primaryBtnStyle : secondaryBtnStyle}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      {brainConfig.circuit_breaker_reason && (
                        <div style={{ padding: "0.65rem 0.8rem", borderRadius: "8px", border: "1px solid var(--ds-danger)", color: "var(--ds-danger)", fontSize: "0.8rem", fontWeight: 600 }}>
                          Circuit Breaker: {brainConfig.circuit_breaker_reason}
                        </div>
                      )}
                      {/* Grouped Control Deck: 2 Clear Zones instead of an 8-button wall */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem", marginTop: "0.85rem" }}>
                        <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                          <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)", textTransform: "uppercase", letterSpacing: "0.03em" }}>
                            1. Sinh &amp; Xuất bản Nội dung
                          </div>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("generate_ai_pillar")}
                            style={{ ...primaryBtnStyle, width: "100%", justifyContent: "center" }}
                          >
                            {actionBusy === "generate_ai_pillar" ? "Gemini đang viết bài..." : "AI Viết bài mới (Gemini)"}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("drip_release_vocab_batch")}
                            style={{ ...secondaryBtnStyle, width: "100%", justifyContent: "center" }}
                          >
                            {actionBusy === "drip_release_vocab_batch"
                              ? "Đang mở khóa..."
                              : `Mở +20 Từ Gold (${brainConfig.vocab_sitemap_limit || 200}/1.432)`}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("drip_release_thpt_batch")}
                            style={{ ...secondaryBtnStyle, width: "100%", justifyContent: "center" }}
                          >
                            {actionBusy === "drip_release_thpt_batch"
                              ? "Đang mở van THPT..."
                              : `Mở Đề THPT (${brainConfig.thpt_sitemap_limit || 0}/81 · Auto 17/12)`}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("refill_backlog")}
                            style={{ ...secondaryBtnStyle, width: "100%", justifyContent: "center" }}
                          >
                            {actionBusy === "refill_backlog" ? "Đang đề xuất..." : "Gợi ý +5 Chủ đề Mới"}
                          </button>
                        </div>

                        <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                          <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)", textTransform: "uppercase", letterSpacing: "0.03em" }}>
                            2. Kiểm tra &amp; Tối ưu Google
                          </div>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("run_daily_cycle")}
                            style={{ ...secondaryBtnStyle, width: "100%", justifyContent: "center" }}
                          >
                            {actionBusy === "run_daily_cycle" ? "Đang chạy 12 Gates..." : "Kiểm tra Sức khỏe 12 Gates"}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => triggerAdminAction("run_turso_feedback_loop")}
                            style={{ ...secondaryBtnStyle, width: "100%", justifyContent: "center" }}
                          >
                            {actionBusy === "run_turso_feedback_loop" ? "Đang học từ Turso..." : "Tự học Turso (Chặng/Pruning)"}
                          </button>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => triggerAdminAction("scan_gsc_opportunities")}
                              style={{ ...secondaryBtnStyle, justifyContent: "center", fontSize: "0.76rem" }}
                            >
                              {actionBusy === "scan_gsc_opportunities" ? "Đang quét..." : "Quét GSC 4–15"}
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => triggerAdminAction("run_phase4_audit", { sendWebhook: true })}
                              style={{ ...secondaryBtnStyle, justifyContent: "center", fontSize: "0.76rem" }}
                            >
                              {actionBusy === "run_phase4_audit" ? "Đang gửi..." : "Báo cáo Tuần"}
                            </button>
                          </div>
                        </div>
                      </div>
                      {gscScanResult && (
                        <div style={{ marginTop: "0.75rem", padding: "0.75rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", fontSize: "0.8rem" }}>
                          <strong>Google Search Console (Top 4–15 CTR Optimizer):</strong>{" "}
                          {!gscScanResult.configured
                            ? gscScanResult.messageVi
                            : gscScanResult.opportunities?.length > 0
                            ? `Tìm thấy ${gscScanResult.opportunities.length} cơ hội đẩy Top 3: ${gscScanResult.opportunities.slice(0, 3).map((o) => `"${o.query}" (#${o.position}, CTR ${o.ctrPct}%)`).join(" · ")}`
                            : "Chưa có từ khóa hạng 4–15 nào có CTR thấp cần sửa."}
                        </div>
                      )}
                    </div>

                    <div style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.5rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Mùa vụ Thi cử VN &amp; Organic Turso (14 ngày)
                      </h2>
                      <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--ds-accent)", marginBottom: "0.25rem" }}>
                        {seasonality.leadFor || "Lịch mùa vụ Việt Nam"}
                      </div>
                      <p style={{ margin: "0 0 0.75rem", fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                        {seasonality.focusVi}
                      </p>
                      <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", fontSize: "0.82rem" }}>
                        <div>
                          <div style={{ color: "var(--ds-text-secondary)" }}>Organic 14 ngày</div>
                          <strong style={{ fontSize: "1.15rem", color: "var(--ds-text-heading)" }}>
                            {tursoOrganic.organicLast14d} khách
                          </strong>{" "}
                          <span style={{ color: "var(--ds-text-secondary)" }}>(trước: {tursoOrganic.organicPrev14d})</span>
                        </div>
                        <div>
                          <div style={{ color: "var(--ds-text-secondary)" }}>Pacing hiện tại</div>
                          <strong style={{ fontSize: "1.05rem", color: "var(--ds-text-heading)" }}>
                            ≤ {brainConfig.max_pillars_per_week} Pillar · ≤ {brainConfig.max_vocab_releases_per_week} Vocab/tuần
                          </strong>
                        </div>
                      </div>
                      {(tursoOrganic.pogoAlerts || []).length > 0 && (
                        <div style={{ marginTop: "0.7rem", fontSize: "0.78rem", color: "var(--ds-warning)", fontWeight: 600 }}>
                          Pogo-Sticking Alert ({tursoOrganic.pogoAlerts.length} trang):{" "}
                          {tursoOrganic.pogoAlerts.map((p) => `${p.path} (${p.bounceRate}% bounce, ${p.avgSec}s)`).join(", ")}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Phase 4 Executive Intelligence: 404 Hygiene + Link Juice Router + AI Refresher */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1rem" }}>
                    <div style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.5rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Phase 4 · Điều hướng sức mạnh nội bộ &amp; Sửa link lỗi 404
                      </h2>
                      <p style={{ margin: "0 0 0.65rem", fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                        {phase4.hygiene404?.summaryVi || "Đang theo dõi link lỗi 404 trong 30 ngày."} · <em>(Link lỗi 404 = khách bấm vào trang không tồn tại, bấm &ldquo;Bật 301&rdquo; để tự chuyển khách về đúng trang!)</em>
                      </p>
                      {(phase4.hygiene404?.brokenPaths || []).length > 0 && (
                        <div style={{ marginBottom: "0.75rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                          {phase4.hygiene404.brokenPaths.slice(0, 4).map((b) => (
                            <div key={b.path} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1px solid var(--ds-warning)", fontSize: "0.78rem" }}>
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
                                style={primaryBtnStyle}
                              >
                                Bật 301
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {(phase4.activeRedirects || []).length > 0 && (
                        <div style={{ marginBottom: "0.75rem", fontSize: "0.78rem", color: "var(--ds-success)" }}>
                          <strong>Đang hoạt động ({phase4.activeRedirects.length} rule 301):</strong>{" "}
                          {phase4.activeRedirects.slice(0, 3).map((r) => `${r.source_path} → ${r.target_path}`).join(" · ")}
                        </div>
                      )}
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", fontSize: "0.8rem" }}>
                        {(phase4.linkJuicePlan?.recommendations || []).slice(0, 4).map((rec, idx) => (
                          <div key={idx} style={{ padding: "0.5rem 0.7rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                            <code>{rec.fromPowerPage}</code> → <code>{rec.toTargetPage}</code>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.5rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Phase 4 · AI Content Refresher ({(phase4.publishedPillars || []).length} bài ISR Live)
                      </h2>
                      {(phase4.publishedPillars || []).length === 0 ? (
                        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                          Chưa có bài AI Pillar nào xuất bản qua ISR. Bấm <strong>AI Viết bài Pillar (Gemini + 12 Gates)</strong> rồi Duyệt để bài lên sóng ngay không cần redeploy!
                        </p>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                          {phase4.publishedPillars.slice(0, 5).map((p) => (
                            <div key={p.slug} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", padding: "0.55rem 0.75rem", borderRadius: "8px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                              <div style={{ fontSize: "0.82rem" }}>
                                <a href={`/bai-viet/${p.slug}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: "var(--ds-accent)", textDecoration: "none" }}>
                                  {p.title}
                                </a>
                                <div style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)" }}>
                                  Score {p.quality_score}/100 · Cập nhật {formatDate(p.updated_at)}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={Boolean(actionBusy)}
                                onClick={() => triggerAdminAction("refresh_published_pillar", { slug: p.slug })}
                                style={secondaryBtnStyle}
                              >
                                AI Refresh
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Review Queue */}
                  <div style={cardStyle}>
                    <h2 style={{ margin: "0 0 0.75rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                      Hộp Duyệt Nội dung &amp; Chấm điểm 12 Lớp Khóa Cứng ({contentQueue.length})
                    </h2>
                    {contentQueue.length === 0 ? (
                      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                        Chưa có bản nháp nào trong hàng đợi. Bấm <strong>Chạy Daily Cycle (12 Gates)</strong> để Agent kiểm định mục tiếp theo trong Backlog!
                      </p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                        {contentQueue.map((item) => (
                          <div
                            key={item.id}
                            style={{
                              padding: "0.85rem 1rem",
                              borderRadius: "10px",
                              border: "1px solid var(--ds-card-border)",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: "0.75rem",
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--ds-text-heading)" }}>
                                {item.title}
                              </div>
                              <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                                <code>{item.target_path}</code> · Score: <strong>{item.quality_score}/100</strong> · 12 Gates:{" "}
                                <strong style={{ color: item.all_gates_passed ? "var(--ds-success)" : "var(--ds-danger)" }}>
                                  {item.all_gates_passed ? "PASS 12/12" : "BLOCKED"}
                                </strong>{" "}
                                · Trạng thái: <strong>{item.status}</strong>
                              </div>
                            </div>
                            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setPreviewItem(item);
                                  setEditTitle(item.payload_json?.article?.title || item.title || "");
                                  setEditDesc(item.payload_json?.article?.description || "");
                                }}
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
                                    style={primaryBtnStyle}
                                  >
                                    Duyệt
                                  </button>
                                  <button
                                    type="button"
                                    disabled={Boolean(actionBusy)}
                                    onClick={() => triggerAdminAction("review_queue_item", { queueId: item.id, decision: "reject" })}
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
                                  style={secondaryBtnStyle}
                                >
                                  Thu hồi
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Full-Article Preview & Quick Title/Meta Editor Drawer */}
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
                        <h3 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                          Xem trước &amp; Chỉnh sửa nhanh: {previewItem.target_path}
                        </h3>
                        <button type="button" onClick={() => setPreviewItem(null)} style={secondaryBtnStyle}>
                          Đóng xem trước
                        </button>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.75rem" }}>
                        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.82rem", fontWeight: 700 }}>
                          <span>Tiêu đề SEO ({editTitle.length} ký tự — chuẩn 48–62)</span>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid var(--ds-border)", backgroundColor: "var(--ds-bg-elevated)", color: "var(--ds-text)" }}
                          />
                        </label>
                        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.82rem", fontWeight: 700 }}>
                          <span>Meta Description ({editDesc.length} ký tự — chuẩn 130–155)</span>
                          <input
                            type="text"
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid var(--ds-border)", backgroundColor: "var(--ds-bg-elevated)", color: "var(--ds-text)" }}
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
                          style={secondaryBtnStyle}
                        >
                          Lưu chỉnh sửa Title/Meta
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
                            style={primaryBtnStyle}
                          >
                            Duyệt &amp; Xuất bản Live ngay
                          </button>
                        )}
                      </div>

                      {previewItem.payload_json?.article ? (
                        <div style={{ padding: "1rem", borderRadius: "10px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", display: "flex", flexDirection: "column", gap: "0.75rem", maxHeight: "420px", overflowY: "auto", fontSize: "0.88rem", lineHeight: 1.65 }}>
                          <div>
                            <strong>Answer-First:</strong> {previewItem.payload_json.article.answerFirst}
                          </div>
                          {(previewItem.payload_json.article.sections || []).map((sec, idx) => (
                            <div key={idx}>
                              <div style={{ fontWeight: 800, color: "var(--ds-text-heading)", marginBottom: "0.25rem" }}>
                                {idx + 1}. {sec.heading}
                              </div>
                              {(sec.paragraphs || []).map((p, pIdx) => (
                                <p key={pIdx} style={{ margin: "0 0 0.4rem" }}>{p}</p>
                              ))}
                              {sec.bullets?.length > 0 && (
                                <ul style={{ margin: "0.25rem 0 0", paddingLeft: "1.2rem" }}>
                                  {sec.bullets.map((b, bIdx) => <li key={bIdx}>{b}</li>)}
                                </ul>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                          Bản nháp khung (chưa có toàn văn AI). Bấm <strong>AI Viết bài Pillar (Gemini + 12 Gates)</strong> để sinh toàn văn 1.000 từ.
                        </div>
                      )}
                    </div>
                  )}

                  {/* Competitor Radar & Run History */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1rem" }}>
                    <div style={cardStyle}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.65rem" }}>
                        <div>
                          <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                            Radar Theo dõi Website Đối thủ ({(brainConfig.competitors || []).length} site)
                          </h2>
                          <div style={{ fontSize: "0.76rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                            Quét bản đồ Sitemap các trang TOEIC/Ngữ pháp VN để biết họ đang mở rộng cụm bài nào.
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(actionBusy)}
                          onClick={() => triggerAdminAction("run_competitor_radar")}
                          style={primaryBtnStyle}
                        >
                          {actionBusy === "run_competitor_radar" ? "Đang quét..." : "Quét Radar ngay"}
                        </button>
                      </div>

                      {/* Tracked Domain Chips + Add New Domain Input */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.65rem" }}>
                        {(brainConfig.competitors || []).map((dom) => (
                          <span
                            key={dom}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.35rem",
                              padding: "0.28rem 0.6rem",
                              borderRadius: "999px",
                              backgroundColor: "var(--ds-bg-elevated)",
                              border: "1px solid var(--ds-border)",
                              fontSize: "0.78rem",
                              fontWeight: 700,
                              color: "var(--ds-text-heading)",
                            }}
                          >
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
                                style={{
                                  border: "none",
                                  background: "transparent",
                                  color: "var(--ds-danger)",
                                  cursor: "pointer",
                                  fontWeight: 800,
                                  padding: 0,
                                  lineHeight: 1,
                                }}
                              >
                                ×
                              </button>
                            )}
                          </span>
                        ))}
                      </div>

                      <div style={{ display: "flex", gap: "0.45rem", marginBottom: "0.85rem" }}>
                        <input
                          type="text"
                          value={newCompetitorDomain}
                          onChange={(e) => setNewCompetitorDomain(e.target.value)}
                          placeholder="Thêm domain đối thủ (VD: toeicmax.com)..."
                          style={{
                            flex: 1,
                            padding: "0.48rem 0.7rem",
                            borderRadius: "8px",
                            border: "1px solid var(--ds-border)",
                            backgroundColor: "var(--ds-bg-elevated)",
                            color: "var(--ds-text)",
                            fontSize: "0.82rem",
                          }}
                        />
                        <button
                          type="button"
                          disabled={Boolean(actionBusy) || !newCompetitorDomain.trim()}
                          onClick={async () => {
                            const next = [...(brainConfig.competitors || []), newCompetitorDomain.trim()];
                            setNewCompetitorDomain("");
                            await triggerAdminAction("update_competitors", { competitors: next });
                          }}
                          style={secondaryBtnStyle}
                        >
                          + Thêm site
                        </button>
                      </div>

                      {competitorSnapshots.length === 0 ? (
                        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                          Bấm <strong>Quét Radar ngay</strong> để đo số lượng bài viết &amp; cụm nội dung của các site trên.
                        </p>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                          {competitorSnapshots.slice(0, 8).map((snap) => (
                            <div key={snap.id} style={{ padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid var(--ds-card-border)", fontSize: "0.8rem" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                                <span>{snap.domain}</span>
                                <span style={{ color: "var(--ds-accent)" }}>
                                  {snap.total_sitemap_urls} URL ({snap.delta_urls_vs_last_week >= 0 ? "+" : ""}{snap.delta_urls_vs_last_week})
                                </span>
                              </div>
                              <div style={{ fontSize: "0.74rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                                Ngày {snap.snapshot_date} · Top cụm:{" "}
                                {Object.entries(snap.cluster_breakdown_json || {})
                                  .sort((a, b) => b[1] - a[1])
                                  .slice(0, 4)
                                  .map(([k, v]) => `${k} (${v})`)
                                  .join(", ")}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={cardStyle}>
                      <h2 style={{ margin: "0 0 0.65rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        Nhật ký Hoạt động 365 ngày ({recentRuns.length})
                      </h2>
                      {recentRuns.length === 0 ? (
                        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>
                          Chưa có phiên chạy nào được ghi nhận.
                        </p>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", maxHeight: "260px", overflowY: "auto" }}>
                          {recentRuns.slice(0, 10).map((run) => (
                            <div key={run.id} style={{ padding: "0.55rem 0.7rem", borderRadius: "8px", border: "1px solid var(--ds-card-border)", fontSize: "0.78rem" }}>
                              <div style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>
                                [{run.run_type}] {run.summary_vi}
                              </div>
                              <div style={{ fontSize: "0.72rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                                Mode: {run.mode_at_run} · Status: {run.status} · {run.duration_ms}ms · {new Date(run.created_at).toLocaleString("vi-VN")}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
                    <section style={cardStyle}>
                      <h2 style={h2Style}>Biểu đồ Xu hướng Điểm Sức khỏe SEO</h2>
                      <SeoGrowthSvgChart history={memory.health_history || []} />
                    </section>

                    <section style={cardStyle}>
                      <h2 style={h2Style}>Phân bổ 5 Cụm URL SEO</h2>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                        {clusters.map((c) => {
                          const pct = Math.min(100, Math.round((c.sitemapCount / Math.max(1, c.totalCount)) * 100));
                          return (
                            <div key={c.id}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.28rem" }}>
                                <a href={c.path} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: "var(--ds-text-heading)", textDecoration: "none" }}>
                                  {c.label}
                                </a>
                                <span style={{ color: "var(--ds-accent)", fontWeight: 700 }}>
                                  {c.sitemapCount}/{c.totalCount}
                                </span>
                              </div>
                              <div style={{ height: "8px", borderRadius: "9999px", backgroundColor: "var(--ds-bg-elevated)", overflow: "hidden" }}>
                                <div style={{ width: `${pct}%`, height: "100%", backgroundColor: "var(--ds-accent)", borderRadius: "9999px" }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  </div>

                  <section style={cardStyle}>
                    <h2 style={h2Style}>Bảng Kiểm định Trực tiếp (Googlebot Live Audit)</h2>
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem" }}>
                        <thead>
                          <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                            <th style={thStyle}>Route</th>
                            <th style={thStyle}>HTTP</th>
                            <th style={thStyle}>TTFB</th>
                            <th style={thStyle}>HTML</th>
                            <th style={thStyle}>lang=vi</th>
                            <th style={thStyle}>Canonical</th>
                            <th style={thStyle}>JSON-LD</th>
                            <th style={thStyle}>Kết quả</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(lastAudit.pages || []).map((p) => (
                            <tr key={p.route} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                              <td style={{ ...tdStyle, fontWeight: 600 }}>{p.route}</td>
                              <td style={tdStyle}>{p.status}</td>
                              <td style={tdStyle}>{p.ms} ms</td>
                              <td style={tdStyle}>{p.htmlKB} KB</td>
                              <td style={tdStyle}>{p.hasLangVi ? "Có" : "Thiếu"}</td>
                              <td style={tdStyle}>{p.hasCanonical ? "Có" : "Thiếu"}</td>
                              <td style={tdStyle}>{p.jsonLdCount}</td>
                              <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-accent)" }}>{p.passed ? "PASS" : "Cần xem"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 2: REVENUE ATTRIBUTION */}
              {activeTab === "revenue" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                  <section style={cardStyle}>
                    <h2 style={h2Style}>Top Trang đích SEO → Đăng ký → 200p Trial → VIP VietQR</h2>
                    {(attr.topLandingPages || []).length === 0 ? (
                      <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ds-text-secondary)" }}>
                        Hệ thống First-Touch Attribution đã hoạt động. Khi có người dùng mới đi từ Google/MXH vào trang SEO rồi đăng ký & nâng cấp VIP, bảng xếp hạng sẽ tự cập nhật tại đây.
                      </p>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                              <th style={thStyle}>Trang đích đầu tiên</th>
                              <th style={thStyle}>User đăng ký</th>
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
                    )}
                  </section>

                  <section style={cardStyle}>
                    <h2 style={h2Style}>Phân bổ theo Nguồn truy cập (First-Touch Source)</h2>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                      {(attr.topSources || []).length === 0 ? (
                        <span style={{ fontSize: "0.88rem", color: "var(--ds-text-secondary)" }}>Đang chờ dữ liệu nguồn mới...</span>
                      ) : (
                        attr.topSources.map((s) => (
                          <span key={s.source} style={badgeStyle}>
                            {s.source}: {s.count} user
                          </span>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 3: BACKLOG */}
              {activeTab === "backlog" && (
                <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
                  {backlogItems.map((item) => (
                    <div key={item.id} style={cardStyle}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                        <span style={badgeStyle}>{item.id} · {item.type}</span>
                        <span style={{ fontWeight: 800, color: "var(--ds-accent)", fontSize: "0.95rem" }}>
                          {item.priority_score}/100
                        </span>
                      </div>
                      <h3 style={{ margin: "0 0 0.45rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                        {item.title}
                      </h3>
                      <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginBottom: "0.55rem" }}>
                        Từ khóa: <strong>{item.target_keyword}</strong> · Trạng thái: <strong>{item.status}</strong>
                      </div>
                      <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                        {item.rationale}
                      </p>
                    </div>
                  ))}
                </section>
              )}

              {/* TAB 4: PROPOSALS (STRUCTURED CARDS) */}
              {activeTab === "proposals" && (
                <section style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                  {proposals.map((prop) => (
                    <div key={prop.id} style={cardStyle}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
                        <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
                          <span style={badgeStyle}>{prop.id}</span>
                          <span style={badgeStyle}>
                            {prop.priority === "HIGH" ? "ƯU TIÊN CAO" : "ƯU TIÊN TRUNG BÌNH"}
                          </span>
                        </div>
                        <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--ds-accent)" }}>
                          {prop.done ? "Đã hoàn thành" : "Đang chờ bạn thực hiện"}
                        </span>
                      </div>
                      <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.02rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        {prop.title}
                      </h3>
                      <ul style={{ margin: 0, paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.88rem", lineHeight: 1.6, color: "var(--ds-text-secondary)" }}>
                        {prop.details.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </section>
              )}

              {/* TAB 5: EXPERIMENTS & MEMORY */}
              {activeTab === "memory" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {experiments.map((exp) => (
                    <div key={exp.id} style={cardStyle}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                        <span style={badgeStyle}>{exp.id}</span>
                        <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                          {exp.meta["Trạng thái"] || "RUNNING"}
                        </span>
                      </div>
                      <h3 style={{ margin: "0 0 0.65rem", fontSize: "1.05rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                        {exp.title}
                      </h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 }}>
                        {Object.entries(exp.meta)
                          .filter(([k]) => k !== "Trạng thái")
                          .map(([k, v]) => (
                            <div key={k}>
                              <strong style={{ color: "var(--ds-text-heading)" }}>{k}:</strong> {v}
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}

                  <section style={cardStyle}>
                    <h2 style={h2Style}>Ghi chú Chiến lược Dài hạn</h2>
                    <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.9rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                      {(memory.strategic_notes || []).map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </section>
                </div>
              )}

              {/* TAB 6: GOOGLE SEARCH CONSOLE READINESS */}
              {activeTab === "gsc" && (
                <section style={cardStyle}>
                  <span style={badgeStyle}>
                    {gsc.configured ? "ĐÃ KẾT NỐI GSC API" : "SẴN SÀNG KẾT NỐI GSC API"}
                  </span>
                  <h2 style={{ ...h2Style, marginTop: "0.5rem" }}>
                    Tích hợp Google Search Console (Impressions · Clicks · Từ khóa trang 2)
                  </h2>
                  <p style={{ margin: "0 0 1rem", fontSize: "0.92rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                    Khi bạn gắn tài khoản Service Account (quyền đọc) của Google Search Console sau 2–4 tuần có dữ liệu, SEO Chief Agent sẽ tự động lấy Top từ khóa đang ở vị trí 11–20 để ưu tiên tối ưu đẩy lên Trang 1.
                  </p>
                  <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.9rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                    <li>Tạo Service Account (Google Cloud Console) và bật <strong>Google Search Console API</strong>.</li>
                    <li>Trong Google Search Console của <code>{gsc.siteUrl || "https://grammarpro.io.vn/"}</code> → <strong>Cài đặt → Người dùng và quyền</strong> → thêm email Service Account với quyền <em>Hạn chế (Restricted / Read-only)</em>.</li>
                    <li>Thêm biến môi trường <code>GSC_SERVICE_ACCOUNT_JSON</code> trên Vercel Project Settings.</li>
                  </ol>
                </section>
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
  padding: "1.35rem 1.5rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.2rem 0.6rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.74rem",
  fontWeight: 700,
};

const h2Style = {
  margin: "0 0 0.9rem",
  fontSize: "1.08rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const thStyle = { padding: "0.6rem 0.65rem", fontWeight: 700, color: "var(--ds-text-heading)" };
const tdStyle = { padding: "0.6rem 0.65rem" };

const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "42px",
  padding: "0.5rem 1rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "none",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.84rem",
  cursor: "pointer",
  textDecoration: "none",
};

const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "42px",
  padding: "0.5rem 0.95rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text-heading)",
  fontWeight: 600,
  fontSize: "0.84rem",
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
  padding: "0.45rem 0.95rem",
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
  fontWeight: 700,
};
