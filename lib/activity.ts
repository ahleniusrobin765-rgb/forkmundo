/**
 * What visitors open, save and cook, counted for the "Popular this week" and "Most saved" lists (server only).
 *
 * Counts live in Supabase (supabase/migrations/0007_recipe_activity.sql) and are per recipe and day: no visitor
 * can be followed. A one-way code that changes every day only keeps one visitor from counting twice.
 * Until that migration has run, nothing is counted and the two lists stay hidden.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ActivityKind } from "./activity-kinds";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type RecipeActivity = {
  /** Points over the last 7 days: 1 for opening a recipe, 3 for cooking it, 5 for saving it. */
  week: number;
  /** Times the recipe has been saved, all time. */
  saves: number;
};

let writer: SupabaseClient | null = null;

/** Counts one visitor's action. Never throws; returns false when it could not be stored. */
export async function countActivity(recipeId: string, kind: ActivityKind, visitor: string): Promise<boolean> {
  if (!url || !anonKey) return false;
  writer ??= createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  const { error } = await writer.rpc("recipe_activity_add", { p_recipe: recipeId, p_kind: kind, p_visitor: visitor });
  // PGRST202 / 42883: the migration has not run yet.
  if (error && error.code !== "PGRST202" && error.code !== "42883") console.error("recipe_activity_add failed:", error.message);
  return !error;
}

/** Activity per recipe id. Empty until there is something to count. Never throws. */
export async function getActivity(): Promise<Map<string, RecipeActivity>> {
  const out = new Map<string, RecipeActivity>();
  if (!url || !anonKey) return out;
  const db = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 300 } } as RequestInit) },
  });
  const { data, error } = await db.rpc("recipe_activity_summary", {}, { get: true });
  if (error) {
    if (error.code !== "PGRST202" && error.code !== "42883") console.error("recipe_activity_summary failed:", error.message);
    return out;
  }
  for (const row of (data ?? []) as { recipe_id: string; week: number; saves: number }[]) {
    out.set(row.recipe_id, { week: Number(row.week) || 0, saves: Number(row.saves) || 0 });
  }
  return out;
}
