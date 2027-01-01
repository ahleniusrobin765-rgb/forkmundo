import { cache as reactCache } from "react";
import { locales, sections, type Locale } from "./i18n";
import { toPost, readingMinutes, type PostData, type PostLocaleContent } from "./post-draft";
import type { Author } from "./recipes";
import { sectionAlternates, type Alternates } from "./routes";
import { dataTags, publicSupabase } from "./supabase";

export type Post = PostData & { author: Author | null; updated: string };

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  published: string;
  hue: number;
  image?: string;
  minutes: number;
};

type ProfileRow = { username: string | null; display_name: string | null; role: "member" | "editor" };

/** Published blog posts from Supabase, newest first. Empty when Supabase or the posts table is missing. */
const loadPosts = reactCache(async (): Promise<Post[]> => {
  const db = publicSupabase({ revalidate: 3600, tags: [dataTags.posts] });
  if (!db) return [];
  const { data, error } = await db
    .from("posts")
    .select("id, data, updated_at, author:profiles!inner(username, display_name, role)")
    .eq("status", "published");
  if (error) {
    console.error("Could not load blog posts:", error.message);
    return [];
  }
  const out: Post[] = [];
  for (const row of (data ?? []) as unknown as { id: string; data: PostData; updated_at: string; author: ProfileRow }[]) {
    // Only editors can write posts (row level security), but check again before showing anything.
    if (row.author.role !== "editor") continue;
    const post = toPost({ ...row.data, id: row.id });
    if (!post) continue;
    const a = row.author;
    out.push({
      ...post,
      updated: row.updated_at.slice(0, 10),
      author: a.username ? { username: a.username, displayName: a.display_name || a.username, role: a.role } : null,
    });
  }
  return out.sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : a.id.localeCompare(b.id)));
});

export async function getAllPosts(): Promise<Post[]> {
  return loadPosts();
}

export async function getPosts(locale: Locale): Promise<Post[]> {
  return (await loadPosts()).filter((p) => p.locales[locale]);
}

export async function getPostBySlug(locale: Locale, slug: string): Promise<Post | undefined> {
  return (await loadPosts()).find((p) => p.locales[locale]?.slug === slug);
}

export function postSummary(p: Post, locale: Locale): PostSummary {
  const c = p.locales[locale] as PostLocaleContent;
  return {
    id: p.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    published: p.published,
    hue: p.hue,
    image: p.image,
    minutes: readingMinutes(c.body),
  };
}

export function postHref(locale: Locale, slug: string): string {
  return `/${locale}/${sections.blog[locale]}/${slug}`;
}

/** URL of the post per language it is written in. */
export function postAlternates(p: Pick<PostData, "locales">): Partial<Record<Locale, string>> {
  return Object.fromEntries(locales.filter((l) => p.locales[l]).map((l) => [l, postHref(l, p.locales[l]!.slug)]));
}

/** The blog list in the languages that have at least one post (plus `current`, for its canonical). */
export async function blogAlternates(current?: Locale): Promise<Alternates> {
  const posts = await loadPosts();
  const all = sectionAlternates("blog");
  return Object.fromEntries(
    locales.filter((l) => l === current || posts.some((p) => p.locales[l])).map((l) => [l, all[l]!]),
  ) as Alternates;
}
