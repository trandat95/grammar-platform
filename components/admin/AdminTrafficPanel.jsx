import React, { useState, useEffect, useCallback } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { KitIcon } from "../ui-2026/KitIcon";

function formatDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec || 0)));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return `${m}p ${rem}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}p`;
}

function formatVnTime(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      day: "2-digit",
      month: "2-digit",
    });
  } catch {
    return String(iso);
  }
}

function eventBadgeStyle(eventType) {
  if (eventType === "page_view") {
    return { bg: "var(--ds-info-soft, rgba(14,165,233,0.14))", color: "var(--ds-info, #0284c7)", label: "PAGE VIEW" };
  }
  if (eventType === "auth") {
    return { bg: "var(--ds-success-soft, rgba(16,185,129,0.14))", color: "var(--ds-success, #059669)", label: "AUTH" };
  }
  if (eventType === "session_end") {
    return { bg: "var(--ds-surface-muted, rgba(148,163,184,0.16))", color: "var(--ds-text-muted)", label: "DWELL" };
  }
  return { bg: "var(--ds-warning-soft, rgba(245,158,11,0.16))", color: "var(--ds-warning, #d97706)", label: "ACTION" };
}

export default function AdminTrafficPanel({ authHeaders = {}, isLight = false }) {
  const T = getThemeTokens(isLight);
  const [range, setRange] = useState("7d");
  const [segment, setSegment] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pageListTab, setPageListTab] = useState("top"); // top | landing | exit
  const [bottomTab, setBottomTab] = useState("visitors"); // visitors | stream

  // Visitor Timeline Modal state
  const [selectedVisitorId, setSelectedVisitorId] = useState(null);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineData, setTimelineData] = useState(null);

  const loadTraffic = useCallback(async () => {
    if (!authHeaders?.Authorization) {
      setError("Chưa có phiên đăng nhập Quản trị viên.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ range, segment });
      if (searchQuery) qs.set("search", searchQuery);
      const res = await fetch(`/api/admin/traffic?${qs.toString()}`, { headers: authHeaders });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      setData(json);
    } catch (e) {
      setError(e.message || "Không thể tải dữ liệu lưu lượng truy cập.");
    } finally {
      setLoading(false);
    }
  }, [authHeaders, range, segment, searchQuery]);

  useEffect(() => {
    loadTraffic();
  }, [loadTraffic]);

  const openVisitorTimeline = async (visitorId) => {
    if (!visitorId || !authHeaders?.Authorization) return;
    setSelectedVisitorId(visitorId);
    setTimelineLoading(true);
    setTimelineData(null);
    try {
      const res = await fetch(`/api/admin/traffic?visitorId=${encodeURIComponent(visitorId)}`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setTimelineData(json);
      }
    } finally {
      setTimelineLoading(false);
    }
  };

  const handleExportCsv = async () => {
    if (!authHeaders?.Authorization) return;
    const qs = new URLSearchParams({ range, segment, format: "csv" });
    if (searchQuery) qs.set("search", searchQuery);
    const res = await fetch(`/api/admin/traffic?${qs.toString()}`, { headers: authHeaders });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammarpro-traffic-${range}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const cardStyle = {
    backgroundColor: T.card,
    border: `1px solid ${T.border}`,
    borderRadius: "12px",
    padding: "1.1rem 1.25rem",
    boxShadow: T.shadow,
  };

  const summary = data?.summary || {};
  const dailySeries = data?.dailySeries || [];
  const maxDailyPv = Math.max(1, ...dailySeries.map((d) => d.pageviews || 0));
  const hourly = data?.hourlyDistribution || [];
  const maxHourly = Math.max(1, ...hourly.map((h) => h.events || 0));

  const activePageList =
    pageListTab === "landing"
      ? data?.landingPages || []
      : pageListTab === "exit"
      ? data?.exitPages || []
      : data?.topPages || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Top Toolbar */}
      <div
        style={{
          ...cardStyle,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
            Phân tích Lưu lượng &amp; Dấu vết Người dùng (Traffic Intelligence)
          </h3>
          <div style={{ fontSize: "0.8rem", color: T.textSecondary, marginTop: "0.2rem" }}>
            Theo dõi khách truy cập mới/quay lại, nguồn traffic, thiết bị, giờ cao điểm và lịch sử thao tác từng người.
            {data?.storageBackend && (
              <span
                style={{
                  marginLeft: "0.5rem",
                  padding: "0.12rem 0.45rem",
                  borderRadius: "999px",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  backgroundColor: data.storageBackend === "turso" ? "rgba(16,185,129,0.16)" : "rgba(148,163,184,0.16)",
                  color: data.storageBackend === "turso" ? "var(--ds-success)" : T.textSecondary,
                }}
              >
                DB: {data.storageBackend === "turso" ? "Turso 5GB (Offloaded)" : "Supabase"}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          {["1d", "7d", "30d", "90d"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              style={{
                padding: "0.42rem 0.75rem",
                borderRadius: "8px",
                border: `1px solid ${range === r ? "var(--ds-accent)" : T.border}`,
                backgroundColor: range === r ? "var(--ds-accent)" : "transparent",
                color: range === r ? "var(--ds-text-on-accent, #ffffff)" : T.textPrimary,
                fontWeight: 700,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              {r === "1d" ? "Hôm nay" : r === "7d" ? "7 ngày" : r === "30d" ? "30 ngày" : "90 ngày"}
            </button>
          ))}

          <select
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            style={{
              padding: "0.42rem 0.7rem",
              borderRadius: "8px",
              border: `1px solid ${T.border}`,
              backgroundColor: T.bg,
              color: T.textPrimary,
              fontSize: "0.8rem",
              fontWeight: 600,
            }}
          >
            <option value="all">Tất cả đối tượng</option>
            <option value="registered">Đã đăng nhập</option>
            <option value="anonymous">Khách vãng lai</option>
            <option value="returning">Khách quay lại</option>
          </select>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchQuery(searchInput.trim());
            }}
            style={{ display: "flex", gap: "0.35rem" }}
          >
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm email, visitor, path..."
              style={{
                padding: "0.42rem 0.75rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bg,
                color: T.textPrimary,
                fontSize: "0.8rem",
                minWidth: "175px",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "0.42rem 0.75rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.card,
                color: T.textPrimary,
                fontWeight: 700,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              Lọc
            </button>
          </form>

          <button
            type="button"
            onClick={loadTraffic}
            disabled={loading}
            style={{
              padding: "0.42rem 0.75rem",
              borderRadius: "8px",
              border: `1px solid ${T.border}`,
              backgroundColor: "transparent",
              color: T.textPrimary,
              fontWeight: 600,
              fontSize: "0.8rem",
              cursor: "pointer",
            }}
          >
            {loading ? "Đang tải..." : "Làm mới"}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            style={{
              padding: "0.42rem 0.8rem",
              borderRadius: "8px",
              border: `1px solid var(--ds-accent)`,
              backgroundColor: "transparent",
              color: "var(--ds-accent)",
              fontWeight: 700,
              fontSize: "0.8rem",
              cursor: "pointer",
            }}
          >
            Xuất CSV
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            ...cardStyle,
            borderColor: "var(--ds-danger)",
            color: "var(--ds-danger)",
            fontWeight: 600,
            fontSize: "0.88rem",
          }}
        >
          {error}
        </div>
      )}

      {/* 8 KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "0.85rem",
        }}
      >
        {[
          {
            label: "Đang Online (5 phút)",
            value: summary.liveOnline5m ?? 0,
            sub: "Khách đang hoạt động trực tiếp",
            accent: "var(--ds-success)",
          },
          {
            label: "Khách truy cập duy nhất",
            value: summary.uniqueVisitors ?? 0,
            sub: `Mới: ${summary.newVisitors ?? 0} • Quay lại: ${summary.returningVisitors ?? 0}`,
            accent: "var(--ds-accent)",
          },
          {
            label: "Tỷ lệ quay lại",
            value: `${summary.returningRatePercent ?? 0}%`,
            sub: `${summary.returningVisitors ?? 0} khách quay lại ≥ 2 phiên`,
            accent: "var(--ds-info)",
          },
          {
            label: "Tổng lượt xem trang",
            value: summary.totalPageviews ?? 0,
            sub: `TB ${summary.avgPagesPerSession ?? 0} trang / phiên`,
            accent: "var(--ds-text-heading)",
          },
          {
            label: "Tổng phiên truy cập",
            value: summary.totalSessions ?? 0,
            sub: `TB ${formatDuration(summary.avgSessionDurationSec)} / phiên`,
            accent: "var(--ds-text-heading)",
          },
          {
            label: "Tỷ lệ thoát (Bounce)",
            value: `${summary.bounceRatePercent ?? 0}%`,
            sub: "Phiên chỉ xem 1 trang & 0 thao tác",
            accent: "var(--ds-warning)",
          },
          {
            label: "Thành viên / Khách",
            value: `${summary.registeredVisitors ?? 0} / ${summary.anonymousVisitors ?? 0}`,
            sub: "Đã đăng nhập vs Khách ẩn danh",
            accent: "var(--ds-accent)",
          },
          {
            label: "Tổng dấu vết thao tác",
            value: summary.totalActions ?? 0,
            sub: "Click nút, mở bài học, chuyển tab...",
            accent: "var(--ds-info)",
          },
        ].map((kpi) => (
          <div key={kpi.label} style={cardStyle}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: T.textSecondary, textTransform: "uppercase" }}>
              {kpi.label}
            </div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: kpi.accent, marginTop: "0.25rem" }}>
              {kpi.value}
            </div>
            <div style={{ fontSize: "0.75rem", color: T.textSecondary, marginTop: "0.25rem" }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Daily Trend Chart + 24h Peak Heatmap */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
        {/* Daily Chart */}
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ds-text-heading)", marginBottom: "0.75rem" }}>
            Biểu đồ Lưu lượng theo ngày (Pageviews &amp; Khách quay lại)
          </div>
          {dailySeries.length === 0 ? (
            <div style={{ fontSize: "0.82rem", color: T.textSecondary }}>Chưa có dữ liệu trong khoảng thời gian này.</div>
          ) : (
            <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "150px", paddingTop: "1rem" }}>
              {dailySeries.slice(-30).map((d) => {
                const pvHeight = Math.max(4, Math.round((d.pageviews / maxDailyPv) * 115));
                const retRatio = d.uniqueVisitors > 0 ? Math.round((d.returningVisitors / d.uniqueVisitors) * 100) : 0;
                return (
                  <div
                    key={d.date}
                    title={`${d.date}\nPageviews: ${d.pageviews}\nKhách duy nhất: ${d.uniqueVisitors} (Mới: ${d.newVisitors}, Quay lại: ${d.returningVisitors} - ${retRatio}%)\nPhiên: ${d.sessions}`}
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      gap: "4px",
                      minWidth: "8px",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        maxWidth: "24px",
                        height: `${pvHeight}px`,
                        borderRadius: "4px 4px 0 0",
                        backgroundColor: "var(--ds-accent)",
                        opacity: d.pageviews > 0 ? 0.88 : 0.18,
                      }}
                    />
                    <span style={{ fontSize: "0.62rem", color: T.textSecondary, whiteSpace: "nowrap" }}>
                      {d.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 24h Peak Hours Heatmap */}
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ds-text-heading)", marginBottom: "0.75rem" }}>
            Khung giờ vàng truy cập (24 giờ · UTC+7)
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: "5px" }}>
            {hourly.map((h) => {
              const intensity = h.events > 0 ? Math.max(0.18, h.events / maxHourly) : 0.06;
              return (
                <div
                  key={h.hour}
                  title={`${String(h.hour).padStart(2, "0")}:00 – ${h.events} sự kiện · ${h.visitors} khách`}
                  style={{
                    borderRadius: "6px",
                    padding: "0.45rem 0.2rem",
                    textAlign: "center",
                    border: `1px solid ${T.border}`,
                    backgroundColor: `rgba(6, 182, 212, ${intensity.toFixed(2)})`,
                  }}
                >
                  <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                    {String(h.hour).padStart(2, "0")}h
                  </div>
                  <div style={{ fontSize: "0.64rem", color: T.textSecondary }}>{h.events}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4 Breakdown Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
        {/* Top Pages / Landing / Exit */}
        <div style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.65rem" }}>
            <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--ds-text-heading)" }}>Trang phổ biến</span>
            <div style={{ display: "flex", gap: "0.25rem" }}>
              {[
                { id: "top", label: "Xem nhiều" },
                { id: "landing", label: "Trang vào" },
                { id: "exit", label: "Trang thoát" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPageListTab(t.id)}
                  style={{
                    padding: "0.2rem 0.45rem",
                    borderRadius: "6px",
                    border: `1px solid ${pageListTab === t.id ? "var(--ds-accent)" : T.border}`,
                    backgroundColor: pageListTab === t.id ? "var(--ds-accent)" : "transparent",
                    color: pageListTab === t.id ? "#ffffff" : T.textSecondary,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          {activePageList.length === 0 ? (
            <div style={{ fontSize: "0.8rem", color: T.textSecondary }}>Chưa có dữ liệu trang.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {activePageList.map((item) => (
                <div key={item.name} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                  <code style={{ color: T.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "78%" }}>
                    {item.name}
                  </code>
                  <strong style={{ color: "var(--ds-accent)" }}>{item.count}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Traffic Sources & UTM */}
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--ds-text-heading)", marginBottom: "0.65rem" }}>
            Nguồn truy cập (Referrer &amp; UTM)
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {(data?.topReferrers || []).map((item) => (
              <div key={item.name} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                <span style={{ color: T.textPrimary }}>{item.name}</span>
                <strong style={{ color: "var(--ds-info)" }}>{item.count}</strong>
              </div>
            ))}
          </div>
          {(data?.utmCampaigns || []).length > 0 && (
            <>
              <div style={{ fontWeight: 700, fontSize: "0.76rem", color: T.textSecondary, marginTop: "0.85rem", marginBottom: "0.35rem" }}>
                CHIẾN DỊCH UTM
              </div>
              {(data.utmCampaigns || []).map((u) => (
                <div key={u.name} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem" }}>
                  <span style={{ color: T.textPrimary }}>{u.name}</span>
                  <strong>{u.count}</strong>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Device / Browser / OS / Geo */}
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--ds-text-heading)", marginBottom: "0.65rem" }}>
            Thiết bị, Trình duyệt &amp; Khu vực
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.75rem" }}>
            {(data?.devices || []).map((d) => (
              <span
                key={d.name}
                style={{
                  padding: "0.25rem 0.55rem",
                  borderRadius: "999px",
                  border: `1px solid ${T.border}`,
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: T.textPrimary,
                }}
              >
                {d.name}: {d.count}
              </span>
            ))}
          </div>
          <div style={{ fontSize: "0.76rem", color: T.textSecondary, fontWeight: 700, marginBottom: "0.3rem" }}>
            TRÌNH DUYỆT / HỆ ĐIỀU HÀNH
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginBottom: "0.75rem", fontSize: "0.76rem", color: T.textPrimary }}>
            {(data?.browsers || []).slice(0, 4).map((b) => (
              <span key={b.name}>{b.name} ({b.count})</span>
            ))}
            <span>•</span>
            {(data?.operatingSystems || []).slice(0, 4).map((o) => (
              <span key={o.name}>{o.name} ({o.count})</span>
            ))}
          </div>
          <div style={{ fontSize: "0.76rem", color: T.textSecondary, fontWeight: 700, marginBottom: "0.3rem" }}>
            ĐỊA ĐIỂM HÀNG ĐẦU
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            {(data?.locations || []).slice(0, 5).map((loc) => (
              <div key={loc.name} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem" }}>
                <span style={{ color: T.textPrimary }}>{loc.name}</span>
                <strong>{loc.count}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Top User Actions */}
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--ds-text-heading)", marginBottom: "0.65rem" }}>
            Thao tác phổ biến nhất
          </div>
          {(data?.topActions || []).length === 0 ? (
            <div style={{ fontSize: "0.8rem", color: T.textSecondary }}>Chưa có thao tác nào được ghi nhận.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {(data?.topActions || []).slice(0, 10).map((act) => (
                <div key={act.name} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", gap: "0.5rem" }}>
                  <span style={{ color: T.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {act.name}
                  </span>
                  <strong style={{ color: "var(--ds-warning)" }}>{act.count}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Interactive Directory / Live Stream */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.9rem" }}>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {[
              { id: "visitors", label: `Danh sách Khách & Thành viên (${(data?.visitors || []).length})` },
              { id: "stream", label: `Dòng dấu vết trực tiếp (${(data?.recentEvents || []).length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setBottomTab(t.id)}
                style={{
                  padding: "0.45rem 0.85rem",
                  borderRadius: "8px",
                  border: `1px solid ${bottomTab === t.id ? "var(--ds-accent)" : T.border}`,
                  backgroundColor: bottomTab === t.id ? "var(--ds-accent)" : "transparent",
                  color: bottomTab === t.id ? "#ffffff" : T.textPrimary,
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  cursor: "pointer",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: "0.76rem", color: T.textSecondary }}>
            Bấm &ldquo;Xem dấu vết&rdquo; ở bất kỳ dòng nào để xem toàn bộ hành trình chi tiết.
          </span>
        </div>

        {bottomTab === "visitors" ? (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}`, textAlign: "left", color: T.textSecondary }}>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Người dùng / Khách</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Trạng thái</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Phiên / PV / Thao tác</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Thời lượng</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Thiết bị &amp; Khu vực</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Trang gần nhất</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Truy cập gần nhất</th>
                  <th style={{ padding: "0.55rem 0.5rem", textAlign: "right" }}>Hành trình</th>
                </tr>
              </thead>
              <tbody>
                {(data?.visitors || []).map((v) => (
                  <tr key={v.visitor_id} style={{ borderBottom: `1px solid ${T.border}` }}>
                    <td style={{ padding: "0.6rem 0.5rem" }}>
                      <div style={{ fontWeight: 700, color: "var(--ds-text-heading)", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        {v.is_online && (
                          <span
                            title="Đang online"
                            style={{
                              width: "8px",
                              height: "8px",
                              borderRadius: "50%",
                              backgroundColor: "var(--ds-success)",
                              display: "inline-block",
                            }}
                          />
                        )}
                        <span>{v.user_email || `Khách #${v.visitor_id.slice(-6)}`}</span>
                      </div>
                      <div style={{ fontSize: "0.72rem", color: T.textSecondary }}>
                        {v.user_name ? `${v.user_name} • ${v.user_role}` : `Ẩn danh • ${v.visitor_id}`}
                      </div>
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem" }}>
                      <span
                        style={{
                          padding: "0.18rem 0.5rem",
                          borderRadius: "999px",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          backgroundColor: v.is_returning ? "rgba(6,182,212,0.16)" : "rgba(16,185,129,0.14)",
                          color: v.is_returning ? "var(--ds-accent)" : "var(--ds-success)",
                        }}
                      >
                        {v.is_returning ? `Quay lại (${v.visit_count}x)` : "Khách mới"}
                      </span>
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", color: T.textPrimary }}>
                      <strong>{v.visit_count}</strong> phiên • {v.total_pageviews} PV • {v.total_events} ev
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", color: T.textPrimary }}>
                      {formatDuration(Math.round(Number(v.total_duration_ms || 0) / 1000))}
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", color: T.textSecondary }}>
                      <div>{v.device_type} • {v.browser}/{v.os}</div>
                      <div style={{ fontSize: "0.72rem" }}>{[v.city, v.country].filter(Boolean).join(", ") || "-"}</div>
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem" }}>
                      <code style={{ fontSize: "0.75rem", color: T.textPrimary }}>{v.last_path || "/"}</code>
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", color: T.textSecondary, whiteSpace: "nowrap" }}>
                      {formatVnTime(v.last_seen_at)}
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", textAlign: "right" }}>
                      <button
                        type="button"
                        onClick={() => openVisitorTimeline(v.visitor_id)}
                        style={{
                          padding: "0.3rem 0.65rem",
                          borderRadius: "7px",
                          border: `1px solid var(--ds-accent)`,
                          backgroundColor: "transparent",
                          color: "var(--ds-accent)",
                          fontWeight: 700,
                          fontSize: "0.74rem",
                          cursor: "pointer",
                        }}
                      >
                        Xem dấu vết
                      </button>
                    </td>
                  </tr>
                ))}
                {(data?.visitors || []).length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ padding: "1.5rem", textAlign: "center", color: T.textSecondary }}>
                      Chưa có khách truy cập nào trong bộ lọc hiện tại.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", maxHeight: "480px", overflowY: "auto" }}>
            {(data?.recentEvents || []).map((ev) => {
              const badge = eventBadgeStyle(ev.event_type);
              return (
                <div
                  key={ev.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    padding: "0.55rem 0.75rem",
                    borderRadius: "8px",
                    border: `1px solid ${T.border}`,
                    fontSize: "0.78rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <span
                      style={{
                        padding: "0.15rem 0.45rem",
                        borderRadius: "6px",
                        backgroundColor: badge.bg,
                        color: badge.color,
                        fontWeight: 800,
                        fontSize: "0.68rem",
                      }}
                    >
                      {badge.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => openVisitorTimeline(ev.visitor_id)}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        color: "var(--ds-accent)",
                        fontWeight: 700,
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                    >
                      {ev.user_email || `Khách #${ev.visitor_id.slice(-6)}`}
                    </button>
                    <strong style={{ color: "var(--ds-text-heading)" }}>{ev.event_name}</strong>
                    <code style={{ color: T.textSecondary }}>{ev.path}</code>
                    {ev.metadata?.label && (
                      <span style={{ color: T.textSecondary }}>• &ldquo;{ev.metadata.label}&rdquo;</span>
                    )}
                    {ev.duration_ms > 0 && (
                      <span style={{ color: "var(--ds-info)" }}>• {formatDuration(ev.duration_ms / 1000)}</span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: T.textSecondary }}>
                    {ev.device_type} • {[ev.city, ev.country].filter(Boolean).join(", ")} • {formatVnTime(ev.created_at)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Individual Visitor / User Activity Timeline Modal */}
      {selectedVisitorId && (
        <div
          onClick={() => setSelectedVisitorId(null)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.55)",
            zIndex: "var(--ds-z-modal, 1200)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              ...cardStyle,
              width: "100%",
              maxWidth: "780px",
              maxHeight: "86vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.9rem" }}>
              <div>
                <h4 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                  Hành trình &amp; Dấu vết chi tiết
                </h4>
                <div style={{ fontSize: "0.78rem", color: T.textSecondary }}>
                  {timelineData?.userProfile?.email || selectedVisitorId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisitorId(null)}
                style={{
                  padding: "0.35rem 0.75rem",
                  borderRadius: "8px",
                  border: `1px solid ${T.border}`,
                  backgroundColor: "transparent",
                  color: T.textPrimary,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Đóng
              </button>
            </div>

            {timelineLoading ? (
              <div style={{ padding: "2rem", textAlign: "center", color: T.textSecondary }}>Đang tải dấu vết chi tiết...</div>
            ) : (
              <>
                {timelineData?.visitor && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                      gap: "0.6rem",
                      padding: "0.8rem",
                      borderRadius: "10px",
                      border: `1px solid ${T.border}`,
                      marginBottom: "1rem",
                      fontSize: "0.78rem",
                    }}
                  >
                    <div>
                      <div style={{ color: T.textSecondary }}>Tài khoản</div>
                      <strong>{timelineData.userProfile?.email || "Khách ẩn danh"}</strong>
                    </div>
                    <div>
                      <div style={{ color: T.textSecondary }}>Số lần quay lại</div>
                      <strong>{timelineData.visitor.visit_count} phiên ({timelineData.visitor.is_returning ? "Quay lại" : "Mới"})</strong>
                    </div>
                    <div>
                      <div style={{ color: T.textSecondary }}>Thiết bị / OS</div>
                      <strong>{timelineData.visitor.device_type} • {timelineData.visitor.browser}/{timelineData.visitor.os}</strong>
                    </div>
                    <div>
                      <div style={{ color: T.textSecondary }}>Nguồn đầu tiên</div>
                      <strong>{timelineData.visitor.first_referrer || "Direct"}</strong>
                    </div>
                    <div>
                      <div style={{ color: T.textSecondary }}>Địa điểm</div>
                      <strong>{[timelineData.visitor.city, timelineData.visitor.country].filter(Boolean).join(", ") || "-"}</strong>
                    </div>
                    <div>
                      <div style={{ color: T.textSecondary }}>Lần đầu / Gần nhất</div>
                      <strong>{formatVnTime(timelineData.visitor.first_seen_at)}</strong>
                    </div>
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                  {(timelineData?.timeline || []).map((ev) => {
                    const badge = eventBadgeStyle(ev.event_type);
                    return (
                      <div
                        key={ev.id}
                        style={{
                          padding: "0.55rem 0.75rem",
                          borderRadius: "8px",
                          border: `1px solid ${T.border}`,
                          fontSize: "0.78rem",
                          display: "flex",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "0.4rem",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                          <span
                            style={{
                              padding: "0.15rem 0.45rem",
                              borderRadius: "6px",
                              backgroundColor: badge.bg,
                              color: badge.color,
                              fontWeight: 800,
                              fontSize: "0.68rem",
                            }}
                          >
                            {badge.label}
                          </span>
                          <strong style={{ color: "var(--ds-text-heading)" }}>{ev.event_name}</strong>
                          <code style={{ color: T.textSecondary }}>{ev.path}</code>
                          {ev.metadata && Object.keys(ev.metadata).length > 0 && (
                            <span style={{ color: T.textSecondary }}>
                              {JSON.stringify(ev.metadata)}
                            </span>
                          )}
                          {ev.duration_ms > 0 && (
                            <span style={{ color: "var(--ds-info)", fontWeight: 700 }}>
                              ({formatDuration(ev.duration_ms / 1000)})
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: "0.72rem", color: T.textSecondary }}>
                          {formatVnTime(ev.created_at)}
                        </span>
                      </div>
                    );
                  })}
                  {(timelineData?.timeline || []).length === 0 && (
                    <div style={{ textAlign: "center", padding: "1.5rem", color: T.textSecondary }}>
                      Chưa có sự kiện nào trong nhật ký của khách này.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
