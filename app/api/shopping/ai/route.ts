import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { AiError } from "@/lib/ai";
import { isLocale, type Locale } from "@/lib/i18n";
import { SHOP_LIMITS, updateListWithAi, type ListItemIn } from "@/lib/shop-ai";
import { takeBurst, takeQuota, visitorKey } from "@/lib/quota";

/**
 * "Change the list with AI": POST { locale, text, items: [{ ref, name, amount, checked }] }.
 * Answers { ok: true, update } with what to add, change and remove, or { error: code }.
 * The list itself stays in the visitor's browser; the browser applies the answer.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

/** List updates per visitor (network address) per day, and per minute. Separate from recipe changes. */
const PER_DAY = 10;
const PER_MINUTE = 4;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return fail(503, "unavailable");
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail(400, "bad");
  }
  const locale = String(body.locale ?? "");
  const text = clip(body.text, SHOP_LIMITS.text);
  if (!isLocale(locale) || !text || !Array.isArray(body.items)) return fail(400, "bad");
  const items: ListItemIn[] = body.items
    .slice(0, SHOP_LIMITS.items)
    .map((i: Record<string, unknown>) => ({
      ref: clip(i?.ref, 120),
      name: clip(i?.name, SHOP_LIMITS.name),
      amount: clip(i?.amount, 40),
      checked: Boolean(i?.checked),
    }))
    .filter((i) => i.ref && i.name);

  const visitor = visitorKey(req);
  if (!takeBurst(`shopai:${visitor}`, PER_MINUTE)) return fail(429, "busy");
  if (!(await takeQuota(`shopai:${visitor}`, PER_DAY))) return fail(429, "limit");

  try {
    const update = await updateListWithAi(locale as Locale, items, text);
    const refs = new Set(items.map((i) => i.ref));
    return NextResponse.json(
      {
        ok: true,
        update: {
          understood: update.understood,
          clear: update.clear,
          remove: update.remove.filter((r) => refs.has(r)),
          change: update.change.filter((c) => refs.has(c.ref)).map((c) => ({ ...c, name: clip(c.name, 80), amount: clip(c.amount, 40) })),
          add: update.add.slice(0, 60).map((a) => ({ ...a, name: clip(a.name, 80), amount: clip(a.amount, 40) })).filter((a) => a.name),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return fail(429, "busy");
    if (err instanceof Anthropic.APIError) {
      console.error("shopping/ai: Anthropic API error", err.status, err.message);
      return fail(err.status === 529 ? 503 : 502, err.status === 529 ? "busy" : "failed");
    }
    if (err instanceof AiError) {
      console.error("shopping/ai:", err.message);
      return fail(502, "failed");
    }
    console.error("shopping/ai:", err);
    return fail(500, "failed");
  }
}
