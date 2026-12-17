/**
 * "Change this recipe with AI": a visitor's own version of a recipe, written by the AI on request.
 * Shared by the recipe page (browser) and /api/recipe-ai (server). Safe to import in the browser.
 */
import type { Locale } from "./i18n";
import type { Recipe, Unit } from "./recipes";

/** Quick changes offered as buttons. The server turns each id into an instruction (lib/kitchen-ai.ts). */
export const adaptPresets = [
  "vegetarian",
  "vegan",
  "glutenFree",
  "dairyFree",
  "spicier",
  "milder",
  "kids",
  "lighter",
  "moreProtein",
  "quicker",
  "fewerDishes",
] as const;
export type AdaptPreset = (typeof adaptPresets)[number];

export const ADAPT_LIMITS = {
  /** Characters in the free-text note. */
  note: 500,
  /** Ingredients that can be marked for swapping or removing. */
  picks: 25,
  /** Characters per ingredient name sent to the server. */
  name: 160,
} as const;

export type AdaptedIngredient =
  | { kind: "item"; qty: number | null; unit: Unit | null; name: string; changed: boolean }
  | { kind: "group"; name: string; changed: boolean };

export type AdaptedStep = { text: string; changed: boolean };

/** One version of a recipe in one language: the original or the visitor's AI version. */
export type RecipeVersion = {
  title: string;
  /** 2–3 sentences under the title. */
  intro: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  restMinutes: number;
  nutrition: Recipe["nutrition"];
  ingredients: AdaptedIngredient[];
  steps: AdaptedStep[];
  tips: string[];
};

/** What the AI returns: the new version plus a short note on what it changed. */
export type AdaptedRecipe = RecipeVersion & {
  /** One sentence to the cook on what changed. */
  summary: string;
  /** A few short points: the main changes and anything to check (labels, allergens). */
  changes: string[];
};

export type AdaptRequest = {
  recipeId: string;
  locale: Locale;
  presets: AdaptPreset[];
  /** Ingredient names to replace with something else. */
  swap: string[];
  /** Ingredient names to leave out. */
  remove: string[];
  /** Free text from the cook, in any language. */
  note: string;
  /** The cook's current AI version, when they change it again. Omitted to start from the original. */
  base?: RecipeVersion | null;
};

export type AdaptResponse =
  | { ok: true; recipe: AdaptedRecipe }
  /** The AI understood the request but could not or should not apply it; message says why. */
  | { ok: false; message: string };

/** Quick changes that make no sense for this recipe (it is already vegan, gluten-free, …). */
export function presetsToHide(diets: Recipe["diets"]): Set<AdaptPreset> {
  const hide = new Set<AdaptPreset>();
  const d = new Set(diets ?? []);
  if (d.has("vegan")) ["vegan", "vegetarian", "dairyFree"].forEach((p) => hide.add(p as AdaptPreset));
  if (d.has("vegetarian")) hide.add("vegetarian");
  if (d.has("glutenFree")) hide.add("glutenFree");
  return hide;
}

/** The original recipe as a RecipeVersion in one language. Only call it for a language the recipe has. */
export function originalVersion(r: Recipe, locale: Locale): RecipeVersion {
  const c = r.locales[locale]!;
  return {
    title: c.title,
    intro: c.intro,
    servings: r.servings,
    prepMinutes: r.prepMinutes,
    cookMinutes: r.cookMinutes,
    restMinutes: r.restMinutes ?? 0,
    nutrition: r.nutrition,
    ingredients: r.ingredients.map((ing) =>
      "group" in ing
        ? { kind: "group" as const, name: ing.group[locale] ?? "", changed: false }
        : { kind: "item" as const, qty: ing.qty, unit: ing.unit, name: ing[locale] ?? "", changed: false },
    ),
    steps: c.steps.map((text) => ({ text, changed: false })),
    tips: c.tips,
  };
}
