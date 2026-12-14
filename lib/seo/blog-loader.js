/**
 * Milestone 6.5: Server-Only Pillar Blog Loader (Read-Only)
 */

import fs from "fs";
import path from "path";
import { sanitizePublicText } from "./constants.js";
import { resolveTopicCluster } from "./topic-clusters.js";
import { supabaseServer } from "../supabase/server.js";

let _cachedPosts = null;

export function getAllBlogPosts() {
  if (_cachedPosts) return _cachedPosts;
  const filePath = path.join(process.cwd(), "data", "seo", "blog_posts.json");
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  _cachedPosts = (raw || []).map((p) => ({
    ...p,
    title: sanitizePublicText(p.title),
    description: sanitizePublicText(p.description),
    summary: sanitizePublicText(p.summary),
    updatedAt: p.updatedAt || p.publishedAt,
  }));
  return _cachedPosts;
}

export function getAllBlogSlugs() {
  return getAllBlogPosts().map((p) => p.slug);
}

export function getBlogPostBySlug(slug) {
  const posts = getAllBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  const related = posts
    .filter((p) => p.slug !== slug)
    .slice(0, 3)
    .map((p) => ({ slug: p.slug, title: p.title, category: p.category, readMinutes: p.readMinutes }));
  return { post, related };
}

function mapDynamicPillarRow(row) {
  return {
    slug: row.slug,
    title: sanitizePublicText(row.title),
    description: sanitizePublicText(row.description),
    summary: sanitizePublicText(row.answer_first || row.description),
    category: sanitizePublicText(row.category || "Chuyên sâu Ngữ pháp & TOEIC"),
    readMinutes: Number(row.read_minutes || 6),
    publishedAt: String(row.published_at || new Date().toISOString()).slice(0, 10),
    updatedAt: String(row.updated_at || row.published_at || new Date().toISOString()).slice(0, 10),
    sections: Array.isArray(row.sections_json) ? row.sections_json : [],
    faqs: Array.isArray(row.faqs_json) ? row.faqs_json : [],
    relatedLinks: Array.isArray(row.related_links_json) ? row.related_links_json : [],
    isDynamicAiPillar: true,
  };
}

export async function getAllBlogPostsWithDynamic() {
  const staticPosts = getAllBlogPosts();
  try {
    const { data, error } = await supabaseServer
      .from("seo_published_pillars")
      .select("slug, title, description, category, read_minutes, answer_first, sections_json, faqs_json, related_links_json, published_at, updated_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(100);
    if (error || !Array.isArray(data) || data.length === 0) return staticPosts;
    const seen = new Set(staticPosts.map((p) => p.slug));
    const dynamicPosts = data.filter((r) => r?.slug && !seen.has(r.slug)).map(mapDynamicPillarRow);
    return [...dynamicPosts, ...staticPosts];
  } catch {
    return staticPosts;
  }
}

function pickClusterMatchedRelated(currentPost, allPosts, limit = 4) {
  const curCluster = resolveTopicCluster(currentPost)?.id;
  const candidates = (allPosts || []).filter((p) => p && p.slug !== currentPost.slug);
  const sameCluster = candidates.filter((p) => resolveTopicCluster(p)?.id === curCluster);
  const otherCluster = candidates.filter((p) => resolveTopicCluster(p)?.id !== curCluster);
  return [...sameCluster, ...otherCluster]
    .slice(0, limit)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      readMinutes: p.readMinutes,
    }));
}

export async function getBlogPostBySlugWithDynamic(slug) {
  const allPosts = await getAllBlogPostsWithDynamic();
  const post = allPosts.find((p) => p.slug === slug);
  if (!post) return null;
  const related = pickClusterMatchedRelated(post, allPosts, 4);
  return { post, related };
}

export async function getClusterBlogArticles(clusterId, limit = 4) {
  const allPosts = await getAllBlogPostsWithDynamic();
  return allPosts
    .filter((p) => resolveTopicCluster(p)?.id === clusterId)
    .slice(0, limit)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      description: p.description,
      category: p.category,
      readMinutes: p.readMinutes || 8,
      updatedAt: p.updatedAt || p.publishedAt,
    }));
}
