import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { isLocale, type Locale } from "@/lib/i18n";
import type { Aisle } from "@/lib/shop";
import { SHOP_LIMITS, sortIntoAisles } from "@/lib/shop-ai";
import { takeBurst, takeQuota, visitorKey } from "@/lib/quota";

/**
 * Store sections for shopping-list lines: POST { locale, names: string[] } → { sections: { [name]: aisle } }.
 * The browser remembers the answers, and so does each server instance, so a name is usually sorted only once.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

const PER_MINUTE = 10;
const PER_DAY = 60;

/** name → section, per language, for this server instance. */
const memory = new Map<string, Aisle>();

const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail(400, "bad");
  }
  const locale = String(body.locale ?? "");
  if (!isLocale(locale) || !Array.isArray(body.names)) return fail(400, "bad");
  const names = [
    ...new Set(
      body.names
        .filter((n): n is string => typeof n === "string")
        .map((n) => n.replace(/\s+/g, " ").trim().slice(0, SHOP_LIMITS.name))
        .filter(Boolean),
    ),
  ].slice(0, SHOP_LIMITS.names);
  if (!names.length) return NextResponse.json({ sections: {} });

  const key = (n: string) => `${locale}|${n.toLocaleLowerCase()}`;
  const sections: Record<string, Aisle> = {};
  const missing: string[] = [];
  for (const n of names) {
    const hit = memory.get(key(n));
    if (hit) sections[n] = hit;
    else missing.push(n);
  }
  if (!missing.length) return NextResponse.json({ sections });
  if (!process.env.ANTHROPIC_API_KEY) return fail(503, "unavailable");

  const visitor = visitorKey(req);
  if (!takeBurst(`shopsort:${visitor}`, PER_MINUTE)) return fail(429, "busy");
  if (!(await takeQuota(`shopsort:${visitor}`, PER_DAY))) return fail(429, "limit");

  try {
    const found = await sortIntoAisles(locale as Locale, missing);
    for (const [n, a] of Object.entries(found)) {
      sections[n] = a;
      memory.set(key(n), a);
    }
    if (memory.size > 50000) memory.clear();
    return NextResponse.json({ sections }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return fail(429, "busy");
    console.error("shopping/sort:", err instanceof Error ? err.message : err);
    return fail(502, "failed");
  }
}
