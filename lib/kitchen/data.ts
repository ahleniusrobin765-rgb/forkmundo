/** Builds the kitchen data for one language from all recipes. Server only. */
import { countries, placeOf, regionPlaces } from "../countries";
import { categories, type Locale } from "../i18n";
import { getBrowsableRecipes, hasLanguage, totalMinutes, type Recipe } from "../recipes";
import { baseName } from "../shop";
import {
  FISH,
  GLUTEN_FREE,
  MAIN,
  PANTRY,
  PORK,
  STAPLE,
  VEGAN,
  VEGETARIAN,
  readKitchen,
  type DishRow,
  type ItemRow,
  type Kitchen,
  type KitchenData,
  type NeedRow,
  type PlaceRow,
} from "./cook";
import { needsOf, type Need } from "./needs";
import { offShelf } from "./register";

/** The newest dishes that are sent to the browser. 1,500 dishes are about 150 kB. */
const MAX_DISHES = 1500;

const PORK_ITEMS = new Set(["pork", "pork-mince", "bacon", "ham", "sausages", "smoked-sausage", "chorizo", "liver-pate", "pork-rinds", "lard"]);
const FISH_ITEMS = new Set([
  ...["white-fish", "whole-fish", "smoked-haddock", "salt-cod", "salmon", "smoked-salmon", "mackerel", "tuna", "sardines", "trout", "herring"],
  ...["prawns", "mussels", "clams", "squid", "octopus", "crab", "scallops", "lobster", "fish-bones", "roe", "anchovies"],
  ...["fish-sauce", "oyster-sauce", "shrimp-paste", "dashi", "worcestershire"],
]);

/** Without these words the first half says nothing: "fresh or dried noodles", "veal or beef shin". */
const HALF = /(?:^|\s)(?:fresh|dried|smoked|white|red|green|veal|beef|pork|lamb|chicken|frische|getrocknete|rote|grüne|weiße)$/i;

/** "ditalini or small elbow pasta" → "ditalini", where the first half is enough to know what to buy. */
function firstChoice(name: string, locale: Locale): string {
  const [, first, rest] = / (?:or|o|u|ou|oder) /.test(name) ? (/^(.*?\S{3}) (?:or|o|u|ou|oder) (.+)$/i.exec(name) ?? []) : [];
  if (!first || HALF.test(first)) return name;
  // "Paleta o pierna de cabra": what it comes from is said last.
  if (locale === "es" || locale === "fr") {
    const from = / (?:de |d['’])/;
    if (!from.test(first) && (from.test(` ${rest}`) || !first.includes(" "))) return name;
  }
  return first;
}

/** "Onions, finely chopped" → "onions". German nouns keep their capital. */
function shortName(line: string, locale: Locale): string {
  const name = firstChoice(baseName(line), locale);
  return locale === "de" ? name : name.charAt(0).toLocaleLowerCase() + name.slice(1);
}

function needName(need: Need, locale: Locale): string {
  const own = need.line[locale];
  if (need.item && !(need.item.single && own)) return need.item.name[locale];
  const name = own ? shortName(own, locale) : (need.line.en ?? "");
  // "Sirloin" alone is beef, but the receipt should say so.
  return locale === "en" && need.item?.id.startsWith("beef") && !/beef|veal|ox/.test(name) ? `beef ${name}` : name;
}

const amountsOf = (need: Need) => need.amounts.map((a) => `${Math.round(a.qty * 100) / 100}${a.unit && a.unit !== "pc" ? a.unit : ""}`).join(" ");

/** House style: a recipe is cooked for dinner, lunch or breakfast. Baking has its own rules (and its own shopping). */
const isCooked = (r: Recipe) => r.category !== "baking";

export async function getKitchenData(locale: Locale): Promise<KitchenData> {
  const data = kitchenOf((await getBrowsableRecipes()).filter((r) => isCooked(r) && hasLanguage(r, locale)).slice(0, MAX_DISHES), locale);
  const used = new Set(data.items.map(([id]) => id));
  return { ...data, unused: offShelf.filter((i) => !used.has(i.id)).map((i) => [i.id, i.name[locale]]) };
}

/** These recipes as kitchen data. All of them must have this language. */
export function kitchenOf(recipes: Recipe[], locale: Locale): KitchenData {
  const items: ItemRow[] = [];
  const itemIndex = new Map<string, number>();
  const indexOf = (key: string, row: () => ItemRow) => {
    let i = itemIndex.get(key);
    if (i === undefined) {
      i = items.push(row()) - 1;
      itemIndex.set(key, i);
    }
    return i;
  };
  const places: PlaceRow[] = [];
  const placeIndex = new Map<string, number>();

  const photos = commonPrefix(recipes.flatMap((r) => (r.image ? [r.image] : [])));
  const dishes = recipes.map((r): DishRow => {
    const text = r.locales[locale]!;
    const { country, region } = placeOf(r.locales.en?.cuisine ?? text.cuisine);
    const place = countries.find((c) => c.id === country) ?? (region ? regionPlaces[region] : null);
    let at = -1;
    if (place) {
      at = placeIndex.get(place.id) ?? places.push([place.id, place.name[locale]]) - 1;
      placeIndex.set(place.id, at);
    }
    const needs = needsOf(r).map((need): NeedRow => {
      const name = needName(need, locale);
      const id = need.item?.id ?? "";
      const flags =
        (need.staple ? STAPLE : 0) |
        (need.item?.main ? MAIN : 0) |
        (!need.item || need.item.kind === "pantry" ? PANTRY : 0) |
        (PORK_ITEMS.has(id) ? PORK : 0) |
        (FISH_ITEMS.has(id) ? FISH : 0);
      const i = indexOf(`${id}|${name}|${flags}`, () => [id, name, flags]);
      const or = need.or.map((o) =>
        indexOf(`${o.id}|${o.name[locale]}|${o.kind === "pantry" ? PANTRY : 0}`, () => [o.id, o.name[locale], o.kind === "pantry" ? PANTRY : 0]),
      );
      return or.length ? [i, amountsOf(need), or] : [i, amountsOf(need)];
    });
    const diets =
      (r.diets?.includes("vegetarian") || r.diets?.includes("vegan") ? VEGETARIAN : 0) |
      (r.diets?.includes("vegan") ? VEGAN : 0) |
      (r.diets?.includes("glutenFree") ? GLUTEN_FREE : 0);
    return [
      r.id,
      text.slug === r.id ? "" : text.slug,
      text.title,
      r.image?.slice(photos.length) ?? "",
      at,
      categories.indexOf(r.category),
      totalMinutes(r),
      r.servings,
      diets,
      needs,
    ];
  });
  return { photos, items, places, dishes };
}

/** "https://…/recipe-images/8311…/" when all photos are in the same folder. */
function commonPrefix(all: string[]): string {
  if (!all.length) return "";
  let prefix = all[0];
  for (const s of all) while (!s.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix.slice(0, prefix.lastIndexOf("/") + 1);
}

export const getKitchen = async (locale: Locale): Promise<Kitchen> => readKitchen(await getKitchenData(locale));
