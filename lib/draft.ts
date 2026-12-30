/**
 * Recipes written in the studio. Same shape as content/recipes/*.json, except that
 * translations may be missing while the recipe is a draft. Safe to import in the browser.
 */
import { categories, locales, type Category, type Locale } from "./i18n";
import type { Recipe, RecipeLocaleContent, Unit } from "./recipes";

export const units: Unit[] = ["g", "kg", "ml", "l", "tsp", "tbsp", "pc", "clove", "pinch", "can", "bunch", "slice"];
export const diets = ["vegetarian", "vegan", "glutenFree"] as const;
export type Diet = (typeof diets)[number];

export type DraftIngredient =
  | ({ qty: number | null; unit: Unit | null } & Partial<Record<Locale, string>>)
  | { group: Partial<Record<Locale, string>> };

export type DraftRecipe = Omit<Recipe, "ingredients" | "locales"> & {
  ingredients: DraftIngredient[];
  locales: Partial<Record<Locale, RecipeLocaleContent>>;
};

/** "pending": a member's recipe that waits for an editor's approval (migration 0008). */
export type RecipeStatus = "draft" | "pending" | "published";

export const statusLabels: Record<RecipeStatus, string> = {
  draft: "Draft",
  pending: "Waiting for approval",
  published: "Published",
};

export type StudioRecipeRow = {
  id: string;
  author_id: string;
  status: RecipeStatus;
  data: DraftRecipe;
  created_at: string;
  updated_at: string;
  /** Why an editor sent the recipe back, if one did. */
  review_note?: string | null;
};

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function emptyDraft(): DraftRecipe {
  return {
    id: "",
    published: today(),
    category: "vegetarian",
    diets: [],
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 4,
    hue: Math.floor(Math.random() * 360),
    nutrition: { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    ingredients: [{ qty: null, unit: null, en: "" }],
    locales: {
      en: { slug: "", title: "", description: "", intro: "", cuisine: "", keywords: [], steps: [""], tips: [] },
    },
  };
}

const nonEmpty = (s: unknown) => typeof s === "string" && s.trim().length > 0;

/** Problems that stop one language from being shown. Empty list = ready. */
export function localeProblems(d: DraftRecipe, l: Locale): string[] {
  const c = d.locales[l];
  const p: string[] = [];
  if (!c) return [`${l}: not written yet`];
  if (!nonEmpty(c.title)) p.push(`${l}: title is empty`);
  if (!nonEmpty(c.slug)) p.push(`${l}: slug is empty`);
  else if (c.slug !== slugify(c.slug)) p.push(`${l}: slug may only use a-z, 0-9 and dashes`);
  if (!nonEmpty(c.description)) p.push(`${l}: description is empty`);
  if (!nonEmpty(c.intro)) p.push(`${l}: intro is empty`);
  if (!c.steps.some(nonEmpty)) p.push(`${l}: no steps`);
  const missingNames = d.ingredients.filter((i) => ("group" in i ? !nonEmpty(i.group[l]) : !nonEmpty(i[l]))).length;
  if (missingNames) p.push(`${l}: ${missingNames} ingredient name(s) missing`);
  return p;
}

/** Languages that are completely written and will be shown on the site. */
export function readyLanguages(d: DraftRecipe): Locale[] {
  return locales.filter((l) => localeProblems(d, l).length === 0);
}

/**
 * Everything that must be true before a recipe can be published. English is required;
 * Spanish, French and German are optional and are shown only once they are complete.
 */
export function publishProblems(d: DraftRecipe): string[] {
  const p: string[] = [];
  if (!d.id || d.id !== slugify(d.id)) p.push("The recipe needs an English title (its id comes from it).");
  if (!categories.includes(d.category as Category)) p.push("Pick a category.");
  if (!d.ingredients.some((i) => !("group" in i))) p.push("Add at least one ingredient.");
  if (!(d.servings > 0)) p.push("Servings must be at least 1.");
  p.push(...localeProblems(d, "en"));
  return p;
}

/** Turns a draft into a Recipe with its complete languages, or returns null if it cannot be published. */
export function toRecipe(d: DraftRecipe): Recipe | null {
  if (publishProblems(d).length) return null;
  const clean = (s: string) => s.trim();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { translatedFrom, ...rest } = d as DraftRecipe & { translatedFrom?: string };
  const langs = readyLanguages(d);
  const recipe: Recipe = {
    ...rest,
    diets: d.diets?.length ? d.diets : undefined,
    restMinutes: d.restMinutes || undefined,
    ingredients: d.ingredients.map((i) =>
      "group" in i
        ? { group: Object.fromEntries(langs.map((l) => [l, clean(i.group[l]!)])) as Partial<Record<Locale, string>> }
        : ({
            qty: i.qty,
            unit: i.unit,
            ...Object.fromEntries(langs.map((l) => [l, clean(i[l]!)])),
          } as Recipe["ingredients"][number]),
    ),
    locales: Object.fromEntries(
      langs.map((l) => {
        const c = d.locales[l]!;
        return [l, { ...c, steps: c.steps.filter(nonEmpty), tips: c.tips.filter(nonEmpty) }];
      }),
    ) as Recipe["locales"],
  };
  return recipe;
}
