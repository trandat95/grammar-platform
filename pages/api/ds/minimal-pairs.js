/**
 * Phase DS-4: Edge-Cacheable API for Counterfactual Minimal Pairs & DS-3A Q-Matrix Graph
 * Keeps `data/ds/minimal_pairs_lite.json` & `data/ds/qmatrix_graph_lite.json` 100% server-side.
 *
 * Endpoints:
 *   GET /api/ds/minimal-pairs?questionId=HACKER_2_T01_Q101
 *   GET /api/ds/minimal-pairs?topicId=GRM_CONN_PREP_VS_CONJ&limit=10
 *   GET /api/ds/minimal-pairs?ruleType=ADJ_ADV_SLOT_FLIP&limit=10
 *   GET /api/ds/minimal-pairs?mode=meta
 */

import fs from "fs";
import path from "path";

const DS_DIR = path.join(process.cwd(), "data", "ds");
let _mpCache = null;

function getMinimalPairsStore() {
  if (_mpCache) return _mpCache;
  try {
    const fp = path.join(DS_DIR, "minimal_pairs_lite.json");
    if (!fs.existsSync(fp)) return { by_original_id: {}, by_rule_type: {}, total_verified_pairs: 0 };
    _mpCache = JSON.parse(fs.readFileSync(fp, "utf-8"));
    return _mpCache;
  } catch {
    return { by_original_id: {}, by_rule_type: {}, total_verified_pairs: 0 };
  }
}

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");

  const store = getMinimalPairsStore();
  const byOrig = store.by_original_id || {};
  const mode = String(req.query.mode || "").toLowerCase();

  if (mode === "meta") {
    return res.status(200).json({
      ok: true,
      totalVerifiedPairs: store.total_verified_pairs || 0,
      byRuleType: store.by_rule_type || {},
    });
  }

  const questionId = String(req.query.questionId || "").trim();
  if (questionId) {
    return res.status(200).json({
      ok: true,
      questionId,
      pair: byOrig[questionId] || null,
    });
  }

  const topicId = String(req.query.topicId || "").trim().toUpperCase();
  const ruleType = String(req.query.ruleType || "").trim().toUpperCase();
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 10));

  let items = Object.values(byOrig);
  if (topicId) {
    items = items.filter((p) => p.topic_id === topicId);
  }
  if (ruleType) {
    items = items.filter((p) => p.rule_type === ruleType);
  }

  return res.status(200).json({
    ok: true,
    totalMatched: items.length,
    items: items.slice(0, limit),
  });
}
