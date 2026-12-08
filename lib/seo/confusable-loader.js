/**
 * Phase 2 — Server-Only Loader for /phan-biet/[slug] Confusable Pairs Cluster
 */

import fs from "fs";
import path from "path";
import { sanitizePublicText } from "./constants.js";

let _cachedPairs = null;

function loadPairs() {
  if (_cachedPairs) return _cachedPairs;
  const filePath = path.join(process.cwd(), "data", "seo", "confusable_pairs.json");
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const pairs = (raw.pairs || []).map((p) => ({
    ...p,
    title: sanitizePublicText(p.title),
    answerFirst: sanitizePublicText(p.answerFirst),
  }));
  _cachedPairs = { updatedAt: raw.updatedAt || "2026-12-08", pairs };
  return _cachedPairs;
}

export function getAllConfusablePairs() {
  return loadPairs().pairs;
}

export function getAllConfusableSlugs() {
  return loadPairs().pairs.map((p) => p.slug);
}

export function getConfusablePairBySlug(slug) {
  const { pairs } = loadPairs();
  const idx = pairs.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;
  const pair = pairs[idx];
  const prevPair = idx > 0 ? { slug: pairs[idx - 1].slug, title: pairs[idx - 1].items.join(" vs ") } : null;
  const nextPair = idx < pairs.length - 1 ? { slug: pairs[idx + 1].slug, title: pairs[idx + 1].items.join(" vs ") } : null;
  const relatedPairs = pairs
    .filter((p) => p.slug !== slug)
    .slice(0, 6)
    .map((p) => ({ slug: p.slug, label: p.items.join(" vs "), category: p.category }));
  return { pair, prevPair, nextPair, relatedPairs };
}
