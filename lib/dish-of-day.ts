/**
 * The dish of the day at the top of the home page (server only).
 *
 * It is worked out from the date, so there is nothing to choose or store: every language shows the same dish, and it
 * changes at midnight UTC. Recipes published today have to wait until tomorrow, so the dish does not change when
 * new recipes come in during the day.
 */
import { createHash } from "node:crypto";
import { countries, placeOf } from "./countries";
import { exploreHref, isChristmas, isDinner } from "./explore";
import { locales, type Locale } from "./i18n";
import { getBrowsableRecipes, hasLanguage, summarize, totalMinutes, type Recipe, type RecipeSummary } from "./recipes";

const DAY = 24 * 60 * 60 * 1000;
/** Each recipe has its turn on one day in this many, so the same dish never comes back sooner. */
const ROUND = 30;
/** Longest total time, waiting included: from Monday to Friday, and at the weekend. Both can be made the same day. */
const WEEKDAY_MINUTES = 60;
const WEEKEND_MINUTES = 240;

const number = (text: string) => createHash("md5").update(text).digest().readUInt32BE(0);

export function pickDish(recipes: Recipe[], now = new Date()): Recipe | undefined {
  const today = now.toISOString().slice(0, 10);
  const day = Math.floor(now.getTime() / DAY);
  const weekend = [0, 6].includes(now.getUTCDay());
  const christmas = today.slice(5) >= "12-01" && today.slice(5) <= "12-26";
  const inAll = recipes.filter((r) => locales.every((l) => hasLanguage(r, l)) && r.published.slice(0, 10) < today);
  const dinners = inAll.filter((r) => isDinner(r) && (christmas || !isChristmas(r)));
  const fitting = dinners.filter((r) => totalMinutes(r) <= (weekend ? WEEKEND_MINUTES : WEEKDAY_MINUTES));
  const turn = (list: Recipe[]) => list.filter((r) => number(r.id) % ROUND === day % ROUND);
  // The first list with something in it. The later ones only matter while there are few recipes.
  const pool = [turn(fitting), turn(dinners), dinners, inAll].find((list) => list.length) ?? [];
  const rank = new Map(pool.map((r) => [r, number(`${today} ${r.id}`)]));
  return [...pool].sort((a, b) => rank.get(a)! - rank.get(b)!)[0];
}

export type DishOfDay = {
  recipe: RecipeSummary;
  intro: string;
  kcal: number;
  country: { name: string; href: string } | null;
};

export async function getDishOfDay(locale: Locale): Promise<DishOfDay | null> {
  const r = pickDish(await getBrowsableRecipes());
  if (!r) return null;
  const country = countries.find((c) => c.id === placeOf(r.locales.en?.cuisine ?? "").country);
  return {
    recipe: summarize(r, locale),
    intro: r.locales[locale]!.intro || r.locales[locale]!.description,
    kcal: r.nutrition.kcal,
    country: country ? { name: country.name[locale], href: exploreHref(locale, { kind: "country", id: country.id }) } : null,
  };
}
