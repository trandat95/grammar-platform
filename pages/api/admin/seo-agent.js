import fs from "fs";
import path from "path";
import { verifyAdminWithGuard } from "../../../lib/admin/admin-guard";
import { getAdminClient } from "../../../lib/supabase/server";
import { sendSafeServerError } from "../../../lib/api/security-guard";

function readJsonSafe(relPath, fallback) {
  try {
    const full = path.join(process.cwd(), relPath);
    if (!fs.existsSync(full)) return fallback;
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return fallback;
  }
}

function readTextSafe(relPath, fallback = "") {
  try {
    const full = path.join(process.cwd(), relPath);
    if (!fs.existsSync(full)) return fallback;
    return fs.readFileSync(full, "utf8");
  } catch {
    return fallback;
  }
}

/**
 * GrammarPro SEO Chief Agent Dashboard API (Zero-Trust Admin RBAC Protected)
 * - Returns persistent memory bank (SEO_MEMORY, CONTENT_BACKLOG, ACTION_PROPOSALS, EXPERIMENT_LOG)
 * - Joins live First-Touch SEO Attribution & 200-Minute Trial adoption from Supabase
 */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const guard = await verifyAdminWithGuard(req, res, { keyPrefix: "admin_seo_agent" });
  if (!guard.ok) return;

  try {
    const memory = readJsonSafe("seo-agent/SEO_MEMORY.json", {});
    const backlog = readJsonSafe("seo-agent/CONTENT_BACKLOG.json", { items: [] });
    const proposalsMd = readTextSafe("seo-agent/ACTION_PROPOSALS.md", "");
    const experimentsMd = readTextSafe("seo-agent/EXPERIMENT_LOG.md", "");

    // Live SEO attribution & 200m trial stats from Supabase
    const serverClient = getAdminClient(req);
    const { data: growthRows } = await serverClient
      .from("user_growth_preferences")
      .select("first_touch_landing_path, first_touch_source, active_trial_minutes_used, weekly_digest_enabled")
      .limit(500);

    const rows = growthRows || [];
    const bySource = {};
    const byLanding = {};
    let activeTrialUsers = 0;
    let totalTrialMinutes = 0;
    let digestSubscribers = 0;

    for (const r of rows) {
      const src = r.first_touch_source || "direct";
      bySource[src] = (bySource[src] || 0) + 1;
      const lp = r.first_touch_landing_path || "/";
      byLanding[lp] = (byLanding[lp] || 0) + 1;
      const mins = Number(r.active_trial_minutes_used || 0);
      if (mins > 0) {
        activeTrialUsers++;
        totalTrialMinutes += mins;
      }
      if (r.weekly_digest_enabled) digestSubscribers++;
    }

    const topSources = Object.entries(bySource)
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const topLandings = Object.entries(byLanding)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return res.status(200).json({
      ok: true,
      memory,
      backlog,
      proposalsMd,
      experimentsMd,
      liveAttribution: {
        totalTrackedUsers: rows.length,
        activeTrialUsers,
        avgTrialMinutesUsed: activeTrialUsers > 0 ? Math.round(totalTrialMinutes / activeTrialUsers) : 0,
        digestSubscribers,
        topSources,
        topLandings,
      },
    });
  } catch (err) {
    return sendSafeServerError(res, err, { correlationId: guard.correlationId, context: "admin_seo_agent" });
  }
}
