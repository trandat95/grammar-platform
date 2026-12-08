import React, { useState, useEffect, useCallback } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { Alert, Badge, Button, Input, Skeleton } from "../design-system";
import KitIcon from "../ui-2026/KitIcon";

const DURATION_PRESETS = [
  { label: "30 ngày (1 tháng)", days: 30 },
  { label: "90 ngày (3 tháng)", days: 90 },
  { label: "365 ngày (1 năm)", days: 365 },
  { label: "Trọn đời (100 năm)", days: 36500 },
];

function formatViDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDurationLabel(days) {
  if (Number(days) >= 36500) return "Trọn đời";
  return `${days} ngày`;
}

/**
 * Admin VIP Keys & Username Activation Panel
 * - Generates single-use anonymous VIP Keys (1 Key = 1 User, atomic FOR UPDATE lock)
 * - Tracks exact user (@username) and timestamp (used_at) for every redeemed key
 * - Allows direct manual VIP activation by @username (Zalo Admin flow)
 */
export default function AdminVipKeysPanel({ authToken = null, isLight = false }) {
  const T = getThemeTokens(isLight);

  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState("all"); // 'all' | 'unused' | 'used'
  const [copiedCode, setCopiedCode] = useState("");

  // Generator form
  const [genCount, setGenCount] = useState(1);
  const [genDays, setGenDays] = useState(30);
  const [genNote, setGenNote] = useState("");
  const [genBusy, setGenBusy] = useState(false);
  const [genError, setGenError] = useState("");
  const [newlyGenerated, setNewlyGenerated] = useState([]);

  // Direct username grant form
  const [targetUsername, setTargetUsername] = useState("");
  const [grantDays, setGrantDays] = useState(30);
  const [grantBusy, setGrantBusy] = useState(false);
  const [grantError, setGrantError] = useState("");
  const [grantSuccess, setGrantSuccess] = useState("");

  const fetchKeys = useCallback(async () => {
    if (!authToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vip-keys", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const json = await res.json();
      if (json?.success && Array.isArray(json.keys)) {
        setKeys(json.keys);
      }
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(text);
      setTimeout(() => setCopiedCode(""), 1800);
    } catch {}
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenError("");
    setNewlyGenerated([]);
    setGenBusy(true);
    try {
      const res = await fetch("/api/admin/vip-keys", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          action: "generate",
          count: Number(genCount),
          duration_days: Number(genDays),
          note: genNote.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setGenError(json?.error || "Không thể sinh mã VIP Key.");
        return;
      }
      setNewlyGenerated(json.keys || []);
      setGenNote("");
      await fetchKeys();
    } catch {
      setGenError("Lỗi kết nối máy chủ.");
    } finally {
      setGenBusy(false);
    }
  };

  const handleGrantUsername = async (e) => {
    e.preventDefault();
    setGrantError("");
    setGrantSuccess("");
    if (!targetUsername.trim()) {
      setGrantError("Vui lòng nhập Username cần bật VIP.");
      return;
    }
    setGrantBusy(true);
    try {
      const res = await fetch("/api/admin/vip-keys", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          action: "grant_username",
          username: targetUsername.trim(),
          duration_days: Number(grantDays),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setGrantError(json?.error || "Không thể kích hoạt VIP cho username này.");
        return;
      }
      setGrantSuccess(json.message || "Đã kích hoạt VIP thành công!");
      setTargetUsername("");
    } catch {
      setGrantError("Lỗi kết nối máy chủ.");
    } finally {
      setGrantBusy(false);
    }
  };

  const handleDeleteUnusedKey = async (id) => {
    try {
      const res = await fetch(`/api/admin/vip-keys?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setKeys((prev) => prev.filter((k) => k.id !== id));
      }
    } catch {}
  };

  const filteredKeys = keys.filter((k) => {
    if (filterMode === "unused") return !k.is_used;
    if (filterMode === "used") return Boolean(k.is_used);
    return true;
  });

  const usedCount = keys.filter((k) => k.is_used).length;
  const unusedCount = keys.length - usedCount;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* TOP ACTION GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1rem" }}>
        {/* CARD 1: GENERATE VIP KEYS */}
        <div
          style={{
            backgroundColor: T.card,
            border: `1px solid ${T.cardBorder}`,
            borderRadius: "14px",
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.8rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <KitIcon name="crown" size={18} />
            <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: T.textHeading }}>
              Sinh Mã VIP Key Ẩn Danh (1 Mã = 1 User)
            </h3>
          </div>
          <p style={{ margin: 0, fontSize: "0.82rem", color: T.textSecondary, lineHeight: 1.5 }}>
            Mỗi mã chỉ dùng được <strong>1 lần duy nhất</strong> cho <strong>1 tài khoản</strong> và tự động ghi nhận chính xác <code>@username</code> + thời điểm kích hoạt.
          </p>

          <form onSubmit={handleGenerate} style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: T.textSecondary, marginBottom: "0.25rem" }}>
                  Thời hạn VIP
                </label>
                <select
                  value={genDays}
                  onChange={(e) => setGenDays(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.65rem",
                    borderRadius: "8px",
                    border: `1px solid ${T.border}`,
                    backgroundColor: T.bgElevated,
                    color: T.text,
                    fontSize: "0.85rem",
                  }}
                >
                  {DURATION_PRESETS.map((p) => (
                    <option key={p.days} value={p.days}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: T.textSecondary, marginBottom: "0.25rem" }}>
                  Số lượng mã (1–50)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={50}
                  value={genCount}
                  onChange={(e) => setGenCount(e.target.value)}
                  isLight={isLight}
                />
              </div>
            </div>

            <Input
              value={genNote}
              onChange={(e) => setGenNote(e.target.value)}
              placeholder="Ghi chú nội bộ (ví dụ: Khách Zalo tháng 12)..."
              isLight={isLight}
            />

            {genError && <Alert tone="danger" isLight={isLight}>{genError}</Alert>}

            <Button type="submit" variant="primary" isLight={isLight} disabled={genBusy}>
              {genBusy ? "Đang tạo mã..." : `Tạo ${genCount} Mã VIP Key`}
            </Button>
          </form>

          {newlyGenerated.length > 0 && (
            <div
              style={{
                backgroundColor: T.bgElevated,
                border: `1px solid ${T.successBorder}`,
                borderRadius: "10px",
                padding: "0.8rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.45rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: "0.8rem", color: T.success }}>
                  ✓ Đã tạo {newlyGenerated.length} mã mới:
                </strong>
                <Button
                  size="sm"
                  variant="secondary"
                  isLight={isLight}
                  onClick={() => handleCopy(newlyGenerated.map((k) => k.code).join("\n"))}
                >
                  {copiedCode === newlyGenerated.map((k) => k.code).join("\n") ? "✓ Đã copy tất cả" : "Copy tất cả"}
                </Button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                {newlyGenerated.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => handleCopy(k.code)}
                    style={{
                      padding: "0.35rem 0.65rem",
                      borderRadius: "6px",
                      border: `1px solid ${T.accentBorder}`,
                      backgroundColor: T.card,
                      color: T.accent,
                      fontFamily: "monospace",
                      fontWeight: 800,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                    }}
                    title="Bấm để sao chép mã"
                  >
                    {k.code} {copiedCode === k.code ? "✓" : ""}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CARD 2: DIRECT USERNAME GRANT */}
        <div
          style={{
            backgroundColor: T.card,
            border: `1px solid ${T.cardBorder}`,
            borderRadius: "14px",
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.8rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <KitIcon name="users" size={18} />
            <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: T.textHeading }}>
              Bật VIP Trực Tiếp Theo Username (Zalo Admin)
            </h3>
          </div>
          <p style={{ margin: 0, fontSize: "0.82rem", color: T.textSecondary, lineHeight: 1.5 }}>
            Khi học viên nhắn <strong>Biệt danh (Username)</strong> qua Zalo, nhập trực tiếp vào đây để cộng ngày VIP ngay lập tức mà không cần gửi mã.
          </p>

          <form onSubmit={handleGrantUsername} style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            <Input
              value={targetUsername}
              onChange={(e) => setTargetUsername(e.target.value)}
              placeholder="Nhập username (ví dụ: hocvien_toeic99)"
              isLight={isLight}
            />
            <div>
              <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: T.textSecondary, marginBottom: "0.25rem" }}>
                Thời hạn cộng thêm
              </label>
              <select
                value={grantDays}
                onChange={(e) => setGrantDays(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "0.55rem 0.65rem",
                  borderRadius: "8px",
                  border: `1px solid ${T.border}`,
                  backgroundColor: T.bgElevated,
                  color: T.text,
                  fontSize: "0.85rem",
                }}
              >
                {DURATION_PRESETS.map((p) => (
                  <option key={p.days} value={p.days}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {grantError && <Alert tone="danger" isLight={isLight}>{grantError}</Alert>}
            {grantSuccess && <Alert tone="success" isLight={isLight}>{grantSuccess}</Alert>}

            <Button type="submit" variant="primary" isLight={isLight} disabled={grantBusy}>
              {grantBusy ? "Đang kích hoạt..." : "Bật VIP cho Username này"}
            </Button>
          </form>
        </div>
      </div>

      {/* CARD 3: VIP KEYS TRACKING TABLE */}
      <div
        style={{
          backgroundColor: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: "14px",
          padding: "1.25rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: T.textHeading }}>
              Danh sách &amp; Tracking Mã VIP Key ({keys.length})
            </h3>
            <div style={{ fontSize: "0.78rem", color: T.textMuted, marginTop: "0.2rem" }}>
              Chưa dùng: <strong>{unusedCount}</strong> · Đã kích hoạt: <strong>{usedCount}</strong>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {[
              { id: "all", label: `Tất cả (${keys.length})` },
              { id: "unused", label: `Chưa dùng (${unusedCount})` },
              { id: "used", label: `Đã dùng (${usedCount})` },
            ].map((f) => (
              <Button
                key={f.id}
                size="sm"
                variant={filterMode === f.id ? "primary" : "secondary"}
                isLight={isLight}
                onClick={() => setFilterMode(f.id)}
              >
                {f.label}
              </Button>
            ))}
            <Button size="sm" variant="ghost" isLight={isLight} onClick={fetchKeys}>
              Làm mới
            </Button>
          </div>
        </div>

        {loading ? (
          <Skeleton height="140px" isLight={isLight} />
        ) : filteredKeys.length === 0 ? (
          <div style={{ fontSize: "0.85rem", color: T.textMuted, padding: "1.25rem 0", textAlign: "center" }}>
            Chưa có mã VIP Key nào trong bộ lọc này.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}`, textAlign: "left", color: T.textMuted }}>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Mã VIP Key</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Thời hạn</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Trạng thái</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>User đã dùng</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Thời gian kích hoạt</th>
                  <th style={{ padding: "0.55rem 0.5rem" }}>Ghi chú</th>
                  <th style={{ padding: "0.55rem 0.5rem", textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredKeys.map((k) => (
                  <tr key={k.id} style={{ borderBottom: `1px solid ${T.borderSubtle}` }}>
                    <td style={{ padding: "0.6rem 0.5rem", fontFamily: "monospace", fontWeight: 800, color: T.accent }}>
                      {k.code}
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", fontWeight: 600, color: T.text }}>
                      {formatDurationLabel(k.duration_days)}
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem" }}>
                      <Badge tone={k.is_used ? "neutral" : "success"} isLight={isLight}>
                        {k.is_used ? "Đã dùng" : "Chưa dùng"}
                      </Badge>
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", fontWeight: 700, color: k.used_by_username ? T.textHeading : T.textMuted }}>
                      {k.used_by_username ? `@${k.used_by_username}` : "—"}
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", color: T.textSecondary }}>
                      {formatViDateTime(k.used_at)}
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", color: T.textSecondary }}>
                      {k.note || "—"}
                    </td>
                    <td style={{ padding: "0.6rem 0.5rem", textAlign: "right", whiteSpace: "nowrap" }}>
                      <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                        <Button size="sm" variant="secondary" isLight={isLight} onClick={() => handleCopy(k.code)}>
                          {copiedCode === k.code ? "✓ Đã copy" : "Copy"}
                        </Button>
                        {!k.is_used && (
                          <Button size="sm" variant="danger" isLight={isLight} onClick={() => handleDeleteUnusedKey(k.id)}>
                            Xóa
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
