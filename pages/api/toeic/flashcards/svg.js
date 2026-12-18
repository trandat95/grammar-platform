import fs from "fs";
import path from "path";

let _cachedSvgMap = null;

function toSlug(raw) {
  return String(raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function getSvgMap() {
  if (_cachedSvgMap) return _cachedSvgMap;
  const filePath = path.join(process.cwd(), "data", "toeic", "vocab_svg_handcrafted.json");
  if (!fs.existsSync(filePath)) {
    _cachedSvgMap = {};
    return _cachedSvgMap;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    _cachedSvgMap = parsed?.bySlug || {};
  } catch {
    _cachedSvgMap = {};
  }
  return _cachedSvgMap;
}

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const slug = toSlug(req.query.slug || req.query.word || "");
  if (!slug) {
    return res.status(400).json({ success: false, error: "Missing word or slug" });
  }

  const map = getSvgMap();
  const entry = map[slug] || null;

  res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=31536000");
  return res.status(200).json({ success: true, slug, svg: entry });
}
