import { supabaseServer } from "../../../lib/supabase/server";
import { getAllBlogPosts } from "../../../lib/seo/blog-loader";
import { resolveTopicCluster } from "../../../lib/seo/topic-clusters";

const FALLBACK_LINKS = [
  { href: "/phan-biet/affect-va-effect", label: "Phân biệt Affect và Effect (Bảng 3 giây)", tag: "Phân biệt từ" },
  { href: "/phan-biet/economic-va-economical", label: "Phân biệt Economic và Economical (Part 5)", tag: "Phân biệt từ" },
  { href: "/de-thi-toeic/de-mo-phong-01/dap-an", label: "Đáp án Đề Mô phỏng 01 & 5 câu bẫy X-Ray", tag: "Đáp án TOEIC" },
  { href: "/phan-biet/rise-va-raise", label: "Phân biệt Rise và Raise (Nội / Ngoại động từ)", tag: "Phân biệt từ" },
];

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const clusterFilter = String(req.query?.cluster || "").trim();
  let dynamicPosts = [];
  try {
    const { data } = await supabaseServer
      .from("seo_published_pillars")
      .select("slug, title, category, target_keyword")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(20);
    if (Array.isArray(data)) dynamicPosts = data;
  } catch {}

  const staticPosts = getAllBlogPosts().map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
    target_keyword: p.title,
  }));

  const seen = new Set();
  const merged = [...dynamicPosts, ...staticPosts].filter((p) => {
    if (!p?.slug || seen.has(p.slug)) return false;
    seen.add(p.slug);
    return true;
  });

  if (clusterFilter) {
    const matched = merged
      .filter((p) => {
        const hub = resolveTopicCluster({
          slug: p.slug,
          title: p.title,
          category: p.category,
          targetKeyword: p.target_keyword,
        });
        return hub.id === clusterFilter || (clusterFilter === "exam_hub" && hub.id === "bofu_conversion_hub");
      })
      .slice(0, 4)
      .map((p) => ({
        href: `/bai-viet/${p.slug}`,
        label: p.title,
        tag: p.category || "Cẩm nang chuyên sâu",
      }));

    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({ ok: true, cluster: clusterFilter, links: matched });
  }

  const dynamicLinks = dynamicPosts.slice(0, 3).map((p) => ({
    href: `/bai-viet/${p.slug}`,
    label: p.title,
    tag: p.category || "Bài viết mới",
  }));

  const links = [...dynamicLinks, ...FALLBACK_LINKS].slice(0, 4);
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  return res.status(200).json({ ok: true, links });
}
