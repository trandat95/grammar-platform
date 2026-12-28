/**
 * Phase 3 + GEO Rescue v3.0 — Smart Gemini Multi-Key Pool Rotator with Search Grounding Support
 * Supports:
 *  - GEMINI_GROUNDING_API_KEY (optional Tier-1 billed key dedicated to `google_search` tool)
 *  - GEMINI_API_KEY / GEMINI_API_KEYS / GEMINI_API_KEY_1..20 / GOOGLE_GENERATIVE_AI_API_KEY
 *  - Auto-fallback on local Windows PC to D:\fb-growth-agent\.env GEMINI_API_KEY pool
 *
 * Features:
 *  - Supports `enableGoogleSearchGrounding` (`tools: [{ google_search: {} }]` + `groundingMetadata` extraction)
 *  - Fast-detects AI Studio Free-Tier `google_search` 429 quota lock (caches for 30m so it never burns 68 calls)
 *  - Filters internal `thought` parts on Gemini 3.x thinking models
 *  - Never logs raw API keys (uses 8-char SHA-256 fingerprint `k_xxxxxxxx`)
 */

import fs from "node:fs";
import crypto from "node:crypto";

const SHARED_PC_ENV_PATH = "D:\\fb-growth-agent\\.env";
let _roundRobinIdx = 0;
let _nativeSearchToolBlockedUntil = 0;

function parseKeysFromValue(raw) {
  if (!raw || typeof raw !== "string") return [];
  return raw
    .replace(/^["']|["']$/g, "")
    .split(/[,\s;]+/)
    .map((k) => k.trim())
    .filter((k) => k.length >= 20);
}

export function keyFingerprint(key) {
  return "k_" + crypto.createHash("sha256").update(String(key)).digest("hex").slice(0, 8);
}

export function loadGeminiApiKeyPool() {
  const keys = [];
  const pushMany = (arr) => {
    for (const k of arr) {
      if (k && !keys.includes(k)) keys.push(k);
    }
  };

  pushMany(parseKeysFromValue(process.env.GEMINI_GROUNDING_API_KEY));
  pushMany(parseKeysFromValue(process.env.GEMINI_API_KEYS));
  pushMany(parseKeysFromValue(process.env.GEMINI_API_KEY));
  pushMany(parseKeysFromValue(process.env.GOOGLE_GENERATIVE_AI_API_KEY));

  for (let i = 1; i <= 20; i++) {
    pushMany(parseKeysFromValue(process.env[`GEMINI_API_KEY_${i}`]));
  }

  if (keys.length === 0 && fs.existsSync(SHARED_PC_ENV_PATH)) {
    try {
      const txt = fs.readFileSync(SHARED_PC_ENV_PATH, "utf8");
      for (const line of txt.split(/\r?\n/)) {
        const m = line.trim().match(/^GEMINI_API_KEYS?(?:_\d+)?=(.+)$/);
        if (m) pushMany(parseKeysFromValue(m[1]));
      }
    } catch {}
  }

  return keys;
}

export function getGeminiPoolStatus() {
  const keys = loadGeminiApiKeyPool();
  return {
    totalKeys: keys.length,
    fingerprints: keys.map(keyFingerprint),
    hasDedicatedGroundingKey: Boolean(process.env.GEMINI_GROUNDING_API_KEY),
    source:
      process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY
        ? "env"
        : keys.length > 0
        ? "shared_pc_pool"
        : "none",
  };
}

export async function callGeminiWithKeyPool({
  model = process.env.SEO_GEMINI_MODEL || "gemini-3.5-flash-lite",
  prompt,
  temperature = 0.45,
  maxOutputTokens = 3500,
  responseMimeType = "application/json",
  enableGoogleSearchGrounding = false,
}) {
  const pool = loadGeminiApiKeyPool();
  if (pool.length === 0) {
    return {
      ok: false,
      error: "Không tìm thấy Gemini API Key nào trong GEMINI_API_KEY / GEMINI_API_KEYS hoặc D:\\fb-growth-agent\\.env.",
      poolSize: 0,
    };
  }

  if (enableGoogleSearchGrounding && !process.env.GEMINI_GROUNDING_API_KEY && Date.now() < _nativeSearchToolBlockedUntil) {
    return {
      ok: false,
      quotaLockedOnSearchTool: true,
      error: "AI Studio Free-Tier keys have 0 quota for native google_search tool (cached 30m); use hybrid grounding fallback.",
      poolSize: pool.length,
    };
  }

  const startIdx = _roundRobinIdx % pool.length;
  _roundRobinIdx = (_roundRobinIdx + 1) % pool.length;
  const errors = [];

  const candidateModels = enableGoogleSearchGrounding
    ? Array.from(new Set(["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash", model]))
    : Array.from(new Set([model, "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash"]));

  // When testing native google_search without a dedicated billed key, probe at most 2 keys so free-tier 429 fails over in <1.5s
  const maxKeyAttempts =
    enableGoogleSearchGrounding && !process.env.GEMINI_GROUNDING_API_KEY
      ? Math.min(pool.length, 2)
      : pool.length;

  let saw429Count = 0;

  for (const activeModel of candidateModels) {
    let switchModel = false;
    for (let attempt = 0; attempt < maxKeyAttempts; attempt++) {
      const key =
        enableGoogleSearchGrounding && attempt === 0 && process.env.GEMINI_GROUNDING_API_KEY
          ? parseKeysFromValue(process.env.GEMINI_GROUNDING_API_KEY)[0] || pool[0]
          : pool[(startIdx + attempt) % pool.length];
      const fp = keyFingerprint(key);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(key)}`;

      const generationConfig = {
        temperature,
        maxOutputTokens,
      };
      if (!enableGoogleSearchGrounding && responseMimeType) {
        generationConfig.responseMimeType = responseMimeType;
      }

      const requestBody = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig,
        ...(enableGoogleSearchGrounding ? { tools: [{ google_search: {} }] } : {}),
      };

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(35000),
          body: JSON.stringify(requestBody),
        });

        if (res.ok) {
          const data = await res.json();
          const candidate = data?.candidates?.[0] || {};
          const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
          const nonThoughtParts = parts.filter((p) => !p?.thought);
          const text = (nonThoughtParts.length > 0 ? nonThoughtParts : parts).map((p) => p?.text || "").join("");
          const groundingMetadata = candidate?.groundingMetadata || null;
          const groundingChunks = Array.isArray(groundingMetadata?.groundingChunks)
            ? groundingMetadata.groundingChunks
            : [];
          const groundingUrls = groundingChunks
            .map((c) => ({
              uri: c?.web?.uri || "",
              title: c?.web?.title || "",
            }))
            .filter((u) => u.uri);

          return {
            ok: true,
            text,
            groundingMetadata,
            groundingUrls,
            webSearchQueries: Array.isArray(groundingMetadata?.webSearchQueries)
              ? groundingMetadata.webSearchQueries
              : [],
            model: activeModel,
            keyFingerprint: fp,
            poolSize: pool.length,
            attempts: attempt + 1,
          };
        }

        const errText = await res.text().catch(() => "");
        errors.push(`${activeModel}/${fp}: HTTP ${res.status}`);
        if (res.status === 404 || (res.status === 400 && /tool|google_search|not supported|model/i.test(errText))) {
          switchModel = true;
          break;
        }
        if (res.status === 429) {
          saw429Count += 1;
          continue;
        }
        if ([403, 500, 502, 503].includes(res.status)) {
          continue;
        }
        return {
          ok: false,
          error: `Gemini API HTTP ${res.status} (${activeModel}/${fp}): ${errText.slice(0, 180)}`,
          poolSize: pool.length,
        };
      } catch (err) {
        errors.push(`${activeModel}/${fp}: ${err.message}`);
      }
    }
    if (!switchModel) break;
  }

  if (enableGoogleSearchGrounding && saw429Count >= maxKeyAttempts) {
    _nativeSearchToolBlockedUntil = Date.now() + 30 * 60 * 1000;
  }

  return {
    ok: false,
    quotaLockedOnSearchTool: Boolean(enableGoogleSearchGrounding && saw429Count >= maxKeyAttempts),
    error: `Đã thử ${maxKeyAttempts}/${pool.length} key đều thất bại: ${errors.slice(0, 4).join(" | ")}`,
    poolSize: pool.length,
  };
}
