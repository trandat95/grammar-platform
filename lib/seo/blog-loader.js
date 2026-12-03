/**
 * Milestone 6.5: Server-Only Pillar Blog Loader (Read-Only)
 */

import fs from "fs";
import path from "path";
import { sanitizePublicText } from "./constants.js";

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
