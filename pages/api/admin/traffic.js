import { getAdminClient } from "../../../lib/supabase/server";
import { verifyAdminWithGuard } from "../../../lib/admin/admin-guard";
import { attachCorrelationId, sendSafeServerError } from "../../../lib/api/security-guard";
import {
  isTursoConfigured,
  getTursoClient,
  ensureTursoTelemetrySchema,
  normalizeTursoVisitorRow,
  normalizeTursoEventRow,
} from "../../../lib/db/turso-client";

const RANGE_DAYS = {
  "1d": 1,
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

function toVnDateKey(isoStr) {
  const ms = new Date(isoStr).getTime() + 7 * 60 * 60 * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

function toVnHour(isoStr) {
  const ms = new Date(isoStr).getTime() + 7 * 60 * 60 * 1000;
  return new Date(ms).getUTCHours();
}

function extractDomain(referrer) {
  if (!referrer) return "Direct / Trực tiếp";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./i, "");
    return host || "Direct / Trực tiếp";
  } catch {
    return String(referrer).slice(0, 60) || "Direct / Trực tiếp";
  }
}

function toSortedList(map, limit = 12) {
  return Array.from(map.entries())
    .map(([key, val]) => ({ name: key, ...(typeof val === "number" ? { count: val } : val) }))
    .sort((a, b) => (b.count || 0) - (a.count || 0))
    .slice(0, limit);
}

function escapeCsv(val) {
  const str = String(val ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
  if (req.method !== "GET") {
    return res.status(405).json({ success: false, error: `Method ${req.method} not allowed` });
  }

  const adminContext = await verifyAdminWithGuard(req, res, { rateLimitKeyPrefix: "admin_traffic" });
  if (!adminContext) return;

  const serverClient = getAdminClient(req);
  const rangeKey = RANGE_DAYS[req.query?.range] ? req.query.range : "7d";
  const days = RANGE_DAYS[rangeKey];
  const segment = String(req.query?.segment || "all").toLowerCase();
  const search = String(req.query?.search || "").trim().toLowerCase();
  const detailVisitorId = String(req.query?.visitorId || "").trim();
  const format = String(req.query?.format || "json").toLowerCase();

  try {
    const useTurso = isTursoConfigured();
    if (useTurso) {
      await ensureTursoTelemetrySchema();
    }
    const turso = useTurso ? getTursoClient() : null;

    // 1. Individual Visitor / User Activity Timeline Drilldown
    if (detailVisitorId) {
      let visitor = null;
      let timeline = [];

      if (useTurso) {
        const [vRes, eRes] = await Promise.all([
          turso.execute({
            sql: "SELECT * FROM web_visitors WHERE visitor_id = ? LIMIT 1",
            args: [detailVisitorId],
          }),
          turso.execute({
            sql: `SELECT id, visitor_id, user_id, session_id, event_type, event_name, path, referrer,
                         utm_source, utm_medium, utm_campaign, device_type, browser, os, country, city,
                         duration_ms, metadata, created_at
                  FROM web_traffic_events
                  WHERE visitor_id = ?
                  ORDER BY created_at DESC
                  LIMIT 250`,
            args: [detailVisitorId],
          }),
        ]);
        visitor = normalizeTursoVisitorRow(vRes.rows?.[0]);
        timeline = (eRes.rows || []).map(normalizeTursoEventRow);
      } else {
        const [visitorRes, eventsRes] = await Promise.all([
          serverClient
            .from("web_visitors")
            .select("*")
            .eq("visitor_id", detailVisitorId)
            .maybeSingle(),
          serverClient
            .from("web_traffic_events")
            .select("id, session_id, event_type, event_name, path, referrer, utm_source, utm_medium, utm_campaign, device_type, browser, os, country, city, duration_ms, metadata, created_at")
            .eq("visitor_id", detailVisitorId)
            .order("created_at", { ascending: false })
            .limit(250),
        ]);
        visitor = visitorRes.data || null;
        timeline = eventsRes.data || [];
      }

      let userProfile = null;
      if (visitor?.user_id) {
        const { data: prof } = await serverClient
          .from("profiles")
          .select("id, email, full_name, role, status, created_at")
          .eq("id", visitor.user_id)
          .maybeSingle();
        userProfile = prof || null;
      }

      return res.status(200).json({
        success: true,
        storageBackend: useTurso ? "turso" : "supabase",
        visitor,
        userProfile,
        timeline,
      });
    }

    // 2. Aggregate Dashboard Traffic Analytics
    const sinceIso = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const liveThresholdMs = Date.now() - 5 * 60 * 1000;

    let rawVisitors = [];
    let rawEvents = [];
    let profilesData = [];

    if (useTurso) {
      const [vRes, eRes, profilesRes] = await Promise.all([
        turso.execute({
          sql: "SELECT * FROM web_visitors WHERE last_seen_at >= ? ORDER BY last_seen_at DESC LIMIT 2000",
          args: [sinceIso],
        }),
        turso.execute({
          sql: `SELECT id, visitor_id, user_id, session_id, event_type, event_name, path, referrer,
                       utm_source, utm_medium, utm_campaign, device_type, browser, os, country, city,
                       duration_ms, metadata, created_at
                FROM web_traffic_events
                WHERE created_at >= ?
                ORDER BY created_at DESC
                LIMIT 5000`,
          args: [sinceIso],
        }),
        serverClient.from("profiles").select("id, email, full_name, role"),
      ]);
      rawVisitors = (vRes.rows || []).map(normalizeTursoVisitorRow);
      rawEvents = (eRes.rows || []).map(normalizeTursoEventRow);
      profilesData = profilesRes.data || [];
    } else {
      const [visitorsRes, eventsRes, profilesRes] = await Promise.all([
        serverClient
          .from("web_visitors")
          .select("*")
          .gte("last_seen_at", sinceIso)
          .order("last_seen_at", { ascending: false })
          .limit(2000),
        serverClient
          .from("web_traffic_events")
          .select("id, visitor_id, user_id, session_id, event_type, event_name, path, referrer, utm_source, utm_medium, utm_campaign, device_type, browser, os, country, city, duration_ms, metadata, created_at")
          .gte("created_at", sinceIso)
          .order("created_at", { ascending: false })
          .limit(5000),
        serverClient.from("profiles").select("id, email, full_name, role"),
      ]);
      rawVisitors = visitorsRes.data || [];
      rawEvents = eventsRes.data || [];
      profilesData = profilesRes.data || [];
    }

    const profileMap = new Map(profilesData.map((p) => [p.id, p]));
    let visitors = rawVisitors.map((v) => {
      const prof = v.user_id ? profileMap.get(v.user_id) : null;
      return {
        ...v,
        user_email: prof?.email || null,
        user_name: prof?.full_name || null,
        user_role: prof?.role || (v.user_id ? "FREE" : "GUEST"),
        is_online: new Date(v.last_seen_at).getTime() >= liveThresholdMs,
      };
    });

    // Apply segment filter
    if (segment === "registered") {
      visitors = visitors.filter((v) => Boolean(v.user_id));
    } else if (segment === "anonymous") {
      visitors = visitors.filter((v) => !v.user_id);
    } else if (segment === "returning") {
      visitors = visitors.filter((v) => Boolean(v.is_returning));
    }

    // Apply search filter
    if (search) {
      visitors = visitors.filter((v) => {
        const hay = `${v.visitor_id} ${v.user_email || ""} ${v.user_name || ""} ${v.last_path || ""} ${v.first_referrer || ""} ${v.city || ""} ${v.country || ""}`.toLowerCase();
        return hay.includes(search);
      });
    }

    const allowedVisitorIds = new Set(visitors.map((v) => v.visitor_id));
    const events = rawEvents.filter((e) => allowedVisitorIds.has(e.visitor_id));

    // CSV Export Mode (UTF-8 BOM)
    if (format === "csv") {
      const headers = [
        "Visitor ID",
        "User Email",
        "User Name",
        "Role",
        "Returning",
        "Visits",
        "Pageviews",
        "Total Events",
        "Total Duration (s)",
        "Device",
        "Browser",
        "OS",
        "Location",
        "First Referrer",
        "UTM Source",
        "Last Path",
        "First Seen",
        "Last Seen",
      ];
      const rows = visitors.map((v) =>
        [
          v.visitor_id,
          v.user_email || "Khách ẩn danh",
          v.user_name || "-",
          v.user_role,
          v.is_returning ? "Returning" : "New",
          v.visit_count,
          v.total_pageviews,
          v.total_events,
          Math.round(Number(v.total_duration_ms || 0) / 1000),
          v.device_type,
          v.browser || "-",
          v.os || "-",
          [v.city, v.country].filter(Boolean).join(", ") || "-",
          v.first_referrer || "Direct",
          v.first_utm_source || "-",
          v.last_path || "/",
          v.first_seen_at,
          v.last_seen_at,
        ]
          .map(escapeCsv)
          .join(",")
      );
      const csv = `\uFEFF${headers.map(escapeCsv).join(",")}\n${rows.join("\n")}`;
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="grammarpro-traffic-${rangeKey}.csv"`);
      return res.status(200).send(csv);
    }

    // Core KPI calculations
    const liveOnline5m = visitors.filter((v) => v.is_online).length;
    const uniqueVisitors = visitors.length;
    const returningVisitors = visitors.filter((v) => v.is_returning).length;
    const newVisitors = uniqueVisitors - returningVisitors;
    const returningRatePercent =
      uniqueVisitors > 0 ? Math.round((returningVisitors / uniqueVisitors) * 1000) / 10 : 0;
    const registeredVisitors = visitors.filter((v) => Boolean(v.user_id)).length;
    const anonymousVisitors = uniqueVisitors - registeredVisitors;

    const sessionMap = new Map();
    const dailyMap = new Map();
    const hourlyBuckets = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      events: 0,
      visitors: new Set(),
    }));

    const pageCounts = new Map();
    const actionCounts = new Map();
    const referrerCounts = new Map();
    const utmCounts = new Map();
    const deviceCounts = new Map();
    const browserCounts = new Map();
    const osCounts = new Map();
    const locationCounts = new Map();

    // Pre-populate daily buckets
    for (let i = days - 1; i >= 0; i -= 1) {
      const dKey = toVnDateKey(new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString());
      dailyMap.set(dKey, {
        date: dKey,
        pageviews: 0,
        events: 0,
        visitors: new Set(),
        returningVisitors: new Set(),
        sessions: new Set(),
      });
    }

    const visitorReturningLookup = new Map(visitors.map((v) => [v.visitor_id, Boolean(v.is_returning)]));

    let totalPageviews = 0;
    let totalActions = 0;

    // Process events chronologically (oldest -> newest for landing/exit pages)
    const chronoEvents = [...events].reverse();
    for (const ev of chronoEvents) {
      const dKey = toVnDateKey(ev.created_at);
      const bucket = dailyMap.get(dKey);
      if (bucket) {
        bucket.events += 1;
        bucket.visitors.add(ev.visitor_id);
        bucket.sessions.add(ev.session_id);
        if (visitorReturningLookup.get(ev.visitor_id)) {
          bucket.returningVisitors.add(ev.visitor_id);
        }
      }

      const hr = toVnHour(ev.created_at);
      hourlyBuckets[hr].events += 1;
      hourlyBuckets[hr].visitors.add(ev.visitor_id);

      let sess = sessionMap.get(ev.session_id);
      if (!sess) {
        sess = {
          visitor_id: ev.visitor_id,
          pageviews: 0,
          actions: 0,
          durationMs: 0,
          firstPath: ev.path,
          lastPath: ev.path,
          firstTs: new Date(ev.created_at).getTime(),
          lastTs: new Date(ev.created_at).getTime(),
        };
        sessionMap.set(ev.session_id, sess);
      }
      sess.lastPath = ev.path;
      sess.lastTs = new Date(ev.created_at).getTime();
      sess.durationMs += Number(ev.duration_ms || 0);

      if (ev.event_type === "page_view") {
        totalPageviews += 1;
        sess.pageviews += 1;
        if (bucket) bucket.pageviews += 1;
        pageCounts.set(ev.path, (pageCounts.get(ev.path) || 0) + 1);
      } else if (ev.event_type === "action") {
        totalActions += 1;
        sess.actions += 1;
        const label = ev.metadata?.label ? `${ev.event_name}: ${ev.metadata.label}` : ev.event_name;
        actionCounts.set(label, (actionCounts.get(label) || 0) + 1);
      }
    }

    // Aggregate visitor-level distributions (Referrer, UTM, Device, Browser, OS, Geo)
    for (const v of visitors) {
      const refDom = extractDomain(v.first_referrer);
      referrerCounts.set(refDom, (referrerCounts.get(refDom) || 0) + 1);

      if (v.first_utm_source) {
        const utmKey = [v.first_utm_source, v.first_utm_medium, v.first_utm_campaign].filter(Boolean).join(" / ");
        utmCounts.set(utmKey, (utmCounts.get(utmKey) || 0) + 1);
      }

      const dev = v.device_type || "desktop";
      deviceCounts.set(dev, (deviceCounts.get(dev) || 0) + 1);
      browserCounts.set(v.browser || "Other", (browserCounts.get(v.browser || "Other") || 0) + 1);
      osCounts.set(v.os || "Other", (osCounts.get(v.os || "Other") || 0) + 1);

      const loc = [v.city, v.country].filter(Boolean).join(", ") || "Unknown";
      locationCounts.set(loc, (locationCounts.get(loc) || 0) + 1);
    }

    // Session metrics: Bounce Rate, Avg Pages/Session, Avg Duration, Landing/Exit Pages
    const totalSessions = sessionMap.size;
    let bouncedSessions = 0;
    let totalSessionDurationMs = 0;
    const landingCounts = new Map();
    const exitCounts = new Map();

    for (const s of sessionMap.values()) {
      if (s.pageviews <= 1 && s.actions === 0) bouncedSessions += 1;
      const spanMs = Math.max(s.durationMs, s.lastTs - s.firstTs);
      totalSessionDurationMs += Math.min(spanMs, 3600000);
      landingCounts.set(s.firstPath, (landingCounts.get(s.firstPath) || 0) + 1);
      exitCounts.set(s.lastPath, (exitCounts.get(s.lastPath) || 0) + 1);
    }

    const bounceRatePercent =
      totalSessions > 0 ? Math.round((bouncedSessions / totalSessions) * 1000) / 10 : 0;
    const avgPagesPerSession =
      totalSessions > 0 ? Math.round((totalPageviews / totalSessions) * 100) / 100 : 0;
    const avgSessionDurationSec =
      totalSessions > 0 ? Math.round(totalSessionDurationMs / totalSessions / 1000) : 0;

    const dailySeries = Array.from(dailyMap.values()).map((d) => ({
      date: d.date,
      pageviews: d.pageviews,
      events: d.events,
      uniqueVisitors: d.visitors.size,
      returningVisitors: d.returningVisitors.size,
      newVisitors: Math.max(0, d.visitors.size - d.returningVisitors.size),
      sessions: d.sessions.size,
    }));

    const hourlyDistribution = hourlyBuckets.map((h) => ({
      hour: h.hour,
      events: h.events,
      visitors: h.visitors.size,
    }));

    const recentEvents = events.slice(0, 80).map((e) => {
      const prof = e.user_id ? profileMap.get(e.user_id) : null;
      return {
        ...e,
        user_email: prof?.email || null,
        user_name: prof?.full_name || null,
      };
    });

    res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
    return res.status(200).json({
      success: true,
      storageBackend: useTurso ? "turso" : "supabase",
      generatedAt: new Date().toISOString(),
      range: rangeKey,
      summary: {
        liveOnline5m,
        totalPageviews,
        uniqueVisitors,
        newVisitors,
        returningVisitors,
        returningRatePercent,
        registeredVisitors,
        anonymousVisitors,
        totalSessions,
        totalActions,
        bounceRatePercent,
        avgPagesPerSession,
        avgSessionDurationSec,
      },
      dailySeries,
      hourlyDistribution,
      topPages: toSortedList(pageCounts, 12),
      landingPages: toSortedList(landingCounts, 8),
      exitPages: toSortedList(exitCounts, 8),
      topActions: toSortedList(actionCounts, 15),
      topReferrers: toSortedList(referrerCounts, 10),
      utmCampaigns: toSortedList(utmCounts, 10),
      devices: toSortedList(deviceCounts, 5),
      browsers: toSortedList(browserCounts, 8),
      operatingSystems: toSortedList(osCounts, 8),
      locations: toSortedList(locationCounts, 10),
      visitors: visitors.slice(0, 100),
      recentEvents,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/admin/traffic",
      err,
      publicMessage: "Không thể tải dữ liệu lưu lượng & dấu vết người dùng.",
    });
  }
}
