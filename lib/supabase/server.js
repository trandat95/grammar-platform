import { createClient } from "@supabase/supabase-js";

// Active Supabase Project: bhlhmhvzqcwqenlhioxr
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  "https://bhlhmhvzqcwqenlhioxr.supabase.co";

// Server-side service key (never exposed to browser)
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseServer = SUPABASE_SERVICE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export function getServerClient(req) {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return supabaseServer;
  }
  const authHeader = req?.headers?.authorization;
  if (authHeader) {
    return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return supabaseServer;
}

export function getAdminClient(req = null) {
  if (typeof window !== "undefined") {
    throw new Error("getAdminClient can only be executed in a server-side runtime!");
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY && req) {
    return getServerClient(req);
  }
  return supabaseServer;
}

/**
 * Returns a Supabase client bound to the caller's Bearer JWT so PostgreSQL `auth.uid()`
 * resolves to the authenticated user even when SUPABASE_SERVICE_ROLE_KEY is set on the server.
 */
export function getUserScopedClient(req) {
  const authHeader = req?.headers?.authorization;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    SUPABASE_SERVICE_KEY;
  if (authHeader && anonKey) {
    return createClient(SUPABASE_URL, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return supabaseServer;
}
