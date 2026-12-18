import Anthropic from "@anthropic-ai/sdk";
import { revalidateTag, unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import { AiError } from "@/lib/ai";
import { drinkTag, getSavedPairing, savePairing } from "@/lib/drink-store";
import type { DrinkPairing } from "@/lib/drinks";
import { isLocale, type Locale } from "@/lib/i18n";
import { suggestDrinks } from "@/lib/kitchen-ai";
import { takeBurst, visitorKey } from "@/lib/quota";
import { getAnyRecipeById, recipeVersionKey } from "@/lib/recipes";

/**
 * Drink pairings for recipes without hand-written ones: GET /api/drinks?id=<recipe id>&locale=<lang>&v=<version>.
 * Written by the AI once per recipe, language and version, then saved in Supabase (table drink_pairings, see
 * lib/drink-store.ts) so every later visitor gets the same pairing, already in the page's HTML. Also kept in
 * the Next.js data cache and the CDN. Only real recipes can be asked for, so the number of AI calls is
 * bounded by the number of recipes. Answers { pairing } or { error: code }.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

/** New pairings written per server instance per day: a safety net, normally far from reached. */
const NEW_PER_DAY = 600;
let written = { day: "", count: 0 };

/** Requests for the same pairing that arrive while it is being written wait for the same answer. */
const inFlight = new Map<string, Promise<DrinkPairing>>();

const cachedPairing = unstable_cache(
  async (id: string, locale: Locale, version: string): Promise<DrinkPairing> => {
    const recipe = await getAnyRecipeById(id);
    if (!recipe?.locales[locale] || recipeVersionKey(recipe, locale) !== version) throw new AiError("stale");
    const day = new Date().toISOString().slice(0, 10);
    if (written.day !== day) written = { day, count: 0 };
    if (++written.count > NEW_PER_DAY) throw new AiError("busy");
    return suggestDrinks(recipe, locale);
  },
  ["drink-pairing-v1"],
  { revalidate: false, tags: ["drinks"] },
);

type ErrorCode = "bad" | "notFound" | "busy" | "failed" | "unavailable";
const fail = (status: number, error: ErrorCode) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const id = params.get("id") ?? "";
  const locale = params.get("locale") ?? "";
  if (!id || !isLocale(locale)) return fail(400, "bad");

  const recipe = await getAnyRecipeById(id);
  const content = recipe?.locales[locale];
  if (!recipe || !content) return fail(404, "notFound");

  const cacheHeaders = { "Cache-Control": "public, max-age=3600, s-maxage=604800, stale-while-revalidate=2592000" };
  if (content.drinks) return NextResponse.json({ pairing: content.drinks, ai: false }, { headers: cacheHeaders });
  if (!process.env.ANTHROPIC_API_KEY) return fail(503, "unavailable");
  if (!takeBurst(`drinks:${visitorKey(req)}`, 30)) return fail(429, "busy");

  const version = recipeVersionKey(recipe, locale);
  const key = `${id}|${locale}|${version}`;
  try {
    const saved = await getSavedPairing(id, locale, version);
    if (saved) return NextResponse.json({ pairing: saved, ai: true }, { headers: cacheHeaders });
    let pending = inFlight.get(key);
    if (!pending) {
      pending = cachedPairing(id, locale, version)
        .then(async (pairing) => {
          // Keep it for the next visitor and let the recipe page pick it up.
          if (await savePairing(id, locale, version, pairing)) revalidateTag(drinkTag(id));
          return pairing;
        })
        .finally(() => inFlight.delete(key));
      inFlight.set(key, pending);
    }
    const pairing = await pending;
    return NextResponse.json({ pairing, ai: true }, { headers: cacheHeaders });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return fail(429, "busy");
    if (err instanceof Anthropic.APIError) {
      console.error("drinks: Anthropic API error", err.status, err.message);
      return fail(err.status === 401 ? 503 : 502, err.status === 401 ? "unavailable" : "failed");
    }
    if (err instanceof AiError) return fail(err.message === "busy" ? 429 : 502, err.message === "busy" ? "busy" : "failed");
    console.error("drinks:", err);
    return fail(500, "failed");
  }
}
