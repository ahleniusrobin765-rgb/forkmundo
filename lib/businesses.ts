/** The approved business pages, from supabase/migrations/0010_businesses.sql. Server only. */
import { cache as reactCache } from "react";
import { readBusiness, type Business } from "./business";
import { readImage } from "./profile";
import { dataTags, publicSupabase } from "./supabase";

export type ListedBusiness = Business & { username: string; avatar: string | null; banner: string | null };

type Row = { live: unknown; author: { username: string | null; avatar_url: string | null; banner_url: string | null } | null };

/**
 * All of them in one small, cached answer, because every page with recipes needs to know which cooks are businesses.
 * Empty when there are none, or before the migration has run.
 */
export const getBusinesses = reactCache(async (): Promise<ListedBusiness[]> => {
  const db = publicSupabase({ revalidate: 3600, tags: [dataTags.profiles] });
  if (!db) return [];
  const { data, error } = await db
    .from("businesses")
    .select("live, author:profiles!inner(username, avatar_url, banner_url)")
    .not("live", "is", null)
    .order("live_at", { ascending: false });
  if (error) {
    // PGRST205 / 42P01: the migration has not run yet.
    if (error.code !== "PGRST205" && error.code !== "42P01") console.error("Could not load businesses:", error.message);
    return [];
  }
  return (data as unknown as Row[]).flatMap((row) => {
    const live = readBusiness(row.live);
    if (!live?.name || !row.author?.username) return [];
    return [{ ...live, username: row.author.username, avatar: readImage(row.author.avatar_url), banner: readImage(row.author.banner_url) }];
  });
});

export const getBusiness = async (username: string): Promise<ListedBusiness | null> =>
  (await getBusinesses()).find((b) => b.username === username) ?? null;
