/**
 * The explore page and everything under it: top 10 lists, collections, countries and regions (server only).
 *
 * All of it is worked out from the recipes themselves, so a new recipe turns up in the right places without
 * any extra work. To add a list, add its rule here and its texts in lib/i18n-explore.ts.
 */
import { cache as reactCache } from "react";
import { getActivity, type RecipeActivity } from "./activity";
import { countries, placeOf, placeTitle, regionPlaces, regions, type Place, type Region } from "./countries";
import { slugify } from "./draft";
import { categories, getDict, locales, sectionPath, type Category, type Locale } from "./i18n";
import { exploreDict, type CollectionId, type TopId } from "./i18n-explore";
import { getBrowsableRecipes, hasLanguage, lastUpdated, summarize, totalMinutes, type Recipe } from "./recipes";
import { cardData, type Alternates } from "./routes";

export type CardData = ReturnType<typeof cardData>;
export type RankedCard = CardData & { stat: string | null };

/** A collection smaller than this is not shown at all. A top 10 list needs all ten. */
const MIN_COLLECTION = 4;
/** A country or category with fewer recipes has a page but is kept out of search engines. */
const MIN_INDEXED = 3;
const TOP_SIZE = 10;

export type ExploreTarget =
  | { kind: "top"; id: TopId }
  | { kind: "collection"; id: CollectionId }
  | { kind: "category"; id: Category }
  | { kind: "country"; id: string }
  | { kind: "region"; id: Region };

/* ---------- Rules ---------- */

const dinners: Recipe["category"][] = ["pasta", "chicken", "meat", "fish", "vegetarian"];
export const isDinner = (r: Recipe) => dinners.includes(r.category);
const isMeatFree = (r: Recipe) => Boolean(r.diets?.includes("vegetarian") || r.diets?.includes("vegan"));
const ingredientCount = (r: Recipe) => r.ingredients.filter((i) => !("group" in i)).length;

type Activity = Map<string, RecipeActivity>;
type TopRule = {
  /** The value a recipe is ranked by, or null when it does not belong in the list. */
  value: (r: Recipe, activity: Activity) => number | null;
  order: "most" | "least";
  /** What is shown next to the recipe. Null shows nothing. */
  stat: (value: number, locale: Locale) => string | null;
};

const minutes = (n: number, locale: Locale) => getDict(locale).recipe.minutes(n);

const topRules: Record<TopId, TopRule> = {
  popular: { value: (r, a) => a.get(r.id)?.week || null, order: "most", stat: () => null },
  saved: { value: (r, a) => a.get(r.id)?.saves || null, order: "most", stat: (n, l) => exploreDict(l).units.saves(n) },
  fastest: { value: (r) => (isDinner(r) ? totalMinutes(r) || null : null), order: "least", stat: minutes },
  protein: {
    value: (r) => (isDinner(r) ? r.nutrition.protein || null : null),
    order: "most",
    stat: (n, l) => exploreDict(l).units.protein(n),
  },
  light: {
    value: (r) => (isDinner(r) && r.nutrition.protein >= 20 ? r.nutrition.kcal || null : null),
    order: "least",
    stat: (n, l) => exploreDict(l).units.kcal(n),
  },
  veggieProtein: {
    value: (r) => (isMeatFree(r) ? r.nutrition.protein || null : null),
    order: "most",
    stat: (n, l) => exploreDict(l).units.protein(n),
  },
  fewIngredients: {
    value: (r) => (isDinner(r) ? ingredientCount(r) || null : null),
    order: "least",
    stat: (n, l) => exploreDict(l).units.ingredients(n),
  },
  slow: { value: (r) => (isDinner(r) && r.cookMinutes >= 90 ? r.cookMinutes : null), order: "most", stat: minutes },
};

/** Order on the page. */
const topIds: TopId[] = ["popular", "saved", "fastest", "protein", "light", "veggieProtein", "fewIngredients", "slow"];

/** English title and keywords: every recipe has them, and they name the dish in plain words. */
function words(r: Recipe): string {
  const c = r.locales.en;
  return c ? `${c.title} ${c.keywords.join(" ")}`.toLowerCase() : "";
}

const collectionRules: Record<CollectionId, (r: Recipe) => boolean> = {
  christmas: (r) => /christmas|nochebuena|noche buena|yule|wigilia|lebkuchen|juleaften|julbord/.test(words(r)),
  quick: (r) => totalMinutes(r) <= 30,
  streetFood: (r) =>
    /street food|\btacos?\b|satay|shawarma|souvlaki|falafel|empanada|\barepas?\b|kebab|kabab|skewer|pretzel|simit|scallion pancake|street toast/.test(words(r)),
  curries: (r) => /\bcurry\b|\bcurries\b|masala(?! omelette)|rendang/.test(words(r)) && r.category !== "breakfast",
  soups: (r) => /\bsoups?\b|\bstews?\b|\bpho\b|ramen|brodo|chowder|goulash|\bchili\b/.test(words(r)),
  noodles: (r) => /noodle|ramen|\budon\b|\bpho\b/.test(words(r)),
  // "Rice noodles" and "rice paper" are not rice dishes.
  rice: (r) => /\brice\b|risotto|paella|biryani|jollof|tahdig|bibimbap/.test(words(r).replace(/rice (?:noodles?|vermicelli|paper)|fried rice noodles/g, "")),
  sharing: (r) => /tapas|mezze|\bdips?\b|hummus|appeti[sz]er|party snack|summer rolls|spring rolls|banchan/.test(words(r)),
  vegan: (r) => Boolean(r.diets?.includes("vegan")),
  glutenFree: (r) => Boolean(r.diets?.includes("glutenFree")),
};

export const isChristmas = (r: Recipe) => collectionRules.christmas(r);

const collectionIds: CollectionId[] = ["quick", "streetFood", "curries", "soups", "noodles", "rice", "sharing", "vegan", "glutenFree"];

/** Christmas leads from mid-November to Epiphany and closes the row the rest of the year. */
function collectionOrder(now = new Date()): CollectionId[] {
  const md = (now.getUTCMonth() + 1) * 100 + now.getUTCDate();
  return md >= 1115 || md <= 106 ? ["christmas", ...collectionIds] : [...collectionIds, "christmas"];
}

/* ---------- Addresses ---------- */

const placeSlug = (p: Place, locale: Locale) => slugify(p.name[locale].replace(/&/g, " "));

export function exploreSlug(target: ExploreTarget, locale: Locale): string {
  const t = exploreDict(locale);
  switch (target.kind) {
    case "top":
      return t.tops[target.id].slug;
    case "collection":
      return t.collections[target.id].slug;
    case "category":
      return t.categories[target.id].slug;
    case "country":
      return placeSlug(countries.find((c) => c.id === target.id)!, locale);
    case "region":
      return placeSlug(regionPlaces[target.id], locale);
  }
}

export const exploreHref = (locale: Locale, target: ExploreTarget) =>
  `${sectionPath(locale, "explore")}/${exploreSlug(target, locale)}`;

const allTargets: ExploreTarget[] = [
  ...topIds.map((id) => ({ kind: "top", id }) as const),
  ...(["christmas", ...collectionIds] as const).map((id) => ({ kind: "collection", id }) as const),
  ...categories.map((id) => ({ kind: "category", id }) as const),
  ...countries.map((c) => ({ kind: "country", id: c.id }) as const),
  ...regions.map((id) => ({ kind: "region", id }) as const),
];

const bySlug = new Map(locales.map((l) => [l, new Map(allTargets.map((t) => [exploreSlug(t, l), t]))]));

export const exploreTargetFor = (locale: Locale, slug: string): ExploreTarget | null => bySlug.get(locale)?.get(slug) ?? null;

/* ---------- Contents ---------- */

/**
 * Everything the pages below are made from. Shared within one page render; outside of one (sitemap, build
 * parameters) React does not share it, so load it once there and pass it on.
 */
const load = reactCache(async () => {
  const [recipes, activity] = await Promise.all([getBrowsableRecipes(), getActivity()]);
  const places = new Map(recipes.map((r) => [r.id, placeOf(r.locales.en?.cuisine ?? "")]));
  return { recipes, activity, places };
});

type Data = Awaited<ReturnType<typeof load>>;

const card = (r: Recipe, locale: Locale): CardData => cardData(locale, summarize(r, locale));

type Entry = { recipe: Recipe; stat: string | null };

function belongsTo(r: Recipe, places: Data["places"], target: Exclude<ExploreTarget, { kind: "top" }>): boolean {
  if (target.kind === "collection") return collectionRules[target.id](r);
  if (target.kind === "category") return r.category === target.id;
  return places.get(r.id)?.[target.kind] === target.id;
}

/** The recipes behind one page, in the order they are shown. */
function entriesFor({ recipes, activity, places }: Data, target: ExploreTarget, locale: Locale): Entry[] {
  const mine = recipes.filter((r) => hasLanguage(r, locale));
  if (target.kind === "top") {
    const rule = topRules[target.id];
    const sign = rule.order === "most" ? -1 : 1;
    return mine
      .flatMap((recipe) => {
        const value = rule.value(recipe, activity);
        return value === null ? [] : [{ recipe, value }];
      })
      .sort((a, b) => sign * (a.value - b.value)) // Ties stay newest first.
      .slice(0, TOP_SIZE)
      .map(({ recipe, value }) => ({ recipe, stat: rule.stat(value, locale) }));
  }
  return mine.filter((r) => belongsTo(r, places, target)).map((recipe) => ({ recipe, stat: null }));
}

const isShown = (target: ExploreTarget, count: number) =>
  count >= (target.kind === "top" ? TOP_SIZE : target.kind === "collection" ? MIN_COLLECTION : 1);
const isIndexed = (target: ExploreTarget, count: number) => isShown(target, count) && count >= MIN_INDEXED;

function alternatesWhere(data: Data, target: ExploreTarget, test: (t: ExploreTarget, n: number) => boolean): Alternates {
  const out: Alternates = {};
  for (const l of locales) if (test(target, entriesFor(data, target, l).length)) out[l] = exploreHref(l, target);
  return out;
}

export type ExploreList = {
  target: ExploreTarget;
  title: string;
  short: string;
  description: string;
  cards: RankedCard[];
  indexed: boolean;
};

function buildList(data: Data, locale: Locale, target: ExploreTarget): ExploreList | null {
  const entries = entriesFor(data, target, locale);
  if (!isShown(target, entries.length)) return null;
  const t = exploreDict(locale);
  const base = {
    target,
    cards: entries.map((e) => ({ ...card(e.recipe, locale), stat: e.stat })),
    indexed: isIndexed(target, entries.length),
  };
  if (target.kind === "top") return { ...base, ...t.tops[target.id] };
  if (target.kind === "collection") return { ...base, ...t.collections[target.id] };
  if (target.kind === "category") return { ...base, ...t.categories[target.id] };
  const place = target.kind === "country" ? countries.find((c) => c.id === target.id)! : regionPlaces[target.id];
  return {
    ...base,
    title: placeTitle(place, locale) ?? t.recipesFrom(place.from[locale]),
    short: place.name[locale],
    description: t.placeIntro(entries.length, place.from[locale]),
  };
}

/** One top list, collection, country or region in one language, or null when it has too little in it. */
export const getExploreList = async (locale: Locale, target: ExploreTarget) => buildList(await load(), locale, target);

export const exploreAlternates = async (target: ExploreTarget) => alternatesWhere(await load(), target, isShown);

const present = <T,>(x: T | null): x is T => x !== null;

const topLists = (data: Data, locale: Locale) => topIds.map((id) => buildList(data, locale, { kind: "top", id })).filter(present);
const collections = (data: Data, locale: Locale) =>
  collectionOrder()
    .map((id) => buildList(data, locale, { kind: "collection", id }))
    .filter(present);

const categoryLists = (data: Data, locale: Locale) =>
  categories.map((id) => buildList(data, locale, { kind: "category", id })).filter(present);

export const getTopLists = async (locale: Locale) => topLists(await load(), locale);
export const getCollections = async (locale: Locale) => collections(await load(), locale);

export const getCategoryLists = async (locale: Locale) => categoryLists(await load(), locale);

/** Every list with something in it, for search suggestions. Categories and countries come before collections and top 10 lists. */
export async function getExploreLinks(locale: Locale): Promise<{ href: string; label: string; short: string }[]> {
  const data = await load();
  const order: ExploreTarget["kind"][] = ["category", "country", "region", "collection", "top"];
  return order
    .flatMap((kind) => allTargets.filter((target) => target.kind === kind))
    .map((target) => buildList(data, locale, target))
    .filter(present)
    .map(({ target, title, short }) => ({ href: exploreHref(locale, target), label: title, short }));
}

/** The pages a recipe belongs to: its category, its country and the collections it is in. */
export async function getListsWith(recipe: Recipe, locale: Locale): Promise<{ href: string; label: string }[]> {
  const data = await load();
  const t = exploreDict(locale);
  // Looked up again because a recipe without a photo is not in any list, but still has a country.
  const places = new Map([[recipe.id, placeOf(recipe.locales.en?.cuisine ?? "")]]);
  return allTargets.flatMap((target) => {
    if (target.kind === "top" || target.kind === "region" || !belongsTo(recipe, places, target)) return [];
    if (!isIndexed(target, entriesFor(data, target, locale).length)) return [];
    const label =
      target.kind === "country"
        ? (placeTitle(countries.find((c) => c.id === target.id)!, locale) ?? "")
        : target.kind === "category"
          ? t.categories[target.id].title
          : t.collections[target.id].title;
    return label ? [{ href: exploreHref(locale, target), label }] : [];
  });
}

export type RegionGroup = { region: Region; name: string; href: string; count: number; countries: CountryLink[] };
export type CountryLink = { id: string; name: string; href: string; count: number; image: CardData["recipe"] };

/** Regions with their countries, both with the most recipes first. */
export async function getWorld(locale: Locale): Promise<RegionGroup[]> {
  const { recipes, places } = await load();
  const mine = recipes.filter((r) => hasLanguage(r, locale));
  const groups = regions.map((region) => {
    const inRegion = mine.filter((r) => places.get(r.id)?.region === region);
    const links = countries
      .filter((c) => c.region === region)
      .flatMap((c): CountryLink[] => {
        const own = inRegion.filter((r) => places.get(r.id)?.country === c.id);
        if (!own.length) return [];
        const face = own.find((r) => r.image) ?? own[0];
        return [
          { id: c.id, name: c.name[locale], href: exploreHref(locale, { kind: "country", id: c.id }), count: own.length, image: summarize(face, locale) },
        ];
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, locale));
    return {
      region,
      name: regionPlaces[region].name[locale],
      href: exploreHref(locale, { kind: "region", id: region }),
      count: inRegion.length,
      countries: links,
    };
  });
  return groups.filter((g) => g.count > 0).sort((a, b) => b.count - a.count);
}

/** Pages worth building ahead of a visit: the lists, collections and categories. Countries are built on the first visit. */
export async function getExploreParams(): Promise<{ locale: Locale; slug: string }[]> {
  const data = await load();
  return locales.flatMap((locale) =>
    [...topLists(data, locale), ...collections(data, locale), ...categoryLists(data, locale)].map((l) => ({ locale, slug: exploreSlug(l.target, locale) })),
  );
}

/** Every explore page that search engines should know, with the day something in it last changed. */
export async function getExploreSitemap(): Promise<{ alternates: Alternates; updated?: string }[]> {
  const data = await load();
  return allTargets.flatMap((target) => {
    const alternates = alternatesWhere(data, target, isIndexed);
    if (!Object.keys(alternates).length) return [];
    return [{ alternates, updated: lastUpdated(entriesFor(data, target, "en").map((e) => e.recipe)) }];
  });
}
