import crypto from "crypto";
import { getAdminClient } from "../../../lib/supabase/server";
import { verifyServerSession } from "../../../lib/supabase/middleware";
import { attachCorrelationId, checkApiRateLimit } from "../../../lib/api/security-guard";
import {
  isTursoConfigured,
  getTursoClient,
  ensureTursoTelemetrySchema,
} from "../../../lib/db/turso-client";

const BOT_UA_RE = /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|headlesschrome|lighthouse|pingdom|uptimerobot|vercel-screenshot/i;
const ALLOWED_EVENT_TYPES = new Set(["page_view", "action", "session_end", "auth"]);
const PII_KEY_RE = /password|token|secret|authorization|cookie|credit|card|cvv/i;

function parseUserAgent(uaRaw = "") {
  const ua = String(uaRaw || "");
  let device_type = "desktop";
  if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) {
    device_type = "tablet";
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    device_type = "mobile";
  }

  let browser = "Other";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/opr\/|opera/i.test(ua)) browser = "Opera";
  else if (/samsungbrowser/i.test(ua)) browser = "Samsung";
  else if (/coc_coc_browser/i.test(ua)) browser = "Cốc Cốc";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua)) browser = "Safari";

  let os = "Other";
  if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/windows/i.test(ua)) os = "Windows";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/linux/i.test(ua)) os = "Linux";

  return { device_type, browser, os };
}

function getClientIpHash(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
  if (!forwarded) return null;
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 12) || "grammarpro_salt";
  return crypto.createHash("sha256").update(`${salt}:${forwarded}`).digest("hex").slice(0, 16);
}

function safeDecodeHeader(val) {
  if (!val) return null;
  try {
    return decodeURIComponent(String(val)).slice(0, 80);
  } catch {
    return String(val).slice(0, 80);
  }
}

function sanitizeMetadata(meta) {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) return {};
  const out = {};
  let count = 0;
  for (const [k, v] of Object.entries(meta)) {
    if (count >= 12) break;
    if (PII_KEY_RE.test(k)) continue;
    const key = String(k).slice(0, 48);
    if (typeof v === "string") out[key] = v.slice(0, 180);
    else if (typeof v === "number" || typeof v === "boolean") out[key] = v;
    count += 1;
  }
  return out;
}

function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "analytics_track",
    maxRequests: 60,
    correlationId,
  });
  if (!rate.allowed) return;

  const ua = String(req.headers["user-agent"] || "");
  if (BOT_UA_RE.test(ua)) {
    return res.status(204).end();
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid JSON payload" });
    }
  }

  const rawEvents = Array.isArray(body?.events) ? body.events.slice(0, 30) : [];
  const visitorId = String(body?.visitor_id || rawEvents[0]?.visitor_id || "").trim().slice(0, 64);
  if (!visitorId || rawEvents.length === 0) {
    return res.status(204).end();
  }

  try {
    const serverClient = getAdminClient(req);
    const authUser = req.headers?.authorization ? await verifyServerSession(req) : null;
    const { device_type, browser, os } = parseUserAgent(ua);
    const country = safeDecodeHeader(req.headers["x-vercel-ip-country"]) || "VN";
    const city = safeDecodeHeader(req.headers["x-vercel-ip-city"]) || null;
    const ipHash = getClientIpHash(req);
    const clientCtx = body?.client_context || {};

    // Zero-Trust: only attach user_id from verified server session, NEVER from req.body
    const topUserId = authUser?.id && isUuid(authUser.id) ? authUser.id : null;
    const nowIso = new Date().toISOString();

    const normalizedEvents = [];
    let hasNewSession = false;
    let pageviewsInBatch = 0;
    let durationInBatch = 0;
    let firstRef = null;
    let firstLanding = null;
    let lastPath = null;
    let firstUtm = { source: null, medium: null, campaign: null };

    for (const ev of rawEvents) {
      const eventType = ALLOWED_EVENT_TYPES.has(ev?.event_type) ? ev.event_type : "action";
      const eventName = String(ev?.event_name || "interaction").trim().slice(0, 80);
      const pathVal = String(ev?.path || "/").split("?")[0].slice(0, 200) || "/";
      const sessionId = String(ev?.session_id || "s_default").trim().slice(0, 64);
      const evUserId = topUserId;
      const durationMs = Math.max(0, Math.min(3600000, Math.round(Number(ev?.duration_ms || 0))));
      const ref = ev?.referrer ? String(ev.referrer).slice(0, 300) : null;
      const utmSource = ev?.utm_source ? String(ev.utm_source).slice(0, 80) : null;
      const utmMedium = ev?.utm_medium ? String(ev.utm_medium).slice(0, 80) : null;
      const utmCampaign = ev?.utm_campaign ? String(ev.utm_campaign).slice(0, 120) : null;

      if (ev?.is_new_session) hasNewSession = true;
      if (eventType === "page_view") pageviewsInBatch += 1;
      durationInBatch += durationMs;
      if (!firstRef && ref) firstRef = ref;
      if (!firstLanding && pathVal) firstLanding = pathVal;
      lastPath = pathVal;
      if (!firstUtm.source && utmSource) {
        firstUtm = { source: utmSource, medium: utmMedium, campaign: utmCampaign };
      }

      normalizedEvents.push({
        visitor_id: visitorId,
        user_id: evUserId,
        session_id: sessionId,
        event_type: eventType,
        event_name: eventName,
        path: pathVal,
        referrer: ref,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        device_type,
        browser,
        os,
        country,
        city,
        duration_ms: durationMs,
        metadata: sanitizeMetadata(ev?.metadata),
        created_at: ev?.client_ts && !Number.isNaN(Date.parse(ev.client_ts)) ? ev.client_ts : nowIso,
      });
    }

    // Primary Offload Path: Turso (libSQL 5GB Free Tier)
    if (isTursoConfigured()) {
      await ensureTursoTelemetrySchema();
      const turso = getTursoClient();

      const existingRes = await turso.execute({
        sql: `SELECT visitor_id, user_id, first_seen_at, last_seen_at, visit_count, total_pageviews, total_events, total_duration_ms, is_returning, first_referrer, first_landing_path
              FROM web_visitors WHERE visitor_id = ? LIMIT 1`,
        args: [visitorId],
      });
      const existingVisitor = existingRes.rows?.[0] || null;

      const batchStatements = [];
      if (!existingVisitor) {
        batchStatements.push({
          sql: `INSERT INTO web_visitors (
                  visitor_id, user_id, first_seen_at, last_seen_at, visit_count, total_pageviews, total_events, total_duration_ms,
                  is_returning, first_referrer, last_referrer, first_landing_path, last_path,
                  first_utm_source, first_utm_medium, first_utm_campaign,
                  device_type, browser, os, screen_resolution, language, country, city, ip_hash, updated_at
                ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            visitorId,
            topUserId,
            nowIso,
            nowIso,
            pageviewsInBatch,
            normalizedEvents.length,
            durationInBatch,
            firstRef,
            firstRef,
            firstLanding || "/",
            lastPath || "/",
            firstUtm.source,
            firstUtm.medium,
            firstUtm.campaign,
            device_type,
            browser,
            os,
            clientCtx.screen_resolution ? String(clientCtx.screen_resolution).slice(0, 32) : null,
            clientCtx.language ? String(clientCtx.language).slice(0, 24) : null,
            country,
            city,
            ipHash,
            nowIso,
          ],
        });
      } else {
        const gapMs = Date.now() - new Date(existingVisitor.last_seen_at).getTime();
        const countedNewVisit = hasNewSession || gapMs > 30 * 60 * 1000;
        const nextVisitCount = Number(existingVisitor.visit_count || 1) + (countedNewVisit ? 1 : 0);
        const isReturning = Number(existingVisitor.is_returning || 0) === 1 || nextVisitCount >= 2 ? 1 : 0;

        batchStatements.push({
          sql: `UPDATE web_visitors
                SET user_id = ?, last_seen_at = ?, visit_count = ?, total_pageviews = ?, total_events = ?, total_duration_ms = ?,
                    is_returning = ?, last_referrer = ?, last_path = ?, device_type = ?, browser = ?, os = ?,
                    country = COALESCE(?, country), city = COALESCE(?, city), updated_at = ?
                WHERE visitor_id = ?`,
          args: [
            existingVisitor.user_id || topUserId || null,
            nowIso,
            nextVisitCount,
            Number(existingVisitor.total_pageviews || 0) + pageviewsInBatch,
            Number(existingVisitor.total_events || 0) + normalizedEvents.length,
            Number(existingVisitor.total_duration_ms || 0) + durationInBatch,
            isReturning,
            firstRef || existingVisitor.first_referrer || null,
            lastPath || existingVisitor.first_landing_path || "/",
            device_type,
            browser,
            os,
            country,
            city,
            nowIso,
            visitorId,
          ],
        });
      }

      for (const ev of normalizedEvents) {
        batchStatements.push({
          sql: `INSERT INTO web_traffic_events (
                  visitor_id, user_id, session_id, event_type, event_name, path, referrer,
                  utm_source, utm_medium, utm_campaign, device_type, browser, os, country, city,
                  duration_ms, metadata, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            ev.visitor_id,
            ev.user_id,
            ev.session_id,
            ev.event_type,
            ev.event_name,
            ev.path,
            ev.referrer,
            ev.utm_source,
            ev.utm_medium,
            ev.utm_campaign,
            ev.device_type,
            ev.browser,
            ev.os,
            ev.country,
            ev.city,
            ev.duration_ms,
            JSON.stringify(ev.metadata || {}),
            ev.created_at,
          ],
        });
      }

      await turso.batch(batchStatements, "write");
      return res.status(200).json({ ok: true, accepted: normalizedEvents.length, backend: "turso" });
    }

    // Fallback Path: Supabase (when Turso env vars are not configured)
    const { data: existingVisitor } = await serverClient
      .from("web_visitors")
      .select("visitor_id, user_id, first_seen_at, last_seen_at, visit_count, total_pageviews, total_events, total_duration_ms, is_returning, first_referrer, first_landing_path, first_utm_source, first_utm_medium, first_utm_campaign")
      .eq("visitor_id", visitorId)
      .maybeSingle();

    if (!existingVisitor) {
      await serverClient.from("web_visitors").insert({
        visitor_id: visitorId,
        user_id: topUserId,
        first_seen_at: nowIso,
        last_seen_at: nowIso,
        visit_count: 1,
        total_pageviews: pageviewsInBatch,
        total_events: normalizedEvents.length,
        total_duration_ms: durationInBatch,
        is_returning: false,
        first_referrer: firstRef,
        last_referrer: firstRef,
        first_landing_path: firstLanding || "/",
        last_path: lastPath || "/",
        first_utm_source: firstUtm.source,
        first_utm_medium: firstUtm.medium,
        first_utm_campaign: firstUtm.campaign,
        device_type,
        browser,
        os,
        screen_resolution: clientCtx.screen_resolution ? String(clientCtx.screen_resolution).slice(0, 32) : null,
        language: clientCtx.language ? String(clientCtx.language).slice(0, 24) : null,
        country,
        city,
        ip_hash: ipHash,
        updated_at: nowIso,
      });
    } else {
      const gapMs = Date.now() - new Date(existingVisitor.last_seen_at).getTime();
      const countedNewVisit = hasNewSession || gapMs > 30 * 60 * 1000;
      const nextVisitCount = (existingVisitor.visit_count || 1) + (countedNewVisit ? 1 : 0);
      const isReturning = Boolean(existingVisitor.is_returning || nextVisitCount >= 2);

      await serverClient
        .from("web_visitors")
        .update({
          user_id: existingVisitor.user_id || topUserId || null,
          last_seen_at: nowIso,
          visit_count: nextVisitCount,
          total_pageviews: (existingVisitor.total_pageviews || 0) + pageviewsInBatch,
          total_events: (existingVisitor.total_events || 0) + normalizedEvents.length,
          total_duration_ms: Number(existingVisitor.total_duration_ms || 0) + durationInBatch,
          is_returning: isReturning,
          last_referrer: firstRef || existingVisitor.first_referrer || null,
          last_path: lastPath || existingVisitor.first_landing_path || "/",
          device_type,
          browser,
          os,
          country: country || undefined,
          city: city || undefined,
          updated_at: nowIso,
        })
        .eq("visitor_id", visitorId);
    }

    await serverClient.from("web_traffic_events").insert(normalizedEvents);
    return res.status(200).json({ ok: true, accepted: normalizedEvents.length });
  } catch (err) {
    console.error("[/api/analytics/track] error:", err?.message || err);
    return res.status(200).json({ ok: false }); // Never break client UX
  }
}
