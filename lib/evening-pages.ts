/** The dinner party menus as pages: which of them can be served, where they are and what the browser needs. Server only. */
import type { PosterProps } from "@/components/tools/Poster";
import { countries } from "./countries";
import { art } from "./evening-art";
import { evenings, type Evening } from "./evenings";
import { getDict, locales, sectionPath, type Locale } from "./i18n";
import { eveningsDict } from "./i18n-evenings";
import type { KitchenData } from "./kitchen/cook";
import { kitchenOf } from "./kitchen/data";
import { getBrowsableRecipes, hasLanguage, type Recipe } from "./recipes";
import { recipeHrefFor, type Alternates } from "./routes";
import { renderStepTokens } from "./units";

export type ServedEvening = { evening: Evening; recipes: Recipe[] };

/** The menus whose three recipes are all published, with a photo, in this language. */
export async function getEvenings(locale: Locale): Promise<ServedEvening[]> {
  const all = new Map((await getBrowsableRecipes()).map((r) => [r.id, r]));
  return evenings.flatMap((evening) => {
    const recipes = evening.courses.flatMap((c) => all.get(c.recipe) ?? []).filter((r) => r.image && hasLanguage(r, locale));
    return recipes.length === evening.courses.length ? [{ evening, recipes }] : [];
  });
}

export async function getEvening(locale: Locale, slug: string): Promise<ServedEvening | null> {
  return (await getEvenings(locale)).find(({ evening }) => evening.slug[locale] === slug) ?? null;
}

export const eveningHref = (locale: Locale, e: Evening): string => `${sectionPath(locale, "evenings")}/${e.slug[locale]}`;

export async function eveningAlternates(e: Evening): Promise<Alternates> {
  const found = await Promise.all(locales.map(async (l) => ((await getEvenings(l)).some(({ evening }) => evening.id === e.id) ? [[l, eveningHref(l, e)]] : [])));
  return Object.fromEntries(found.flat()) as Alternates;
}

/** The menu that a recipe is part of. */
export async function eveningWith(recipe: Pick<Recipe, "id">, locale: Locale): Promise<Evening | null> {
  return (await getEvenings(locale)).find(({ evening }) => evening.courses.some((c) => c.recipe === recipe.id))?.evening ?? null;
}

export const dishNames = (e: Evening, locale: Locale): string[] => e.courses.map((c) => c.name[locale]);

export const countryName = (e: Evening, locale: Locale): string => countries.find((c) => c.id === e.id)?.name[locale] ?? "";

export function posterOf(locale: Locale, e: Evening): PosterProps {
  const { city, pattern } = art[e.city];
  return {
    href: eveningHref(locale, e),
    city: eveningsDict(locale).evenings[e.id].city,
    country: countryName(e, locale),
    dishes: dishNames(e, locale),
    sky: e.look.sky,
    art: city.src,
    pattern: pattern.src,
  };
}

/** What a step of the plan looks like to the browser. */
export type EveningStep = {
  course: number;
  /** Minutes from the first course. Null: the day before. */
  at: number | null;
  work: number;
  alone: number;
  text: string;
  /** What the recipe itself says about it, and where. */
  words: string[];
  href: string | null;
};

export type EveningCourse = { id: string; name: string; title: string; href: string; image: string; serve: number; whole: boolean };

export type EveningData = {
  id: string;
  title: string;
  /** When people sit down in this language, in minutes after midnight. */
  dinner: number;
  courses: EveningCourse[];
  steps: EveningStep[];
  /** The three dishes, then what goes with them (servings 1). */
  kitchen: KitchenData;
  /** Which course each of the dishes in `kitchen` belongs to. */
  courseOf: number[];
};

/** The first course at half past seven in English, nine in Spanish, eight in French and seven in German. */
const DINNER: Record<Locale, number> = { en: 19.5 * 60, es: 21 * 60, fr: 20 * 60, de: 19 * 60 };

export function eveningData({ evening, recipes }: ServedEvening, locale: Locale): EveningData {
  const hrefs = recipes.map((r) => recipeHrefFor(locale, { slug: r.locales[locale]!.slug }));
  const sides = evening.sides.map(({ course, qty, unit, name }): Recipe => ({ ...recipes[course], id: `${recipes[course].id}+${name.en}`, servings: 1, ingredients: [{ qty, unit, ...name }] }));
  return {
    id: evening.id,
    title: eveningsDict(locale).evenings[evening.id].title,
    dinner: DINNER[locale],
    courses: evening.courses.map((c, i) => ({
      id: c.recipe,
      name: c.name[locale],
      title: recipes[i].locales[locale]!.title,
      href: hrefs[i],
      image: recipes[i].image!,
      serve: c.serve,
      whole: c.whole === true,
    })),
    steps: evening.plan.map(({ course, steps, at, work, alone, text }) => {
      const own = recipes[course].locales[locale]!.steps;
      // The recipe may have been rewritten since the plan was made.
      const words = steps && own.length === evening.courses[course].steps ? own.slice(steps[0] - 1, steps[1]).map((s) => renderStepTokens(s, locale, "metric")) : [];
      return { course, at, work, alone, text: text[locale], words, href: words.length ? `${hrefs[course]}#step-${steps![0]}` : null };
    }),
    kitchen: kitchenOf([...recipes.map((r, i) => ({ ...r, servings: evening.courses[i].servings ?? r.servings })), ...sides], locale),
    courseOf: [0, 1, 2, ...evening.sides.map((s) => s.course)],
  };
}

export const eveningMinutes = (locale: Locale, minutes: number): string => getDict(locale).recipe.minutes(minutes);
