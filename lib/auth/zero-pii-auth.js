/**
 * Zero-PII Authentication Utilities (Shared Frontend & Backend)
 * - Strictly enforces Username-Only registration (no email, no phone, no real name)
 * - Maps username -> internal synthetic email `${username}@local.grammarpro` for Supabase Auth
 * - Never exposes `@local.grammarpro` on UI
 */

export const INTERNAL_EMAIL_DOMAIN = "local.grammarpro";
export const USERNAME_REGEX = /^[a-zA-Z0-9_]{4,20}$/;
export const PHONE_SEQUENCE_REGEX = /\d{9,11}/;
export const USERNAME_UI_NOTICE =
  "Vui lòng dùng biệt danh, không nhập tên thật, email hoặc số điện thoại.";

export function validateUsername(rawInput) {
  const raw = String(rawInput || "").trim();
  if (!raw) {
    return { valid: false, username: "", error: "Vui lòng nhập Biệt danh (Username)." };
  }
  if (raw.includes("@")) {
    return {
      valid: false,
      username: "",
      error: "Không được dùng địa chỉ email. Vui lòng nhập biệt danh không chứa ký tự @.",
    };
  }
  if (PHONE_SEQUENCE_REGEX.test(raw)) {
    return {
      valid: false,
      username: "",
      error: "Không được nhập số điện thoại. Vui lòng chọn biệt danh ẩn danh khác.",
    };
  }
  if (!USERNAME_REGEX.test(raw)) {
    return {
      valid: false,
      username: "",
      error: "Biệt danh chỉ gồm 4–20 ký tự chữ không dấu, số và dấu gạch dưới (_).",
    };
  }
  return { valid: true, username: raw.toLowerCase(), error: "" };
}

export function toInternalAuthEmail(usernameOrIdentifier) {
  const clean = String(usernameOrIdentifier || "").trim().toLowerCase();
  if (!clean) return "";
  // Preserve existing Admin login if an explicit email is entered on Login tab
  if (clean.includes("@")) return clean;
  return `${clean}@${INTERNAL_EMAIL_DOMAIN}`;
}

export function formatPublicUsername(profileOrUser) {
  if (!profileOrUser) return "Học viên";
  if (profileOrUser.username) return String(profileOrUser.username);
  const rawName = String(profileOrUser.name || profileOrUser.full_name || "").trim();
  if (rawName && !rawName.includes("@")) return rawName;
  const rawEmail = String(profileOrUser.email || "").trim();
  if (rawEmail.endsWith(`@${INTERNAL_EMAIL_DOMAIN}`)) {
    return rawEmail.slice(0, -(`@${INTERNAL_EMAIL_DOMAIN}`.length));
  }
  if (rawEmail.includes("@")) return rawEmail.split("@")[0];
  return "Học viên";
}
