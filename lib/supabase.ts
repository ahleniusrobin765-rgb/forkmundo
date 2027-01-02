import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { AUTH_KEY } from "./auth-key";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False until NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set. */
export const supabaseConfigured = Boolean(url && anonKey);

let browserClient: SupabaseClient | null = null;

/**
 * Browser client. The login session is kept in local storage (no cookies).
 * Returns null when Supabase is not configured.
 */
export function browserSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!browserClient) {
    browserClient = createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: AUTH_KEY },
    });
  }
  return browserClient;
}

/**
 * Cache tags for what the site reads from Supabase. /api/revalidate clears them when something is published, which
 * also rebuilds every page that used them.
 */
export const dataTags = { recipes: "recipes", posts: "posts", profiles: "profiles" } as const;

/**
 * Server client without a user: sees only what is public (published recipes, profiles). Answers are kept in the
 * Next.js data cache for `revalidate` seconds: traffic out of Supabase is limited, so keep it long and use a tag.
 * `headers` are part of the cache key.
 */
export function publicSupabase({
  revalidate,
  tags,
  headers,
}: {
  revalidate: number;
  tags?: string[];
  headers?: Record<string, string>;
}): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  return createClient(url!, anonKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers, fetch: (input, init) => fetch(input, { ...init, next: { revalidate, tags } } as RequestInit) },
  });
}

/** Server client acting as the signed-in user whose access token came with the request. */
export function userSupabase(accessToken: string): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  return createClient(url!, anonKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
