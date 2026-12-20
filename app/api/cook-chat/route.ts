import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { originalVersion } from "@/lib/adapt";
import { AiError } from "@/lib/ai";
import { requestUser } from "@/lib/auth-server";
import { COOK_LIMITS, type CookChatMessage, type CookChatResponse } from "@/lib/cook";
import { answerCookQuestion, type CookQuestion } from "@/lib/cook-ai";
import { isLocale } from "@/lib/i18n";
import { readBaseVersion } from "@/lib/kitchen-ai";
import { takeBurst, takeQuota, visitorKey } from "@/lib/quota";
import { getAnyRecipeById } from "@/lib/recipes";

/**
 * The cooking chat in cook mode: POST { recipeId, locale, step, servings, question, history?, image?, base? }.
 * The recipe comes from the site; only the cook's own AI version may be sent back as `base`.
 * `image` is a data: URL of a photo (JPEG, PNG or WebP). Answers { ok: true, answer } or { error: code }.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

/** Questions per day: 10 per network address when logged out, 40 per account when logged in. Editors are not limited. */
const PER_DAY_GUEST = 10;
const PER_DAY_MEMBER = 40;
const PER_MINUTE = 8;

type ErrorCode = "bad" | "notFound" | "limit" | "limitGuest" | "busy" | "failed" | "unavailable" | "photo";
const fail = (status: number, error: ErrorCode) => NextResponse.json({ error } satisfies CookChatResponse, { status });

function readHistory(value: unknown): CookChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (m): m is CookChatMessage =>
        Boolean(m) && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim() !== "",
    )
    .slice(-COOK_LIMITS.history)
    .map((m) => ({ role: m.role, text: m.text.trim().slice(0, COOK_LIMITS.historyText) }));
}

function readImage(value: unknown): CookQuestion["image"] | null | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || value.length > COOK_LIMITS.image + 40) return null;
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(value);
  if (!m) return null;
  return { mediaType: m[1] as "image/jpeg" | "image/png" | "image/webp", data: m[2] };
}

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
  const question = typeof body.question === "string" ? body.question.trim().slice(0, COOK_LIMITS.question) : "";
  const step = Number(body.step);
  const servings = Number(body.servings);
  if (!isLocale(locale) || !recipeId || !question || !Number.isInteger(step) || step < 0) return fail(400, "bad");

  const image = readImage(body.image);
  if (image === null) return fail(400, "photo");

  const base = body.base ? readBaseVersion(body.base) : null;
  if (body.base && !base) return fail(400, "bad");

  const recipe = await getAnyRecipeById(recipeId);
  if (!recipe?.locales[locale]) return fail(404, "notFound");
  const version = base ?? originalVersion(recipe, locale);
  if (step >= version.steps.length) return fail(400, "bad");

  const user = await requestUser(req);
  if (user) {
    if (!takeBurst(`cook-user:${user.id}`, PER_MINUTE)) return fail(429, "busy");
    if (user.role !== "editor" && !(await takeQuota(`cook-user:${user.id}`, PER_DAY_MEMBER))) return fail(429, "limit");
  } else {
    const visitor = visitorKey(req);
    if (!takeBurst(`cook:${visitor}`, PER_MINUTE)) return fail(429, "busy");
    if (!(await takeQuota(`cook:${visitor}`, PER_DAY_GUEST))) return fail(429, "limitGuest");
  }

  try {
    const answer = await answerCookQuestion({
      locale,
      recipe: version,
      step,
      servings: Number.isInteger(servings) && servings >= 1 && servings <= 100 ? servings : version.servings,
      question,
      history: readHistory(body.history),
      image,
    });
    return NextResponse.json({ ok: true, answer } satisfies CookChatResponse, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return fail(429, "busy");
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("cook-chat: the Anthropic API key was rejected");
      return fail(503, "unavailable");
    }
    if (err instanceof Anthropic.BadRequestError && image) {
      console.error("cook-chat: photo rejected", err.message);
      return fail(400, "photo");
    }
    if (err instanceof Anthropic.APIError) {
      console.error("cook-chat: Anthropic API error", err.status, err.message);
      return fail(err.status === 529 ? 503 : 502, err.status === 529 ? "busy" : "failed");
    }
    if (err instanceof AiError) {
      console.error("cook-chat:", err.message);
      return fail(502, "failed");
    }
    console.error("cook-chat:", err);
    return fail(500, "failed");
  }
}
