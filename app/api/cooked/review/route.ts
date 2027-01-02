import { revalidateTag } from "next/cache";
import { requestUser } from "@/lib/auth-server";
import { cookedTag, getForReview, reviewCooked } from "@/lib/cooked";
import { getRecipeById } from "@/lib/recipes";
import { recipeHrefFor } from "@/lib/routes";

export const runtime = "nodejs";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** GET /api/cooked/review: for editors, what visitors have sent in and what is shown, with the recipe it belongs to. */
export async function GET(req: Request) {
  if ((await requestUser(req))?.role !== "editor") return answer(403, { error: "Only editors can see this." });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return answer(200, { entries: [] });
  try {
    const entries = await Promise.all(
      (await getForReview()).map(async (e) => {
        const recipe = await getRecipeById(e.recipeId);
        const own = recipe?.locales[e.locale];
        return { ...e, recipe: { title: own?.title ?? e.recipeId, href: own ? recipeHrefFor(e.locale, own) : null } };
      }),
    );
    return answer(200, { entries });
  } catch (err) {
    console.error("cooked could not be read:", err);
    return answer(503, { error: "The photos could not be read right now." });
  }
}

/** POST /api/cooked/review { id, show }: shows an entry on its recipe, or deletes it with its photo. */
export async function POST(req: Request) {
  if ((await requestUser(req))?.role !== "editor") return answer(403, { error: "Only editors can do this." });
  const body = (await req.json().catch(() => null)) as { id?: unknown; show?: unknown } | null;
  if (typeof body?.id !== "string" || !/^[0-9a-f-]{36}$/.test(body.id) || typeof body.show !== "boolean") return answer(400, { error: "Something is missing." });
  try {
    const recipeId = await reviewCooked(body.id, body.show);
    if (!recipeId) return answer(404, { error: "It is gone: the visitor has taken it back." });
    revalidateTag(cookedTag(recipeId));
    return answer(200, { ok: true });
  } catch (err) {
    console.error("cooked was not reviewed:", err);
    return answer(503, { error: "That did not work. Try again." });
  }
}
