import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { AiError, editPost, editRecipe, translatePost, translateRecipe, type EnglishPost } from "@/lib/ai";
import { requestUser } from "@/lib/auth-server";
import type { DraftRecipe } from "@/lib/draft";
import { getAllRecipes } from "@/lib/recipes";

export const runtime = "nodejs";
/** Writing or translating a whole recipe can take a minute or two. */
export const maxDuration = 300;

type Body =
  | { mode: "edit"; draft: DraftRecipe; instruction: string }
  | { mode: "translate"; draft: DraftRecipe }
  | { mode: "edit-post"; post: EnglishPost; instruction: string }
  | { mode: "translate-post"; post: EnglishPost };

function englishPost(p: unknown): EnglishPost | null {
  if (!p || typeof p !== "object") return null;
  const o = p as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return { title: str(o.title), description: str(o.description), body: str(o.body) };
}

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return fail(503, "AI is not set up: ANTHROPIC_API_KEY is missing on the server.");
  const user = await requestUser(req);
  if (!user) return fail(401, "Please sign in again.");
  if (user.role !== "editor") return fail(403, "AI tools are for editors only.");

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return fail(400, "Bad request.");
  }
  try {
    if (body?.mode === "edit-post" || body?.mode === "translate-post") {
      const post = englishPost(body.post);
      if (!post) return fail(400, "Missing post.");
      if (body.mode === "translate-post") {
        if (!post.title.trim() || !post.body.trim()) return fail(400, "Write the English post first.");
        return NextResponse.json({ translation: await translatePost(post) });
      }
      const instruction = String(body.instruction ?? "").trim();
      if (!instruction) return fail(400, "Write what the AI should do.");
      if (instruction.length > 4000) return fail(400, "The instruction is too long.");
      const recipes = (await getAllRecipes())
        .filter((r) => r.locales.en)
        .map((r) => ({ id: r.id, title: r.locales.en!.title }));
      return NextResponse.json({ english: await editPost(post, instruction, recipes) });
    }
    if (!body?.draft || typeof body.draft !== "object") return fail(400, "Missing recipe.");
    if (body.mode === "edit") {
      const instruction = String(body.instruction ?? "").trim();
      if (!instruction) return fail(400, "Write what the AI should do.");
      if (instruction.length > 4000) return fail(400, "The instruction is too long.");
      return NextResponse.json({ english: await editRecipe(body.draft, instruction) });
    }
    if (body.mode === "translate") {
      if (!body.draft.locales?.en?.title) return fail(400, "Write the English recipe first.");
      return NextResponse.json({ translation: await translateRecipe(body.draft) });
    }
    return fail(400, "Unknown mode.");
  } catch (err) {
    if (err instanceof AiError) return fail(502, err.message);
    if (err instanceof Anthropic.AuthenticationError) return fail(503, "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY.");
    if (err instanceof Anthropic.RateLimitError) return fail(429, "Too many AI requests right now. Wait a minute and try again.");
    if (err instanceof Anthropic.APIError) {
      console.error("Anthropic API error", err.status, err.message);
      return fail(502, `The AI service returned an error (${err.status ?? "network"}). Try again.`);
    }
    console.error(err);
    return fail(500, "Something went wrong.");
  }
}
