/**
 * "Learn to cook": a path of chapters with dishes that each train one thing, and a guide page per chapter about the
 * technique that people search for. The texts are in this folder, one file per language. Server only.
 */
import { sectionPath, locales, type Locale } from "../i18n";
import { getBrowsableRecipes, hasLanguage, summarize, type Recipe, type RecipeSummary } from "../recipes";
import { recipeHrefFor, type Alternates } from "../routes";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import type { ChapterId, Lesson, PathText, PathUi } from "./types";

const texts: Record<Locale, PathText> = { en, es, fr, de };
export const pathText = (locale: Locale): PathText => texts[locale];

/** When the guides were written, for their structured data and the sitemap. Change it when their text changes. */
export const GUIDES_UPDATED = "2027-01-02";

type Chapter = {
  id: ChapterId;
  /** Address of the guide. Changing one breaks links to it. */
  slug: Record<Locale, string>;
  /** [key of the lesson, recipe id], from easy to hard. The last one is the chapter's test. */
  dishes: [string, string][];
};

/** From easy to hard. The first chapter needs no stove, so that anyone can start there. */
export const chapters: Chapter[] = [
  {
    id: "knife",
    slug: { en: "how-to-dice-an-onion", es: "como-picar-cebolla", fr: "couper-un-oignon", de: "zwiebeln-wuerfeln" },
    dishes: [
      ["guacamole", "fresh-mexican-guacamole"],
      ["pico", "pico-de-gallo-fresh-mexican-tomato-salsa"],
      ["shirazi", "persian-shirazi-salad"],
      ["tabbouleh", "tabbouleh"],
    ],
  },
  {
    id: "eggs",
    slug: { en: "how-to-poach-an-egg", es: "como-hacer-huevos-poche", fr: "oeuf-poche", de: "eier-pochieren" },
    dishes: [
      ["omelette", "indian-masala-omelette"],
      ["menemen", "menemen-turkish-scrambled-eggs-with-tomatoes-and-peppers"],
      ["migas", "spanish-migas-with-fried-eggs-and-chorizo"],
      ["cilbir", "turkish-poached-eggs-with-garlic-yogurt-c-lb-r"],
    ],
  },
  {
    id: "pasta",
    slug: { en: "how-to-cook-pasta-al-dente", es: "como-cocer-pasta-al-dente", fr: "cuire-des-pates-al-dente", de: "nudeln-al-dente-kochen" },
    dishes: [
      ["tonno", "spaghetti-al-tonno-pasta-with-tuna-and-tomato"],
      ["aglio", "spaghetti-aglio-e-olio"],
      ["limone", "pasta-al-limone"],
      ["carbonara", "spaghetti-carbonara"],
    ],
  },
];

export const guideHref = (locale: Locale, c: Chapter): string => `${sectionPath(locale, "learn")}/${c.slug[locale]}`;
export const guideAlternates = (c: Chapter): Alternates => Object.fromEntries(locales.map((l) => [l, guideHref(l, c)])) as Alternates;
export const guideFor = (locale: Locale, slug: string): Chapter | null => chapters.find((c) => c.slug[locale] === slug) ?? null;

/** What the browser needs to know about a dish. `key` is what its progress is saved under, so never change one. */
export type PathDish = { key: string; href: string; image: string | null; time: number; exam: boolean } & Lesson;
export type PathChapter = { id: ChapterId; name: string; goal: string; bad: [string, string][]; guide: { href: string; title: string }; dishes: PathDish[] };
export type PathData = { chapters: PathChapter[]; ui: PathUi };

const recipesById = async (locale: Locale): Promise<Map<string, Recipe>> =>
  new Map((await getBrowsableRecipes()).filter((r) => hasLanguage(r, locale)).map((r) => [r.id, r]));

/** The path in one language. A dish whose recipe is gone is left out, and so is a chapter without dishes. */
export async function getPath(locale: Locale): Promise<PathData> {
  const t = pathText(locale);
  const recipes = await recipesById(locale);
  return {
    ui: t.ui,
    chapters: chapters.flatMap((c) => {
      const dishes = c.dishes.flatMap(([key, id], i): PathDish[] => {
        const recipe = recipes.get(id);
        if (!recipe) return [];
        const s = summarize(recipe, locale);
        return [{ key, href: recipeHrefFor(locale, s), image: s.image ?? null, time: s.totalMinutes, exam: i === c.dishes.length - 1, ...t.lessons[key] }];
      });
      const { name, goal, bad, guide } = t.chapters[c.id];
      return dishes.length ? [{ id: c.id, name, goal, bad, guide: { href: guideHref(locale, c), title: guide.title }, dishes }] : [];
    }),
  };
}

/** The recipes of one chapter, in order. */
export async function chapterRecipes(c: Chapter, locale: Locale): Promise<RecipeSummary[]> {
  const recipes = await recipesById(locale);
  return c.dishes.flatMap(([, id]) => recipes.get(id) ?? []).map((r) => summarize(r, locale));
}

const POACHED = new Set(["classic-eggs-benedict", "eggs-florentine-with-spinach-and-hollandaise"]);

/** From a recipe to the path, if it is on it, and to the guide that helps with it. */
export function pathLinks(recipe: Pick<Recipe, "id" | "category">, locale: Locale): { href: string; label: string }[] {
  const t = pathText(locale);
  const own = chapters.find((c) => c.dishes.some(([, id]) => id === recipe.id));
  // Noodles are in the pasta category too, but the guide is about Italian pasta.
  const isPasta = recipe.category === "pasta" && /pasta|spaghetti|penne|fettuccine|bucatini|orecchiette|trofie|busiate|lasagne|ziti/.test(recipe.id);
  const guide = own ?? chapters.find((c) => c.id === (isPasta ? "pasta" : POACHED.has(recipe.id) ? "eggs" : ""));
  return [
    ...(own ? [{ href: sectionPath(locale, "learn"), label: t.partOf.replace("{chapter}", t.chapters[own.id].name) }] : []),
    ...(guide ? [{ href: guideHref(locale, guide), label: t.chapters[guide.id].guide.title }] : []),
  ];
}
