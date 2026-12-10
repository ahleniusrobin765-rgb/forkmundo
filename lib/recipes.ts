import fs from "node:fs";
import path from "node:path";
import { categories, locales, type Category, type Locale } from "./i18n";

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
  | ({ qty: number | null; unit: Unit | null } & Record<Locale, string>)
  | { group: Record<Locale, string> };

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
};

export type Recipe = {
  id: string;
  published: string;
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
  locales: Record<Locale, RecipeLocaleContent>;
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

let cache: Recipe[] | null = null;

function load(): Recipe[] {
  if (cache) return cache;
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".json"));
  const recipes = files.map((file) => {
    const recipe = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8")) as Recipe;
    if (recipe.id + ".json" !== file) throw new Error(`Recipe id ${recipe.id} does not match file ${file}`);
    if (!categories.includes(recipe.category)) throw new Error(`Unknown category in ${file}`);
    for (const l of locales) {
      if (!recipe.locales[l]) throw new Error(`Missing locale ${l} in ${file}`);
    }
    return recipe;
  });
  recipes.sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : a.id.localeCompare(b.id)));
  cache = recipes;
  return recipes;
}

export function getAllRecipes(): Recipe[] {
  return load();
}

export function totalMinutes(r: Recipe): number {
  return r.prepMinutes + r.cookMinutes + (r.restMinutes ?? 0);
}

export function getRecipeBySlug(locale: Locale, slug: string): Recipe | undefined {
  return load().find((r) => r.locales[locale].slug === slug);
}

export function summarize(r: Recipe, locale: Locale): RecipeSummary {
  const c = r.locales[locale];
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

export function getSummaries(locale: Locale): RecipeSummary[] {
  return load().map((r) => summarize(r, locale));
}

export function localizeIngredients(r: Recipe, locale: Locale): LocalizedIngredient[] {
  return r.ingredients.map((ing) =>
    "group" in ing
      ? { kind: "group", name: ing.group[locale] }
      : { kind: "item", qty: ing.qty, unit: ing.unit, name: ing[locale] },
  );
}

export function relatedRecipes(r: Recipe, locale: Locale, count = 3): RecipeSummary[] {
  const others = load().filter((o) => o.id !== r.id);
  const same = others.filter((o) => o.category === r.category);
  const rest = others.filter((o) => o.category !== r.category);
  return [...same, ...rest].slice(0, count).map((o) => summarize(o, locale));
}
