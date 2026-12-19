import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { ADAPT_LIMITS, originalVersion, type AdaptRequest, type AdaptResponse } from "@/lib/adapt";
import { AiError } from "@/lib/ai";
import { requestUser } from "@/lib/auth-server";
import { isLocale } from "@/lib/i18n";
import { adaptRecipe, knownPresets, readBaseVersion } from "@/lib/kitchen-ai";
import { takeBurst, takeQuota, visitorKey } from "@/lib/quota";
import { getAnyRecipeById } from "@/lib/recipes";

/**
 * "Change this recipe with AI" for visitors: POST { recipeId, locale, presets, swap, remove, note, base? }.
 * The recipe always comes from the site (never from the browser); only the cook's own AI version
 * may be sent back as `base` to change it again. Answers with an AdaptResponse, or { error: code }.
 */
export const runtime = "nodejs";
/** Rewriting a recipe usually takes 15–40 seconds. */
export const maxDuration = 120;

/**
 * AI changes per day: a visitor who is not logged in gets 3 per network address,
 * a logged-in member 5 per account. Editors are not limited. At most 4 per minute for everyone.
 */
const PER_DAY_GUEST = 3;
const PER_DAY_MEMBER = 5;
const PER_MINUTE = 4;

/** "limitGuest": a visitor who is not logged in has used today's changes (logging in gives more). */
type ErrorCode = "bad" | "notFound" | "limit" | "limitGuest" | "busy" | "failed" | "unavailable";
const fail = (status: number, error: ErrorCode) => NextResponse.json({ error }, { status });

const names = (value: unknown): string[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value
            .filter((v): v is string => typeof v === "string")
            .map((v) => v.replace(/\s+/g, " ").trim().slice(0, ADAPT_LIMITS.name))
            .filter(Boolean),
        ),
      ].slice(0, ADAPT_LIMITS.picks)
    : [];

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return fail(503, "unavailable");

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail(400, "bad");
  }
  const locale = String(body.locale ?? "");
  const recipeId = String(body.recipeId ?? "");
  if (!isLocale(locale) || !recipeId) return fail(400, "bad");

  const request: AdaptRequest = {
    recipeId,
    locale,
    presets: knownPresets(body.presets),
    swap: names(body.swap),
    remove: names(body.remove),
    note: typeof body.note === "string" ? body.note.trim().slice(0, ADAPT_LIMITS.note) : "",
  };
  if (!request.presets.length && !request.swap.length && !request.remove.length && !request.note) return fail(400, "bad");

  const base = body.base ? readBaseVersion(body.base) : null;
  if (body.base && !base) return fail(400, "bad");

  const recipe = await getAnyRecipeById(recipeId);
  if (!recipe?.locales[locale]) return fail(404, "notFound");

  const user = await requestUser(req);
  if (user) {
    if (!takeBurst(`adapt-user:${user.id}`, PER_MINUTE)) return fail(429, "busy");
    if (user.role !== "editor" && !(await takeQuota(`adapt-user:${user.id}`, PER_DAY_MEMBER))) {
      return fail(429, "limit");
    }
  } else {
    const visitor = visitorKey(req);
    if (!takeBurst(`adapt:${visitor}`, PER_MINUTE)) return fail(429, "busy");
    if (!(await takeQuota(`adapt:${visitor}`, PER_DAY_GUEST))) return fail(429, "limitGuest");
  }

  try {
    const result = await adaptRecipe(originalVersion(recipe, locale), request, base);
    const response: AdaptResponse = result.applied
      ? { ok: true, recipe: result.recipe }
      : { ok: false, message: result.message };
    return NextResponse.json(response, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return fail(429, "busy");
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("recipe-ai: the Anthropic API key was rejected");
      return fail(503, "unavailable");
    }
    if (err instanceof Anthropic.APIError) {
      console.error("recipe-ai: Anthropic API error", err.status, err.message);
      return fail(err.status === 529 ? 503 : 502, err.status === 529 ? "busy" : "failed");
    }
    if (err instanceof AiError) {
      console.error("recipe-ai:", err.message);
      return fail(502, "failed");
    }
    console.error("recipe-ai:", err);
    return fail(500, "failed");
  }
}
