/**
 * The kitchen data as the browser gets it (/api/kitchen/<language>) and the reading of it. The same code runs on the
 * server, so what a page shows before the data has arrived is what the browser would have worked out.
 */
import { categories, type Category } from "../i18n";
import type { Unit } from "../recipes";
import { foodOfItem } from "./foods";
import { pictureOf } from "./places";

/* ---------- Sent to the browser ---------- */

export const STAPLE = 1;
export const MAIN = 2;
export const PANTRY = 4;
export const PORK = 8;
export const FISH = 16;

export const VEGETARIAN = 1;
export const VEGAN = 2;
export const GLUTEN_FREE = 4;

/** [register id or "", name, flags] */
export type ItemRow = [string, string, number];
/** [country or region id, name] */
export type PlaceRow = [string, string];
/** [item, amounts ("500g 2tbsp"), what does just as well] */
export type NeedRow = [number, string] | [number, string, number[]];
/** [id, slug ("" when it is the id), title, photo, place (-1: none), category, minutes, servings, diets, needs] */
export type DishRow = [string, string, string, string, number, number, number, number, number, NeedRow[]];

export type KitchenData = {
  /** What every photo address begins with. */
  photos: string;
  items: ItemRow[];
  places: PlaceRow[];
  dishes: DishRow[];
  /** What no dish needs today, but people can have at home all the same: [id, name]. */
  unused?: [string, string][];
};

/* ---------- Read ---------- */

export type KitchenItem = { index: number; id: string; name: string; staple: boolean; main: boolean; pantry: boolean; pork: boolean; fish: boolean; food: number };
export type KitchenNeed = { item: KitchenItem; amounts: { qty: number; unit: Unit | null }[]; or: KitchenItem[] };
export type KitchenPlace = { id: string; name: string };
export type Dish = {
  id: string;
  slug: string;
  title: string;
  image: string | undefined;
  place: KitchenPlace | null;
  category: Category;
  minutes: number;
  servings: number;
  vegetarian: boolean;
  glutenFree: boolean;
  needs: KitchenNeed[];
};
export type Kitchen = { dishes: Dish[]; items: KitchenItem[]; unused: { id: string; name: string }[] };

const readAmounts = (s: string) =>
  s
    .split(" ")
    .filter(Boolean)
    .map((a) => {
      const m = /^([\d.]+)(\D*)$/.exec(a);
      return { qty: m ? Number(m[1]) : 0, unit: (m?.[2] || null) as Unit | null };
    })
    .filter((a) => a.qty > 0);

export function readKitchen(data: KitchenData): Kitchen {
  const items = data.items.map(([id, name, flags], index) => ({
    index,
    id,
    name,
    staple: (flags & STAPLE) > 0,
    main: (flags & MAIN) > 0,
    pantry: (flags & PANTRY) > 0,
    pork: (flags & PORK) > 0,
    fish: (flags & FISH) > 0,
    food: foodOfItem.get(id) ?? -1,
  }));
  const places = data.places.map(([id, name]) => ({ id, name }));
  const dishes = data.dishes.map(([id, slug, title, photo, place, category, minutes, servings, diets, needs]) => ({
    id,
    slug: slug || id,
    title,
    image: photo ? (/^(?:https?:)?\//.test(photo) ? photo : data.photos + photo) : undefined,
    place: places[place] ?? null,
    category: categories[category],
    minutes,
    servings,
    vegetarian: (diets & VEGETARIAN) > 0,
    glutenFree: (diets & GLUTEN_FREE) > 0,
    needs: needs.map(([item, amounts, or]) => ({ item: items[item], amounts: readAmounts(amounts), or: (or ?? []).map((i) => items[i]) })),
  }));
  return { dishes, items, unused: (data.unused ?? []).map(([id, name]) => ({ id, name })) };
}

/** Only these dishes, in this order, with nothing in it that they do not use. */
export function pickDishes(data: KitchenData, ids: string[]): KitchenData {
  const items: ItemRow[] = [];
  const places: PlaceRow[] = [];
  const itemAt = new Map<number, number>();
  const placeAt = new Map<number, number>([[-1, -1]]);
  const move = <T>(from: T[], to: T[], at: Map<number, number>, i: number) => {
    if (!at.has(i)) at.set(i, to.push(from[i]) - 1);
    return at.get(i)!;
  };
  const item = (i: number) => move(data.items, items, itemAt, i);
  const dishes = ids.flatMap((id) => {
    const row = data.dishes.find((d) => d[0] === id);
    if (!row) return [];
    const copy = [...row] as DishRow;
    copy[4] = move(data.places, places, placeAt, row[4]);
    copy[9] = row[9].map(([i, amounts, or]): NeedRow => (or ? [item(i), amounts, or.map(item)] : [item(i), amounts]));
    return [copy];
  });
  return { photos: data.photos, items, places, dishes };
}

/* ---------- What can I cook? ---------- */

/** What is in the fridge: numbers in the food list, and register ids for what is not in it. */
export type Have = { foods: ReadonlySet<number>; items: ReadonlySet<string> };

export type Match = { dish: Dish; missing: KitchenItem[]; uses: number };

/** More than this to buy is a shopping trip, not dinner from what you have. */
export const MAX_MISSING = 3;

/**
 * Dishes for what is in the fridge, those with the least to buy first and then those that use the most of it. A dish
 * counts when at most three things are missing and the thing it is built on (the chicken, the fish) is there. One more
 * food in the fridge never takes a dish away.
 */
export function cookWith(kitchen: Kitchen, have: Have): Match[] {
  const has = (i: KitchenItem) => (i.food >= 0 ? have.foods.has(i.food) : have.items.has(i.id));
  const out: Match[] = [];
  for (const dish of kitchen.dishes) {
    const missing: KitchenItem[] = [];
    const used = new Set<number | string>();
    let possible = true;
    for (const need of dish.needs) {
      if (need.item.staple) continue;
      const found = has(need.item) ? need.item : need.or.find(has);
      if (found) used.add(found.food >= 0 ? found.food : found.id);
      else {
        missing.push(need.item);
        if (need.item.main || missing.length > MAX_MISSING) {
          possible = false;
          break;
        }
      }
    }
    if (possible && used.size) out.push({ dish, missing, uses: used.size });
  }
  const late = (m: Match) => (m.dish.category === "breakfast" ? 1 : 0);
  return out.sort((a, b) => a.missing.length - b.missing.length || late(a) - late(b) || b.uses - a.uses);
}

/* ---------- Shown on the page ---------- */

export type DishView = {
  id: string;
  href: string;
  title: string;
  image?: string;
  place: KitchenPlace | null;
  minutes: number;
  /** What to buy, with the drawing of it if there is one. */
  missing: { name: string; pic: string | null }[];
};

export const viewOf = (m: Match, recipesPath: string): DishView => ({
  id: m.dish.id,
  href: `${recipesPath}/${m.dish.slug}`,
  title: m.dish.title,
  image: m.dish.image,
  place: m.dish.place,
  minutes: m.dish.minutes,
  missing: m.missing.map((i) => ({ name: i.name, pic: pictureOf(i) })),
});
