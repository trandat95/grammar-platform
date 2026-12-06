/**
 * Canonical GrammarPro Public Series Slugs (Zero third-party brand names in URLs or UI)
 * Maps clean public slugs <-> internal corpus folder names while keeping backward-compatible alias resolution.
 */

export const SERIES_REGISTRY = [
  {
    publicSlug: 'bo-de-2026-01',
    internalCode: 'ETS2024',
    label: 'TOEIC 2026 · Bộ 01 — Chuẩn Nền Tảng',
    shortLabel: 'TOEIC 2026 · Bộ 01',
    isNew2027: false,
  },
  {
    publicSlug: 'bo-de-2026-02',
    internalCode: 'ETS2026',
    label: 'TOEIC 2026 · Bộ 02 — Bám Sát Thực Chiến',
    shortLabel: 'TOEIC 2026 · Bộ 02',
    isNew2027: false,
  },
  {
    publicSlug: 'new-2027-01',
    internalCode: 'HACKER_2',
    label: 'New TOEIC 2027 · Bộ 01 — Nâng Cao 750+',
    shortLabel: 'New TOEIC 2027 · Bộ 01',
    isNew2027: true,
  },
  {
    publicSlug: 'new-2027-02',
    internalCode: 'HACKER_3',
    label: 'New TOEIC 2027 · Bộ 02 — Chinh Phục 850+',
    shortLabel: 'New TOEIC 2027 · Bộ 02',
    isNew2027: true,
  },
];

const PUBLIC_BY_ANY = new Map();
const INTERNAL_BY_ANY = new Map();
const META_BY_ANY = new Map();

for (const item of SERIES_REGISTRY) {
  for (const key of [item.publicSlug, item.publicSlug.toUpperCase(), item.internalCode, item.internalCode.toLowerCase()]) {
    PUBLIC_BY_ANY.set(key, item.publicSlug);
    INTERNAL_BY_ANY.set(key, item.internalCode);
    META_BY_ANY.set(key, item);
  }
}

export function toPublicSeriesSlug(raw = 'bo-de-2026-01') {
  const key = String(raw || '').trim();
  return PUBLIC_BY_ANY.get(key) || PUBLIC_BY_ANY.get(key.toLowerCase()) || PUBLIC_BY_ANY.get(key.toUpperCase()) || 'bo-de-2026-01';
}

export function toInternalSeriesCode(raw = 'bo-de-2026-01') {
  const key = String(raw || '').trim();
  return INTERNAL_BY_ANY.get(key) || INTERNAL_BY_ANY.get(key.toLowerCase()) || INTERNAL_BY_ANY.get(key.toUpperCase()) || key.toUpperCase();
}

export function getSeriesMeta(raw = 'bo-de-2026-01') {
  const key = String(raw || '').trim();
  return META_BY_ANY.get(key) || META_BY_ANY.get(key.toLowerCase()) || META_BY_ANY.get(key.toUpperCase()) || SERIES_REGISTRY[0];
}

export function isNew2027SeriesSlug(raw = '') {
  return Boolean(getSeriesMeta(raw)?.isNew2027);
}
