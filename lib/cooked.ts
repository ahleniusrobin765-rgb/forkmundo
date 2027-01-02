/**
 * "Cooked for real": visitors' photos, stars and cooking times (supabase/migrations/0009_cooked.sql). Server only.
 *
 * Reading uses the public key, which only sees what an editor has approved, and is cached per recipe (tag
 * `cooked:<id>`) so recipe pages stay static. Writing needs SUPABASE_SERVICE_ROLE_KEY, so every entry has passed the
 * checks in app/api/cooked. Until the migration has run or the key is set, the recipe pages look as they did before.
 */
import { createHash, randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { dangerouslyDeleteBySrcImage } from "@vercel/functions";
import type { CookedEntry } from "./cooked-entry";
import type { Locale } from "./i18n";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const TABLE = "cooked";
const BUCKET = "cooked";
const FIELDS = "id, recipe_id, locale, name, stars, minutes, comment, photo, created_at";
/** PostgREST / Postgres codes for "the table is not there yet". */
const missing = (code?: string) => code === "PGRST205" || code === "42P01";
let tableMissing = false;

export const cookedTag = (recipeId: string) => `cooked:${recipeId}`;

type Row = {
  id: string;
  recipe_id: string;
  locale: Locale;
  name: string;
  stars: number;
  minutes: number | null;
  comment: string | null;
  photo: string | null;
  created_at: string;
};

const photoUrl = (file: string) => `${url}/storage/v1/object/public/${BUCKET}/${file}`;

const entryOf = (r: Row): CookedEntry => ({
  id: r.id,
  locale: r.locale,
  name: r.name,
  stars: r.stars,
  minutes: r.minutes,
  comment: r.comment,
  photo: r.photo && photoUrl(r.photo),
  date: r.created_at.slice(0, 10),
});

/** What visitors have cooked, newest first. Null while the feature is not switched on. Never throws. */
export async function getCooked(recipeId: string): Promise<CookedEntry[] | null> {
  if (!url || !anonKey || !serviceKey || tableMissing) return null;
  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 86400, tags: [cookedTag(recipeId)] } } as RequestInit),
      },
    });
    const { data, error } = await db.from(TABLE).select(FIELDS).eq("recipe_id", recipeId).order("created_at", { ascending: false }).limit(500);
    if (error) {
      if (missing(error.code)) tableMissing = true;
      else console.error("cooked read failed:", error.message);
      return null;
    }
    return (data as Row[]).map(entryOf);
  } catch (err) {
    console.error("cooked read failed:", err);
    return null;
  }
}

let service: SupabaseClient | null = null;
function writer(): SupabaseClient {
  if (!url || !serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  service ??= createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  return service;
}

/** The key never leaves the visitor's browser except to us, and is stored only as this code. */
const ownerOf = (key: string, recipeId: string) => createHash("sha256").update(`${key}:${recipeId}`).digest("hex");

async function removePhoto(photo: string | null | undefined) {
  if (!photo) return;
  const { error } = await writer().storage.from(BUCKET).remove([photo]);
  if (error) return console.error("cooked photo was not deleted:", error.message);
  // Gone means gone: Vercel would otherwise keep its resized copies for a month. Does nothing outside Vercel.
  await dangerouslyDeleteBySrcImage(photoUrl(photo), { revalidationDeadlineSeconds: 0 }).catch((err) => console.error("copies of a cooked photo were not deleted:", err));
}

export type NewEntry = { recipeId: string; locale: Locale; key: string; name: string; stars: number; minutes: number | null; comment: string | null };

/**
 * Saves an entry to be looked at. A second one from the same visitor for the same recipe takes the place of the
 * first, and "keep" lets it have the first one's photo.
 */
export async function saveCooked(entry: NewEntry, jpeg: Uint8Array<ArrayBuffer> | "keep" | null): Promise<{ id: string; replaced: boolean }> {
  const db = writer();
  const owner = ownerOf(entry.key, entry.recipeId);
  const { data: old, error: readError } = await db.from(TABLE).select("photo, approved").eq("recipe_id", entry.recipeId).eq("owner", owner).maybeSingle();
  if (readError) throw new Error(readError.message);

  let photo = jpeg === "keep" ? ((old?.photo as string | null | undefined) ?? null) : null;
  if (jpeg && jpeg !== "keep") {
    photo = `${randomUUID()}.jpg`;
    // Only next/image asks for the original, and it keeps what it gets. No other copy is left when a photo is taken back.
    const { error } = await db.storage.from(BUCKET).upload(photo, jpeg, { contentType: "image/jpeg", cacheControl: "0", upsert: false });
    if (error) throw new Error(error.message);
  }
  const { recipeId, locale, name, stars, minutes, comment } = entry;
  const { data, error } = await db
    .from(TABLE)
    .upsert({ recipe_id: recipeId, locale, name, stars, minutes, comment, photo, owner, approved: false, created_at: new Date().toISOString() }, { onConflict: "recipe_id,owner" })
    .select("id")
    .single();
  if (error) {
    if (photo !== old?.photo) await removePhoto(photo);
    throw new Error(error.message);
  }
  if (photo !== old?.photo) await removePhoto(old?.photo);
  return { id: data.id as string, replaced: Boolean(old?.approved) };
}

/** Deletes a visitor's own entry. True if there was one. */
export async function takeBack(recipeId: string, key: string): Promise<boolean> {
  const { data, error } = await writer().from(TABLE).delete().eq("recipe_id", recipeId).eq("owner", ownerOf(key, recipeId)).select("photo");
  if (error) throw new Error(error.message);
  for (const row of data) await removePhoto(row.photo as string | null);
  return data.length > 0;
}

export type ReviewEntry = CookedEntry & { recipeId: string; approved: boolean };

/** For editors: everything that waits, and the latest that is shown. */
export async function getForReview(): Promise<ReviewEntry[]> {
  const read = async (approved: boolean, limit: number) => {
    const { data, error } = await writer().from(TABLE).select(FIELDS).eq("approved", approved).order("created_at", { ascending: !approved }).limit(limit);
    if (error) {
      if (missing(error.code)) return [];
      throw new Error(error.message);
    }
    return (data as Row[]).map((r) => ({ ...entryOf(r), recipeId: r.recipe_id, approved }));
  };
  return (await Promise.all([read(false, 100), read(true, 40)])).flat();
}

/** Shows an entry on its recipe, or deletes it with its photo. Returns the recipe's id, or null if it is gone. */
export async function reviewCooked(id: string, show: boolean): Promise<string | null> {
  const table = writer().from(TABLE);
  const { data, error } = await (show ? table.update({ approved: true }) : table.delete()).eq("id", id).select("recipe_id, photo").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  if (!show) await removePhoto(data.photo as string | null);
  return data.recipe_id as string;
}
