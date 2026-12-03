import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import GrammarProLogo from "../../components/ui-2026/GrammarProLogo";

/**
 * GrammarPro SEO Chief Agent — Visual Monitoring Dashboard (/admin/seo-agent)
 * - Protected by Zero-Trust Admin RBAC (/api/admin/seo-agent)
 * - noindex, nofollow (internal operations console)
 * - 100% Design System CSS tokens (zero hardcoded HEX)
 */
export default function AdminSeoAgentDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("overview"); // overview | backlog | proposals | memory

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const { supabase } = await import("../../lib/supabase/client");
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setError("Vui lòng đăng nhập bằng tài khoản ADMIN trên GrammarPro để mở bảng điều khiển SEO Agent.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/admin/seo-agent", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || "Bạn không có quyền ADMIN để truy cập bảng điều khiển này.");
      } else {
        setData(json);
      }
    } catch {
      setError("Không thể tải dữ liệu từ máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const memory = data?.memory || {};
  const lastAudit = memory.last_audit || {};
  const clusters = memory.site_inventory?.clusters || [];
  const backlogItems = [...(data?.backlog?.items || [])].sort(
    (a, b) => Number(b.priority_score || 0) - Number(a.priority_score || 0)
  );
  const attr = data?.liveAttribution || {};

  return (
    <>
      <Head>
        <title>SEO Chief Agent Console | GrammarPro Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div style={{ minHeight: "100vh", backgroundColor: "var(--ds-bg)", color: "var(--ds-text)", padding: "1.5rem 1.25rem 3rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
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
                    SEO Chief Agent Console
                  </h1>
                  <span style={badgeStyle}>LEVEL A · DUYỆT TRƯỚC KHI PUSH</span>
                </div>
                <p style={{ margin: "0.2rem 0 0", fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                  Theo dõi sức khỏe SEO live, trí nhớ dài hạn, kho nội dung & chuyển đổi VIP của grammarpro.io.vn
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <button type="button" onClick={loadDashboard} className="ds-focusable" style={secondaryBtnStyle}>
                Làm mới dữ liệu
              </button>
              <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="ds-focusable" style={secondaryBtnStyle}>
                Xem Sitemap XML
              </a>
              <Link href="/" className="ds-focusable" style={primaryBtnStyle}>
                Về App chính
              </Link>
            </div>
          </header>

          {loading ? (
            <div style={cardStyle}>Đang tải dữ liệu trí nhớ SEO Agent & thống kê live...</div>
          ) : error ? (
            <div style={cardStyle}>
              <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.1rem", color: "var(--ds-text-heading)" }}>Yêu cầu quyền Quản trị viên</h2>
              <p style={{ margin: "0 0 1rem", color: "var(--ds-text-secondary)" }}>{error}</p>
              <Link href="/" className="ds-focusable" style={primaryBtnStyle}>
                Đăng nhập tại Trang chủ
              </Link>
            </div>
          ) : (
            <>
              {/* KPI Strip */}
              <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
                {[
                  {
                    label: "Điểm Sức khỏe SEO Live",
                    value: `${lastAudit.health_score ?? 100}/100`,
                    sub: `Cập nhật: ${memory.last_updated || "Hôm nay"}`,
                  },
                  {
                    label: "URL trong Sitemap (Đợt 1)",
                    value: `${memory.site_inventory?.sitemap_urls_wave1 || 301} URL`,
                    sub: `Tổng URL sẵn sàng: ${memory.site_inventory?.total_reachable_seo_urls || 1091}`,
                  },
                  {
                    label: "IP & Brand Hygiene Gate",
                    value: `${(lastAudit.hygiene_checks_passed || 3433).toLocaleString("vi-VN")} PASS`,
                    sub: `${lastAudit.hygiene_violations ?? 0} vi phạm bản quyền/HEX`,
                  },
                  {
                    label: "Phễu 200p Trial & Attribution",
                    value: `${attr.totalTrackedUsers || 0} user`,
                    sub: `${attr.activeTrialUsers || 0} đang dùng trial (TB ${attr.avgTrialMinutesUsed || 0}p)`,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} style={cardStyle}>
                    <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--ds-text-secondary)" }}>{kpi.label}</div>
                    <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--ds-accent)", margin: "0.35rem 0" }}>{kpi.value}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>{kpi.sub}</div>
                  </div>
                ))}
              </section>

              {/* Tabs */}
              <nav style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {[
                  ["overview", "Tổng quan & Sức khỏe Live"],
                  ["backlog", `Kho Ý tưởng Nội dung (${backlogItems.length})`],
                  ["proposals", "Đề xuất chờ Bạn duyệt"],
                  ["memory", "Nhật ký Thử nghiệm & Trí nhớ"],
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

              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
                    {/* URL Clusters */}
                    <section style={cardStyle}>
                      <h2 style={h2Style}>Phân bổ Cụm URL SEO</h2>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                        {clusters.map((c) => {
                          const pct = Math.min(100, Math.round((c.sitemapCount / Math.max(1, c.totalCount)) * 100));
                          return (
                            <div key={c.id}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem", marginBottom: "0.3rem" }}>
                                <a href={c.path} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: "var(--ds-text-heading)", textDecoration: "none" }}>
                                  {c.label}
                                </a>
                                <span style={{ color: "var(--ds-accent)", fontWeight: 700 }}>
                                  {c.sitemapCount}/{c.totalCount} URL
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

                    {/* Health History & First-Touch Sources */}
                    <section style={cardStyle}>
                      <h2 style={h2Style}>Lịch sử Điểm SEO & Nguồn Traffic</h2>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1rem" }}>
                        {(memory.health_history || []).map((h, i) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", fontSize: "0.84rem", padding: "0.55rem 0.75rem", borderRadius: "var(--ds-radius-md, 8px)", backgroundColor: "var(--ds-bg-elevated)" }}>
                            <div>
                              <strong>{h.date}</strong> · <span style={{ color: "var(--ds-text-secondary)" }}>{h.note}</span>
                            </div>
                            <span style={{ fontWeight: 800, color: "var(--ds-accent)", whiteSpace: "nowrap" }}>{h.health_score}/100</span>
                          </div>
                        ))}
                      </div>

                      <h3 style={{ margin: "0.75rem 0 0.5rem", fontSize: "0.95rem", color: "var(--ds-text-heading)" }}>
                        Nguồn User đăng ký (First-Touch Attribution)
                      </h3>
                      {(attr.topSources || []).length === 0 ? (
                        <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ds-text-secondary)" }}>
                          Chưa có bản ghi attribution mới kể từ khi bật M5.6. Dữ liệu sẽ tự đổ về khi có học viên mới.
                        </p>
                      ) : (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                          {attr.topSources.map((s) => (
                            <span key={s.source} style={badgeStyle}>
                              {s.source}: {s.count}
                            </span>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* Live Audit Table */}
                  <section style={cardStyle}>
                    <h2 style={h2Style}>Bảng Kiểm định Trực tiếp (Googlebot Live Audit)</h2>
                    {(lastAudit.pages || []).length === 0 ? (
                      <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--ds-text-secondary)" }}>
                        Chạy lệnh <code>node seo-agent/scripts/audit-live-seo.mjs</code> để cập nhật bảng đo trực tiếp từng route.
                      </p>
                    ) : (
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
                            {lastAudit.pages.map((p) => (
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
                    )}
                  </section>
                </div>
              )}

              {/* TAB 2: BACKLOG */}
              {activeTab === "backlog" && (
                <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
                  {backlogItems.map((item) => (
                    <div key={item.id} style={cardStyle}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                        <span style={badgeStyle}>{item.id} · {item.type}</span>
                        <span style={{ fontWeight: 800, color: "var(--ds-accent)", fontSize: "0.95rem" }}>
                          Điểm: {item.priority_score}/100
                        </span>
                      </div>
                      <h3 style={{ margin: "0 0 0.45rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                        {item.title}
                      </h3>
                      <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginBottom: "0.5rem" }}>
                        Từ khóa: <strong>{item.target_keyword}</strong> · Trạng thái: <strong>{item.status}</strong>
                      </div>
                      <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                        {item.rationale}
                      </p>
                    </div>
                  ))}
                </section>
              )}

              {/* TAB 3: PROPOSALS */}
              {activeTab === "proposals" && (
                <section style={cardStyle}>
                  <h2 style={h2Style}>Hộp thư Đề xuất cho Chủ sở hữu (ACTION_PROPOSALS.md)</h2>
                  <pre style={preStyle}>{data?.proposalsMd || "Chưa có đề xuất nào."}</pre>
                </section>
              )}

              {/* TAB 4: MEMORY & EXPERIMENTS */}
              {activeTab === "memory" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                  <section style={cardStyle}>
                    <h2 style={h2Style}>Nhật ký Thử nghiệm Khoa học (EXPERIMENT_LOG.md)</h2>
                    <pre style={preStyle}>{data?.experimentsMd || "Chưa có thử nghiệm nào."}</pre>
                  </section>

                  <section style={cardStyle}>
                    <h2 style={h2Style}>Ghi chú Chiến lược Dài hạn (SEO_MEMORY.json)</h2>
                    <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.9rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                      {(memory.strategic_notes || []).map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                    <div style={{ marginTop: "0.85rem", fontSize: "0.84rem", color: "var(--ds-accent)", fontWeight: 700 }}>
                      Lịch đánh giá định kỳ tiếp theo: {memory.next_scheduled_review || "Hàng tuần"}
                    </div>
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
  margin: "0 0 1rem",
  fontSize: "1.1rem",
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
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.85rem",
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
  fontSize: "0.85rem",
  cursor: "pointer",
  textDecoration: "none",
};

const tabStyle = {
  minHeight: "42px",
  padding: "0.45rem 0.95rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-card)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.86rem",
  cursor: "pointer",
};

const tabActiveStyle = {
  ...tabStyle,
  border: "1px solid var(--ds-accent)",
  backgroundColor: "var(--ds-accent-bg)",
  color: "var(--ds-accent)",
  fontWeight: 700,
};

const preStyle = {
  margin: 0,
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
  fontFamily: "inherit",
  fontSize: "0.9rem",
  lineHeight: 1.7,
  color: "var(--ds-text-secondary)",
};
