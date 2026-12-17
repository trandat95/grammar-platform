/**
 * Phase 2 + Phase 14 (M14.4) — Server-Only Loader for /phan-biet/[slug] Confusable Pairs Cluster
 * Merges static `data/seo/confusable_pairs.json` + dynamic Supabase `seo_published_confusables` (`status = 'published'`).
 */

import fs from "fs";
import path from "path";
import { sanitizePublicText } from "./constants.js";
import { supabaseServer } from "../supabase/server.js";

let _cachedPairs = null;

function loadPairs() {
  if (_cachedPairs) return _cachedPairs;
  const filePath = path.join(process.cwd(), "data", "seo", "confusable_pairs.json");
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const pairs = (raw.pairs || []).map((p) => ({
    ...p,
    title: sanitizePublicText(p.title),
    answerFirst: sanitizePublicText(p.answerFirst),
    updatedAt: p.updatedAt || raw.updatedAt || "2026-12-17",
  }));
  _cachedPairs = { updatedAt: raw.updatedAt || "2026-12-17", pairs };
  return _cachedPairs;
}

function mapDynamicConfusableRow(row) {
  if (!row?.slug) return null;
  return {
    slug: row.slug,
    title: sanitizePublicText(row.title || ""),
    items: Array.isArray(row.items) ? row.items.map((x) => sanitizePublicText(String(x))) : [],
    category: sanitizePublicText(row.category || "Ngữ pháp & Từ vựng dễ nhầm"),
    toeicBand: sanitizePublicText(row.toeic_band || "500-750"),
    relatedGrammarSlug: row.related_grammar_slug || "danh-tu",
    answerFirst: sanitizePublicText(row.answer_first || ""),
    comparisonTable: Array.isArray(row.comparison_table) ? row.comparison_table : [],
    vietnamTraps: Array.isArray(row.vietnam_traps) ? row.vietnam_traps : [],
    miniQuiz: Array.isArray(row.mini_quiz) ? row.mini_quiz : [],
    faqs: Array.isArray(row.faqs) ? row.faqs : [],
    updatedAt: String(row.updated_at || row.published_at || "2026-12-17").slice(0, 10),
    isDynamicAi: true,
  };
}

export function getAllConfusablePairs() {
  return loadPairs().pairs;
}

export function getAllConfusableSlugs() {
  return loadPairs().pairs.map((p) => p.slug);
}

export async function getAllConfusablePairsWithDynamic() {
  const staticPairs = loadPairs().pairs;
  const bySlug = new Map(staticPairs.map((p) => [p.slug, p]));

  if (supabaseServer) {
    try {
      const { data } = await supabaseServer
        .from("seo_published_confusables")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(120);
      for (const row of data || []) {
        const mapped = mapDynamicConfusableRow(row);
        if (mapped && !bySlug.has(mapped.slug)) {
          bySlug.set(mapped.slug, mapped);
        }
      }
    } catch {
      // Graceful fallback to static pairs
    }
  }

  return Array.from(bySlug.values());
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

export async function getConfusablePairBySlugWithDynamic(slug) {
  const allPairs = await getAllConfusablePairsWithDynamic();
  const idx = allPairs.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;
  const pair = allPairs[idx];
  const prevPair = idx > 0 ? { slug: allPairs[idx - 1].slug, title: (allPairs[idx - 1].items || []).join(" vs ") } : null;
  const nextPair = idx < allPairs.length - 1 ? { slug: allPairs[idx + 1].slug, title: (allPairs[idx + 1].items || []).join(" vs ") } : null;
  const relatedPairs = allPairs
    .filter((p) => p.slug !== slug)
    .slice(0, 6)
    .map((p) => ({ slug: p.slug, label: (p.items || []).join(" vs "), category: p.category }));
  return { pair, prevPair, nextPair, relatedPairs };
}
