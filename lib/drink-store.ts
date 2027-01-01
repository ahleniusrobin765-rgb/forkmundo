/**
 * Saved AI drink pairings (server only): the first visitor's pairing for a recipe, language and version is
 * kept in Supabase (supabase/migrations/0006_drink_pairings.sql) and shown to everyone after them.
 *
 * Reading uses the public key, cached per recipe (tag `drinks:<id>`) so recipe pages stay static.
 * Writing needs SUPABASE_SERVICE_ROLE_KEY, so nobody but the server can put text on a recipe page.
 * Until the migration has run or the key is set, both quietly do nothing and the site works as before.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { readPairing, type DrinkPairing } from "./drinks";
import type { Locale } from "./i18n";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const TABLE = "drink_pairings";
/** PostgREST / Postgres codes for "the table is not there yet". */
const missing = (code?: string) => code === "PGRST205" || code === "42P01";
let tableMissing = false;

export const drinkTag = (recipeId: string) => `drinks:${recipeId}`;

/** The saved pairing for this recipe version, or null. Never throws. */
export async function getSavedPairing(recipeId: string, locale: Locale, version: string): Promise<DrinkPairing | null> {
  if (!url || !anonKey || tableMissing) return null;
  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 86400, tags: [drinkTag(recipeId)] } } as RequestInit),
      },
    });
    const { data, error } = await db
      .from(TABLE)
      .select("pairing")
      .eq("recipe_id", recipeId)
      .eq("locale", locale)
      .eq("version", version)
      .maybeSingle();
    if (error) {
      if (missing(error.code)) tableMissing = true;
      else console.error("drink_pairings read failed:", error.message);
      return null;
    }
    return data ? readPairing(data.pairing) : null;
  } catch (err) {
    console.error("drink_pairings read failed:", err);
    return null;
  }
}

let writer: SupabaseClient | null = null;

/** Saves a pairing; the first one saved for a recipe version wins. Returns true if it is stored. Never throws. */
export async function savePairing(recipeId: string, locale: Locale, version: string, pairing: DrinkPairing): Promise<boolean> {
  if (!url || !serviceKey || tableMissing) return false;
  try {
    writer ??= createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const { error } = await writer
      .from(TABLE)
      .upsert({ recipe_id: recipeId, locale, version, pairing }, { onConflict: "recipe_id,locale,version", ignoreDuplicates: true });
    if (error) {
      if (missing(error.code)) tableMissing = true;
      else console.error("drink_pairings write failed:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("drink_pairings write failed:", err);
    return false;
  }
}
