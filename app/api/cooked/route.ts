import { revalidateTag } from "next/cache";
import { cookedTag, saveCooked, takeBack } from "@/lib/cooked";
import { COOKED_LIMITS, isKey } from "@/lib/cooked-entry";
import { isLocale } from "@/lib/i18n";
import { cleanJpeg } from "@/lib/jpeg";
import { takeBurst, takeQuota, visitorKey } from "@/lib/quota";
import { getRecipeById } from "@/lib/recipes";

export const runtime = "nodejs";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** One line of text without control characters, or null when nothing is left. */
function tidy(value: FormDataEntryValue | null, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.normalize("NFC").replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\s]+/gu, " ").trim();
  return text ? Array.from(text).slice(0, max).join("") : null;
}

/** POST /api/cooked (form data): a visitor's photo, stars and time for a recipe. An editor looks at it before it shows. */
export async function POST(req: Request) {
  const visitor = visitorKey(req);
  if (!takeBurst(`cooked:${visitor}`, 6)) return answer(429, { error: "limit" });
  if (Number(req.headers.get("content-length")) > COOKED_LIMITS.photo + 20_000) return answer(413, { error: "photo" });
  const form = await req.formData().catch(() => null);
  if (!form) return answer(400, { error: "failed" });

  const recipeId = form.get("recipe");
  const locale = form.get("locale");
  const key = form.get("key");
  const name = tidy(form.get("name"), COOKED_LIMITS.name);
  const comment = tidy(form.get("comment"), COOKED_LIMITS.comment);
  const stars = Number(form.get("stars"));
  const minutes = Number(form.get("minutes")) || null;
  if (
    typeof recipeId !== "string" ||
    typeof locale !== "string" ||
    !isLocale(locale) ||
    !isKey(key) ||
    !name ||
    !(Number.isInteger(stars) && stars >= 1 && stars <= 5) ||
    (minutes !== null && !(Number.isInteger(minutes) && minutes >= 1 && minutes <= COOKED_LIMITS.minutes))
  ) {
    return answer(400, { error: "failed" });
  }
  // People do not see this field, but programs that fill in every form do.
  if (form.get("website")) return answer(200, { ok: true, id: null });
  if (!(await getRecipeById(recipeId))) return answer(404, { error: "failed" });

  const file = form.get("photo");
  let photo: Uint8Array<ArrayBuffer> | null = null;
  if (file instanceof Blob && file.size) {
    const clean = file.size <= COOKED_LIMITS.photo ? cleanJpeg(new Uint8Array(await file.arrayBuffer())) : null;
    if (!clean || Math.min(clean.width, clean.height) < COOKED_LIMITS.smallest || Math.max(clean.width, clean.height) > COOKED_LIMITS.side) return answer(400, { error: "photo" });
    photo = clean.bytes;
  }

  if (!(await takeQuota(`cooked:${visitor}`, 12))) return answer(429, { error: "limit" });
  try {
    const keep = form.get("keep") === "1";
    const { id, replaced } = await saveCooked({ recipeId, locale, key, name, stars, minutes, comment }, photo ?? (keep ? "keep" : null));
    if (replaced) revalidateTag(cookedTag(recipeId));
    return answer(200, { ok: true, id });
  } catch (err) {
    console.error("cooked was not saved:", err);
    return answer(503, { error: "failed" });
  }
}

/** DELETE /api/cooked { recipe, key }: the visitor takes back their own entry. */
export async function DELETE(req: Request) {
  if (!takeBurst(`cooked:${visitorKey(req)}`, 12)) return answer(429, { error: "limit" });
  const body = (await req.json().catch(() => null)) as { recipe?: unknown; key?: unknown } | null;
  if (typeof body?.recipe !== "string" || !isKey(body.key)) return answer(400, { error: "failed" });
  try {
    if (await takeBack(body.recipe, body.key)) revalidateTag(cookedTag(body.recipe));
    return answer(200, { ok: true });
  } catch (err) {
    console.error("cooked was not taken back:", err);
    return answer(503, { error: "failed" });
  }
}
