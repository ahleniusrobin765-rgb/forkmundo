/**
 * Daily limits for the visitors' AI tools, so nobody can run up the AI bill (server only).
 *
 * Counts live in Supabase (supabase/migrations/0005_ai_quota.sql: table ai_quota + function ai_quota_take),
 * so the limit holds across all server instances. Until that migration has run, or if Supabase is
 * unreachable, each server instance counts in memory instead, which still stops a single visitor
 * from hammering the API.
 *
 * Visitors are counted per network address, stored only as a salted one-way hash that changes every day.
 */
import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let db: SupabaseClient | null = null;
let rpcMissing = false;

function client(): SupabaseClient | null {
  if (!url || !anonKey || rpcMissing) return null;
  db ??= createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    // Never let Next.js cache these calls.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  return db;
}

const today = () => new Date().toISOString().slice(0, 10);

/** In-memory fallback: bucket → count for today. */
const memory = new Map<string, { day: string; used: number }>();

function takeInMemory(bucket: string, limit: number): boolean {
  const day = today();
  const entry = memory.get(bucket);
  const used = entry && entry.day === day ? entry.used + 1 : 1;
  memory.set(bucket, { day, used });
  if (memory.size > 20000) {
    for (const [k, v] of memory) if (v.day !== day) memory.delete(k);
  }
  return used <= limit;
}

/** Short bursts: at most `limit` calls per minute per bucket, per server instance. */
const bursts = new Map<string, number[]>();
export function takeBurst(bucket: string, limit: number): boolean {
  const now = Date.now();
  const recent = (bursts.get(bucket) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  bursts.set(bucket, recent);
  if (bursts.size > 20000) bursts.clear();
  return recent.length <= limit;
}

/**
 * Counts one use of `bucket` today and returns false once more than `limit` uses were counted.
 * Never throws: if the database is unavailable it falls back to counting in memory.
 */
export async function takeQuota(bucket: string, limit: number): Promise<boolean> {
  const supabase = client();
  if (supabase) {
    const { data, error } = await supabase.rpc("ai_quota_take", { p_bucket: bucket, p_limit: limit });
    if (!error && typeof data === "boolean") return data;
    // PGRST202 / 42883: the function does not exist yet (migration 0005 not run). Stop asking.
    if (error && (error.code === "PGRST202" || error.code === "42883")) rpcMissing = true;
    else if (error) console.error("ai_quota_take failed:", error.message);
  }
  return takeInMemory(bucket, limit);
}

/** The visitor's network address, as Vercel reports it. Vercel overwrites these headers, so they cannot be faked. */
export function clientAddress(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || req.headers.get("x-real-ip") || "unknown";
}

/** A one-way, daily-changing code for a visitor's address. The address itself is never stored. */
export function visitorKey(req: Request): string {
  const salt = process.env.AI_QUOTA_SALT || "forkmundo";
  return createHash("sha256").update(`${today()}|${salt}|${clientAddress(req)}`).digest("hex").slice(0, 32);
}
