import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cache as reactCache } from "react";
import { getBusiness, getBusinesses, type ListedBusiness } from "./businesses";
import { placeOf } from "./countries";
import { toRecipe, type DraftRecipe } from "./draft";
import type { DrinkPairing } from "./drinks";
import { categories, locales, type Category, type Locale } from "./i18n";
import { readImage, readLinks, type ProfileLink } from "./profile";
import { dataTags, publicSupabase } from "./supabase";

export type Unit =
  | "g"
  | "kg"
  | "ml"
  | "l"
  | "tsp"
  | "tbsp"
  | "pc"
  | "clove"
  | "pinch"
  | "can"
  | "bunch"
  | "slice";

/** A line in the ingredient list: either an ingredient or a group heading. */
export type RawIngredient =
  | ({ qty: number | null; unit: Unit | null } & Partial<Record<Locale, string>>)
  | { group: Partial<Record<Locale, string>> };

export type RecipeLocaleContent = {
  slug: string;
  title: string;
  /** One sentence for meta description and cards (max ~155 chars). */
  description: string;
  /** 2–3 sentence intro shown above the recipe. */
  intro: string;
  cuisine: string;
  keywords: string[];
  /** Steps may contain {{t:200}} (oven temp °C) and {{cm:23}} (pan size) tokens. */
  steps: string[];
  tips: string[];
  /** Optional hand-written drink pairings. Without them the recipe page asks the AI (see lib/drinks.ts). */
  drinks?: DrinkPairing;
};

export type Recipe = {
  id: string;
  published: string;
  /** The day a studio recipe was last changed. */
  updated?: string;
  category: Category;
  diets?: ("vegetarian" | "vegan" | "glutenFree")[];
  quick?: boolean;
  prepMinutes: number;
  cookMinutes: number;
  /** Optional extra waiting time (chilling, soaking, resting) in minutes. */
  restMinutes?: number;
  servings: number;
  /** Hue (0–360) used for the placeholder artwork until a photo exists. */
  hue: number;
  image?: string;
  nutrition: { kcal: number; protein: number; carbs: number; fat: number };
  ingredients: RawIngredient[];
  /**
   * The recipe's text per language. House recipes have all four; studio recipes may have only some.
   * A recipe is shown only in the languages it has (see recipeLanguages).
   */
  locales: Partial<Record<Locale, RecipeLocaleContent>>;
  /** Set for recipes written by a cook in the studio (not for the house recipes in content/). */
  author?: Author;
  /**
   * False for recipes by cooks who are not editors: they are reachable from the cook's profile,
   * but are not listed on the site, not in the sitemap and not indexed.
   */
  listed?: boolean;
};

export type Author = { username: string; displayName: string; role: "member" | "editor"; avatar?: string | null;
  /** True when an editor has approved the account's business page. */
  business?: boolean;
};

export type CookProfile = Omit<Author, "business"> & { bio: string | null; banner: string | null; links: ProfileLink[];
  joined: string | null;
  /** The approved business page, if there is one. Its name and text replace the profile's own. */
  business: ListedBusiness | null;
};

export type LocalizedIngredient =
  | { kind: "item"; qty: number | null; unit: Unit | null; name: string }
  | { kind: "group"; name: string };

export type RecipeSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: Category;
  totalMinutes: number;
  hue: number;
  image?: string;
  quick: boolean;
  published: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content", "recipes");

let fileCache: Recipe[] | null = null;

function loadFiles(): Recipe[] {
  if (fileCache) return fileCache;
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".json"));
  fileCache = files.map((file) => {
    const recipe = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8")) as Recipe;
    if (recipe.id + ".json" !== file) throw new Error(`Recipe id ${recipe.id} does not match file ${file}`);
    if (!categories.includes(recipe.category)) throw new Error(`Unknown category in ${file}`);
    for (const l of locales) {
      if (!recipe.locales[l]) throw new Error(`Missing locale ${l} in ${file}`);
    }
    return recipe;
  });
  return fileCache;
}

/** The languages a recipe is available in, in site order. */
export function recipeLanguages(r: Pick<Recipe, "locales">): Locale[] {
  return locales.filter((l) => r.locales[l]);
}

export function hasLanguage(r: Pick<Recipe, "locales">, l: Locale): boolean {
  return Boolean(r.locales[l]);
}

type ProfileRow = {
  username: string | null;
  display_name: string | null;
  role: "member" | "editor";
  bio?: string | null;
  avatar_url?: string | null;
  banner_url?: string | null;
  links?: unknown;
  created_at?: string | null;
};

function toAuthor(p: ProfileRow): Author | null {
  if (!p.username) return null;
  return { username: p.username, displayName: p.display_name || p.username, role: p.role, avatar: readImage(p.avatar_url) };
}

/** True when the profile picture/banner/links columns (migration 0003) are not in the database yet. */
const missingColumn = (e: { message?: string; code?: string } | null) =>
  Boolean(e && (e.code === "42703" || e.code === "PGRST204" || /column .* does not exist/i.test(e.message ?? "")));

/** The list of recipes is asked for this often, in seconds. It is small; publishing also refreshes it at once. */
const INDEX_SECONDS = 900;
/** Rows Supabase gives at most per answer. */
const INDEX_PAGE = 1000;
/**
 * Recipes fetched per request. Next.js does not cache an answer over 2 MB, and without the cache every page and
 * API call would download them again; 25 recipes are about 0.35 MB.
 */
const DATA_CHUNK = 25;
const YEAR = 60 * 60 * 24 * 365;

type IndexRow = { id: string; updated_at: string; author: ProfileRow };

/** Id, last change and cook of every published studio recipe, oldest first. Null when it could not be read. */
async function loadIndex(): Promise<IndexRow[] | null> {
  const db = publicSupabase({ revalidate: INDEX_SECONDS, tags: [dataTags.recipes] });
  if (!db) return null;
  const page = (cols: string, from: number) =>
    db
      .from("recipes")
      .select(`id, updated_at, author:profiles!inner(${cols})`)
      .eq("status", "published")
      .order("created_at")
      .order("id")
      .range(from, from + INDEX_PAGE - 1);
  const rows: IndexRow[] = [];
  let cols = "username, display_name, role, avatar_url";
  for (;;) {
    let { data, error } = await page(cols, rows.length);
    if (missingColumn(error) && cols.includes("avatar_url")) {
      cols = "username, display_name, role";
      ({ data, error } = await page(cols, rows.length));
    }
    if (error) {
      console.error("Could not load the list of studio recipes:", error.message);
      return null;
    }
    rows.push(...((data ?? []) as unknown as IndexRow[]));
    if ((data?.length ?? 0) < INDEX_PAGE) return rows;
  }
}

/**
 * The content of these recipes. The cache key holds when each of them was last changed, so the answer is kept until
 * one of them changes, and then only this group is downloaded again. It has no cache tag on purpose.
 */
async function loadContent(rows: IndexRow[]): Promise<{ id: string; data: DraftRecipe }[] | null> {
  const version = createHash("sha256")
    .update(JSON.stringify(rows.map((r) => [r.id, r.updated_at])))
    .digest("hex")
    .slice(0, 16);
  const db = publicSupabase({ revalidate: YEAR, headers: { "x-content-version": version } });
  if (!db) return null;
  const { data, error } = await db
    .from("recipes")
    .select("id, data")
    .in("id", rows.map((r) => r.id));
  if (error) {
    console.error("Could not load studio recipes:", error.message);
    return null;
  }
  return data as { id: string; data: DraftRecipe }[];
}

/**
 * Published studio recipes from Supabase. Empty when Supabase is not configured or unreachable.
 * All recipes together are several MB and every page needs them, so first comes a small list of what there is and
 * then only the recipes that have changed since last time (see loadContent).
 */
const loadStudio = reactCache(async (): Promise<Recipe[]> => {
  const [index, businesses] = await Promise.all([loadIndex(), getBusinesses()]);
  if (!index) return [];
  const businessNames = new Map(businesses.map((b) => [b.username, b.name]));
  const chunks: IndexRow[][] = [];
  for (let i = 0; i < index.length; i += DATA_CHUNK) chunks.push(index.slice(i, i + DATA_CHUNK));
  const loaded = await Promise.all(chunks.map(loadContent));
  const content = new Map<string, DraftRecipe>();
  for (const part of loaded) {
    if (!part) return [];
    for (const row of part) content.set(row.id, row.data);
  }
  const out: Recipe[] = [];
  for (const row of index) {
    const data = content.get(row.id);
    const author = toAuthor(row.author);
    const recipe = data && toRecipe({ ...data, id: row.id });
    if (!author || !recipe) continue;
    // A business goes by the name an editor approved, not by what its profile says today.
    const business = businessNames.get(author.username);
    if (business) Object.assign(author, { displayName: business, business: true });
    out.push({ ...recipe, updated: row.updated_at.slice(0, 10), author, listed: author.role === "editor" });
  }
  return out;
});

function byNewest(a: Recipe, b: Recipe) {
  return a.published < b.published ? 1 : a.published > b.published ? -1 : a.id.localeCompare(b.id);
}

/** House recipes plus published studio recipes. Studio recipes never replace a house recipe. */
const loadAll = reactCache(async (): Promise<Recipe[]> => {
  const files = loadFiles();
  const taken = new Set(files.map((r) => r.id));
  const slugs = new Set(files.flatMap((r) => recipeLanguages(r).map((l) => `${l}/${r.locales[l]!.slug}`)));
  const merged = [...files];
  for (const r of await loadStudio()) {
    const keys = recipeLanguages(r).map((l) => `${l}/${r.locales[l]!.slug}`);
    if (taken.has(r.id) || keys.some((k) => slugs.has(k))) continue;
    taken.add(r.id);
    keys.forEach((k) => slugs.add(k));
    merged.push(r);
  }
  return merged.sort(byNewest);
});

/** Every recipe that is listed on the site (house recipes and editors' recipes). */
export async function getAllRecipes(): Promise<Recipe[]> {
  return (await loadAll()).filter((r) => r.listed !== false);
}

/**
 * The recipes shown in lists: home, explore, all recipes, search and "You might also like". A recipe without a
 * photo is left out until it gets one; its own page still works. With no photos at all (a preview without a
 * database) everything is shown.
 */
export async function getBrowsableRecipes(): Promise<Recipe[]> {
  const all = await getAllRecipes();
  const withPhoto = all.filter((r) => r.image);
  return withPhoto.length ? withPhoto : all;
}

export async function getRecipeBySlug(locale: Locale, slug: string): Promise<Recipe | undefined> {
  return (await loadAll()).find((r) => r.locales[locale]?.slug === slug);
}

/** Any published recipe by its id, listed or not (cooks' unlisted recipes have pages too). */
export async function getAnyRecipeById(id: string): Promise<Recipe | undefined> {
  return (await loadAll()).find((r) => r.id === id);
}

/**
 * A short fingerprint of one language of a recipe. It changes whenever the text or ingredients change,
 * so anything cached for the recipe (AI drink pairings, a visitor's own AI version) is redone.
 */
export function recipeVersionKey(r: Recipe, locale: Locale): string {
  const c = r.locales[locale];
  const data = JSON.stringify([r.id, r.servings, r.ingredients, c?.title, c?.steps]);
  return createHash("sha256").update(data).digest("hex").slice(0, 12);
}

/** A listed recipe by its id (the English slug), e.g. for recipe cards inside blog posts. */
export async function getRecipeById(id: string): Promise<Recipe | undefined> {
  return (await getAllRecipes()).find((r) => r.id === id);
}

export async function getRecipesByAuthor(username: string, locale: Locale): Promise<Recipe[]> {
  return (await loadAll()).filter((r) => r.author?.username === username && hasLanguage(r, locale));
}

export async function getCook(username: string): Promise<CookProfile | null> {
  const db = publicSupabase({ revalidate: 3600, tags: [dataTags.profiles] });
  if (!db) return null;
  const query = (cols: string) => db.from("profiles").select(cols).eq("username", username).maybeSingle();
  let { data, error } = await query("username, display_name, role, bio, avatar_url, banner_url, links, created_at");
  if (missingColumn(error)) ({ data, error } = await query("username, display_name, role, bio, created_at"));
  if (!data) return null;
  const row = data as unknown as ProfileRow;
  const author = toAuthor(row);
  if (!author) return null;
  const business = await getBusiness(author.username);
  return {
    ...author,
    displayName: business?.name ?? author.displayName,
    bio: business?.about ?? row.bio ?? null,
    banner: readImage(row.banner_url),
    links: readLinks(row.links),
    joined: row.created_at ?? null,
    business,
  };
}

/** Cooks with at least one published recipe. */
export async function getCooks(): Promise<(Author & { count: number; photos: string[] })[]> {
  const counts = new Map<string, Author & { count: number; photos: string[] }>();
  for (const r of await loadAll()) {
    if (!r.author) continue;
    const c = counts.get(r.author.username) ?? { ...r.author, count: 0, photos: [] };
    c.count += 1;
    if (r.image && c.photos.length < 3) c.photos.push(r.image);
    counts.set(r.author.username, c);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.displayName.localeCompare(b.displayName));
}

export function totalMinutes(r: Recipe): number {
  return r.prepMinutes + r.cookMinutes + (r.restMinutes ?? 0);
}

/** The latest day any of these recipes was changed (YYYY-MM-DD). */
export function lastUpdated(recipes: Recipe[]): string | undefined {
  return recipes.map((r) => r.updated ?? r.published).sort().at(-1);
}

/** Card data for one language. Only call it for a language the recipe has. */
export function summarize(r: Recipe, locale: Locale): RecipeSummary {
  const c = r.locales[locale]!;
  return {
    id: r.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    category: r.category,
    totalMinutes: totalMinutes(r),
    hue: r.hue,
    image: r.image,
    quick: r.quick ?? totalMinutes(r) <= 30,
    published: r.published,
  };
}

export async function getSummaries(
  locale: Locale,
  { withoutPhoto = false }: { withoutPhoto?: boolean } = {},
): Promise<RecipeSummary[]> {
  return (await (withoutPhoto ? getAllRecipes() : getBrowsableRecipes())).filter((r) => hasLanguage(r, locale)).map((r) => summarize(r, locale));
}

export function localizeIngredients(r: Recipe, locale: Locale): LocalizedIngredient[] {
  return r.ingredients.map((ing) =>
    "group" in ing
      ? { kind: "group", name: ing.group[locale] ?? "" }
      : { kind: "item", qty: ing.qty, unit: ing.unit, name: ing[locale] ?? "" },
  );
}

const STOP = new Set(["with", "and", "the", "recipe", "easy", "from", "style", "homemade", "dish", "dinner"]);
const topicWords = (r: Recipe) => {
  const c = r.locales.en;
  const text = c ? `${c.title} ${c.keywords.join(" ")}`.toLowerCase() : "";
  return new Set((text.match(/[a-z]{4,}/g) ?? []).filter((w) => !STOP.has(w)));
};

/** Settles ties the same way every time, but differently for each recipe, so the links are spread out. */
const tieBreak = (a: string, b: string) => createHash("md5").update(`${a} ${b}`).digest("hex");

/** The recipes most like this one: same country, same category and words in common. */
export async function relatedRecipes(r: Recipe, locale: Locale, count = 8): Promise<RecipeSummary[]> {
  const others = (await getBrowsableRecipes()).filter((o) => o.id !== r.id && hasLanguage(o, locale));
  const place = placeOf(r.locales.en?.cuisine ?? "");
  const words = topicWords(r);
  const score = (o: Recipe) => {
    const p = placeOf(o.locales.en?.cuisine ?? "");
    const shared = [...topicWords(o)].filter((w) => words.has(w)).length;
    return (
      (o.category === r.category ? 3 : 0) +
      (place.country && p.country === place.country ? 3 : place.region && p.region === place.region ? 1 : 0) +
      Math.min(shared, 3)
    );
  };
  return others
    .map((o) => ({ o, score: score(o), tie: tieBreak(r.id, o.id) }))
    .sort((a, b) => b.score - a.score || a.tie.localeCompare(b.tie))
    .slice(0, count)
    .map(({ o }) => summarize(o, locale));
}

/** Ids and per-language slugs used by the house recipes in content/recipes. */
export function getHouseRecipeKeys(): { ids: string[]; slugs: Record<Locale, string[]> } {
  const files = loadFiles();
  return {
    ids: files.map((r) => r.id),
    slugs: Object.fromEntries(locales.map((l) => [l, files.map((r) => r.locales[l]!.slug)])) as Record<Locale, string[]>,
  };
}
