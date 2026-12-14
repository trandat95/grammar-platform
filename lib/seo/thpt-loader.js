/**
 * Phase 12 (M12.4): Server-Only Sharded THPT SEO Data Loader
 * - Reads lightweight data/seo/thpt_seo_index.json (~96 KB) + per-exam shard data/seo/thpt_exams/[seoSlug].json (~15-37 KB)
 * - Zero Supabase queries for Googlebot; Cold Start < 5ms
 */

import fs from "fs";
import path from "path";
import { supabaseServer } from "../supabase/server";

let _cachedIndex = null;
let _cachedDrillsFull = null;
let _cachedThptLimit = 13;
let _cachedThptLimitAt = 0;

export async function getUnlockedThptSitemapLimit() {
  const now = Date.now();
  if (_cachedThptLimitAt && now - _cachedThptLimitAt < 5 * 60 * 1000) {
    return _cachedThptLimit;
  }
  try {
    const { data: cfg } = await supabaseServer
      .from("seo_agent_config")
      .select("thpt_sitemap_limit")
      .eq("id", "default")
      .maybeSingle();
    if (cfg && Number.isFinite(Number(cfg.thpt_sitemap_limit))) {
      _cachedThptLimit = Math.min(81, Math.max(0, Number(cfg.thpt_sitemap_limit)));
    }
  } catch {
    // Keep last known safe limit
  }
  _cachedThptLimitAt = now;
  return _cachedThptLimit;
}

export function getThptSeoIndex() {
  if (_cachedIndex) return _cachedIndex;
  const p = path.join(process.cwd(), "data", "seo", "thpt_seo_index.json");
  if (!fs.existsSync(p)) {
    _cachedIndex = { exams: [], provinces: [], drills: [] };
    return _cachedIndex;
  }
  _cachedIndex = JSON.parse(fs.readFileSync(p, "utf8"));
  return _cachedIndex;
}

export function getAllThptExamSeoSlugs(limit = null) {
  const { exams = [] } = getThptSeoIndex();
  const list = limit && limit > 0 ? exams.slice(0, limit) : exams;
  return list.map((e) => e.seoSlug);
}

export function getThptExamShardBySeoSlug(seoSlug) {
  const clean = String(seoSlug || "").toLowerCase().replace(/[^a-z0-9-]+/g, "");
  if (!clean) return null;
  const shardPath = path.join(process.cwd(), "data", "seo", "thpt_exams", `${clean}.json`);
  if (!fs.existsSync(shardPath)) return null;
  const shard = JSON.parse(fs.readFileSync(shardPath, "utf8"));
  const { exams = [] } = getThptSeoIndex();
  const idx = exams.findIndex((e) => e.seoSlug === clean);
  const prevExam = idx > 0 ? { seoSlug: exams[idx - 1].seoSlug, displayTitle: exams[idx - 1].displayTitle } : null;
  const nextExam = idx >= 0 && idx < exams.length - 1 ? { seoSlug: exams[idx + 1].seoSlug, displayTitle: exams[idx + 1].displayTitle } : null;
  const siblingExams = exams
    .filter((e) => e.seoSlug !== clean && (e.provinceSlug === shard.provinceSlug || e.year === shard.year))
    .slice(0, 5)
    .map((e) => ({ seoSlug: e.seoSlug, displayTitle: e.displayTitle, year: e.year, targetBand: e.targetBand }));

  const eligibleProvince = (getThptSeoIndex().provinces || []).find((p) => p.provinceSlug === shard.provinceSlug) || null;

  return {
    shard,
    examRankIndex: idx,
    prevExam,
    nextExam,
    siblingExams,
    hasProvinceSilo: Boolean(eligibleProvince),
  };
}

export function getAllThptProvinceSlugs() {
  return (getThptSeoIndex().provinces || []).map((p) => p.provinceSlug);
}

export function getThptProvinceBySlug(provinceSlug) {
  const target = String(provinceSlug || "").toLowerCase();
  const provinces = getThptSeoIndex().provinces || [];
  const found = provinces.find((p) => p.provinceSlug === target);
  if (!found) return null;
  return {
    province: found,
    otherProvinces: provinces.filter((p) => p.provinceSlug !== target).slice(0, 6),
  };
}

function loadDrillsFull() {
  if (_cachedDrillsFull) return _cachedDrillsFull;
  const p = path.join(process.cwd(), "data", "seo", "thpt_drills_seo.json");
  if (!fs.existsSync(p)) {
    _cachedDrillsFull = [];
    return _cachedDrillsFull;
  }
  _cachedDrillsFull = JSON.parse(fs.readFileSync(p, "utf8")).drills || [];
  return _cachedDrillsFull;
}

export function getAllThptDrillSlugs() {
  return loadDrillsFull().map((d) => d.seoSlug);
}

export function getThptDrillBySlug(seoSlug) {
  const target = String(seoSlug || "").toLowerCase();
  const drills = loadDrillsFull();
  const found = drills.find((d) => d.seoSlug === target);
  if (!found) return null;
  return {
    drill: found,
    otherDrills: drills
      .filter((d) => d.seoSlug !== target)
      .map((d) => ({ seoSlug: d.seoSlug, shortLabel: d.shortLabel, totalQuestionsInPack: d.totalQuestionsInPack })),
  };
}
