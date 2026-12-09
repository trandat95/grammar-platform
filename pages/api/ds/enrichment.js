/**
 * Phase DS-1 Enhancement: Edge-Cacheable Read-Only API for DS-1 Intelligence
 * Keeps 2.88 MB of NLP/Twin/PMI JSON 100% server-side (0 KB client bundle impact).
 *
 * Endpoints:
 *   GET /api/ds/enrichment?type=question&id=HACKER_2_T01_Q101
 *   GET /api/ds/enrichment?type=vocab&id=101
 *   GET /api/ds/enrichment?type=vocab&ids=101,102,103
 *   GET /api/ds/enrichment?type=collocations&limit=30
 *   GET /api/ds/enrichment?type=meta
 */

import {
  getQuestionNlpProfile,
  getStructuralTwins,
  getVocabCorpusStats,
  getTopToeicCollocations,
  getDs1Metadata,
} from "../../../lib/ds/ds-enrichment-loader";

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  // Public static corpus metadata — safe to cache on Vercel Edge CDN
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");

  const type = String(req.query.type || "meta").toLowerCase();

  if (type === "meta") {
    return res.status(200).json({ ok: true, meta: getDs1Metadata() });
  }

  if (type === "question") {
    const id = String(req.query.id || "").trim();
    if (!id || id.length > 64) {
      return res.status(400).json({ error: "INVALID_QUESTION_ID" });
    }
    const nlp = getQuestionNlpProfile(id);
    const twins = getStructuralTwins(id, 5);
    return res.status(200).json({ ok: true, id, nlp, twins });
  }

  if (type === "vocab") {
    const idsParam = String(req.query.ids || "").trim();
    if (idsParam) {
      const idList = idsParam
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 50);
      const items = {};
      for (const fid of idList) {
        const stats = getVocabCorpusStats(fid);
        if (stats) items[fid] = stats;
      }
      return res.status(200).json({ ok: true, items });
    }

    const id = String(req.query.id || "").trim();
    if (!id) {
      return res.status(400).json({ error: "INVALID_FLASHCARD_ID" });
    }
    return res.status(200).json({ ok: true, id, stats: getVocabCorpusStats(id) });
  }

  if (type === "collocations") {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    return res.status(200).json({ ok: true, items: getTopToeicCollocations(limit) });
  }

  return res.status(400).json({ error: "UNKNOWN_TYPE" });
}
