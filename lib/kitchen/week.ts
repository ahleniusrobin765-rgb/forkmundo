/**
 * Plans five dinners from five countries that share what you buy. Used on the server (this week's plan, the same for
 * everyone) and in the browser (new weeks, swaps).
 */
import { countries, type Region } from "../countries";
import type { Locale } from "../i18n";
import { spotOf } from "../map-pins";
import type { Unit } from "../recipes";
import { sumParts, type Part } from "../shop";
import type { Dish, Kitchen, KitchenItem, KitchenNeed } from "./cook";

export type Wish = { vegetarian: boolean; noFish: boolean; noPork: boolean; quick: boolean };
export const NO_WISH: Wish = { vegetarian: false, noFish: false, noPork: false, quick: false };
export const DAYS = 5;

const MAX_MINUTES = 60;
export const QUICK_MINUTES = 45;
/** Below this a dish hardly needs a plan, and a week of such dishes is a dull one. */
const MIN_THINGS = 5;

const regionOf = new Map(countries.map((c) => [c.id, c.region]));
export const toBuy = (dish: Dish): KitchenNeed[] => dish.needs.filter((n) => !n.item.staple);

/** Dinners that can be part of a week, for these wishes. */
export function dinners(kitchen: Kitchen, wish: Wish, from?: (country: string, region: Region) => boolean): Dish[] {
  return kitchen.dishes.filter((d) => {
    const region = d.place && regionOf.get(d.place.id);
    return (
      region &&
      d.category !== "breakfast" &&
      d.category !== "sides" &&
      d.category !== "baking" &&
      d.minutes <= (wish.quick ? QUICK_MINUTES : MAX_MINUTES) &&
      (!wish.vegetarian || d.vegetarian) &&
      (!wish.noFish || d.needs.every((n) => !n.item.fish)) &&
      (!wish.noPork || d.needs.every((n) => !n.item.pork)) &&
      toBuy(d).length >= MIN_THINGS &&
      (!from || from(d.place!.id, region))
    );
  });
}

/* ---------- Choosing ---------- */

/** Points for a dish that was just shown. */
const SEEN = 12;

/** Small random number generator that gives the same numbers for the same seed. */
export function random(seed: string): () => number {
  let h = 1779033703;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) ^ (h >>> 19);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Card = { dish: Dish; things: number[]; region: Region };
const cardOf = (dish: Dish): Card => ({ dish, things: toBuy(dish).map((n) => n.item.index), region: regionOf.get(dish.place!.id)! });

/**
 * How good a week is, lower is better: the number of things to buy, plus points for what makes a week dull. They are
 * points and not rules, so that there is a week also when the wishes leave few dishes to choose from.
 */
function cost(week: Card[], wish: Wish): number {
  const things = new Set<number>();
  const places = new Set<string>();
  const regions = new Set<Region>();
  const kinds = new Map<string, number>();
  let vegetarian = 0;
  for (const c of week) {
    for (const t of c.things) things.add(t);
    places.add(c.dish.place!.id);
    regions.add(c.region);
    kinds.set(c.dish.category, (kinds.get(c.dish.category) ?? 0) + 1);
    if (c.dish.vegetarian) vegetarian++;
  }
  let points = things.size + (week.length - places.size) * 30 + Math.max(0, 3 - regions.size) * 5;
  const pasta = kinds.get("pasta") ?? 0;
  if (pasta > 1) points += (pasta - 1) * 6;
  if (wish.vegetarian) return points;
  if (!wish.noFish) points += Math.abs((kinds.get("fish") ?? 0) - 1) * 10;
  if (!vegetarian) points += 10;
  for (const n of kinds.values()) if (n > 2) points += (n - 2) * 15;
  return points;
}

/** Fish early in the week, while it is fresh. The rest in the order that makes the shortest way around the world. */
function inOrder(week: Card[], fixed: (Dish | null)[]): Card[] {
  const spots = new Map(week.map((c) => [c, spotOf(c.dish.place!.id) ?? { x: 0.5, y: 0.5 }]));
  let best = week;
  let least = Infinity;
  const walk = (done: Card[], left: Card[], way: number) => {
    if (way >= least) return;
    if (!left.length) {
      least = way;
      best = done;
      return;
    }
    const day = done.length;
    const must = fixed[day];
    for (const c of left) {
      if (must ? c.dish !== must : fixed.includes(c.dish)) continue;
      const a = day ? spots.get(done[day - 1])! : null;
      const b = spots.get(c)!;
      const late = c.dish.category === "fish" && day > 1 ? 1 : 0;
      walk([...done, c], left.filter((x) => x !== c), way + late + (a ? Math.hypot(a.x - b.x, (a.y - b.y) / 2) : 0));
    }
  };
  walk([], week, 0);
  return best;
}

/** Recipes that are looked at for one week. Leaving most out at random gives different weeks, and keeps it quick. */
const MIN_POOL = 30;
const MAX_POOL = 110;
const SHARE = 0.4;
/** Up to this many points off for a dish by chance, or the same thrifty dishes would be in every other week. */
const MOOD = 4;

/** How many weeks are made to pick the thriftiest from. */
const TRIES = 5;

/**
 * A week of five dinners. `keep` holds the dishes that stay on their day. Dishes in `seen` come back only when
 * there is little else. Null when there are too few dishes.
 */
export function planWeek(all: Dish[], wish: Wish, seed: string, keep: (Dish | null)[] = [], seen: ReadonlySet<string> = new Set()): Dish[] | null {
  const weeks = Array.from({ length: TRIES }, (_, i) => oneWeek(all, wish, `${seed}/${i}`, keep, seen)).filter((w) => w !== null);
  return weeks.length ? weeks.reduce((a, b) => (b.points < a.points ? b : a)).dishes : null;
}

function oneWeek(all: Dish[], wish: Wish, seed: string, keep: (Dish | null)[], seen: ReadonlySet<string>): { dishes: Dish[]; points: number } | null {
  const fixed = Array.from({ length: DAYS }, (_, i) => keep[i] ?? null);
  const kept = fixed.filter((d): d is Dish => d !== null);
  const next = random(seed);
  const pool = all
    .filter((d) => !kept.includes(d))
    .map((dish) => ({ dish, at: next() }))
    .sort((a, b) => a.at - b.at)
    .slice(0, Math.min(MAX_POOL, Math.max(MIN_POOL, Math.ceil(all.length * SHARE))))
    .map((x) => cardOf(x.dish));
  const mood = new Map(pool.map((c) => [c, next() * MOOD + (seen.has(c.dish.id) ? SEEN : 0)]));
  const open = DAYS - kept.length;
  if (pool.length < open) return null;
  const stay = kept.map(cardOf);
  const costOf = (chosen: Card[]) => chosen.reduce((sum, c) => sum + mood.get(c)!, cost([...stay, ...chosen], wish));

  let best: Card[] | null = null;
  let least = Infinity;
  for (let round = 0; round < 10; round++) {
    const chosen = new Set<Card>();
    while (chosen.size < open) chosen.add(pool[Math.floor(next() * pool.length)]);
    let week = [...chosen];
    let now = costOf(week);
    for (let better = true; better; ) {
      better = false;
      for (let i = 0; i < open; i++) {
        for (const c of pool) {
          if (week.includes(c)) continue;
          const other = week.slice();
          other[i] = c;
          const points = costOf(other);
          if (points < now) {
            week = other;
            now = points;
            better = true;
          }
        }
      }
    }
    if (now < least) {
      least = now;
      best = week;
    }
  }
  return best && { dishes: inOrder([...stay, ...best], fixed).map((c) => c.dish), points: cost([...stay, ...best], wish) };
}

/** Another dish for one day: one of those that fit the rest of the week best, and not one that was just there. */
export function swapDay(all: Dish[], week: Dish[], day: number, wish: Wish, seen: ReadonlySet<string>): Dish | null {
  const rest = week.filter((_, i) => i !== day).map(cardOf);
  const options = all
    .filter((d) => !week.includes(d))
    .map((d) => ({ d, points: cost([...rest, cardOf(d)], wish) + (seen.has(d.id) ? SEEN : 0) }))
    .sort((a, b) => a.points - b.points)
    .slice(0, 5);
  return options.length ? options[Math.floor(Math.random() * options.length)].d : null;
}

/* ---------- The bag ---------- */

export const bagGroups = ["meat", "green", "dairy", "dry"] as const;
export type BagGroup = (typeof bagGroups)[number];

const list = (s: string) => new Set(s.split(" "));
const DAIRY = list("eggs milk cream yoghurt sour-cream cheese cheddar gruyere emmental gouda provolone mozzarella parmesan pecorino feta buttermilk cream-cheese ricotta mascarpone quark fresh-cheese cotija goat-cheese blue-cheese ice-cream halloumi paneer");
const MEAT = list("bacon tofu tempeh ham liver-pate fish-bones roe");
const DRY = list("flatbread pitta naan muffins pastry filo pastry-rounds wonton bread");

function groupOf(item: KitchenItem): BagGroup {
  if (DAIRY.has(item.id)) return "dairy";
  if (item.main || MEAT.has(item.id)) return "meat";
  return item.pantry || DRY.has(item.id) ? "dry" : "green";
}

/**
 * How a thing is sold, and how much one of it holds when a recipe counts in another way: one lemon is about 45 ml of
 * juice, so "2 lemons" and "4 tbsp lemon juice" become four lemons and not "2 + 4 tbsp".
 */
type Sold = { unit: Unit | null; g?: number; ml?: number; pc?: number; bunch?: number };
const HERB: Sold = { unit: "bunch", g: 30, ml: 150, pc: 12 };
const TIN: Sold = { unit: "can", g: 400, ml: 400 };
const SOLD: Record<string, Sold> = {
  lemons: { unit: null, ml: 45, g: 110 },
  limes: { unit: null, ml: 30, g: 70 },
  oranges: { unit: null, ml: 80, g: 200 },
  onions: { unit: null, g: 120, ml: 150 },
  shallots: { unit: null, g: 30 },
  "spring-onions": { unit: null, g: 15, ml: 15, bunch: 1 / 6 },
  tomatoes: { unit: null, g: 110 },
  peppers: { unit: null, g: 160 },
  carrots: { unit: null, g: 80 },
  cucumber: { unit: null, g: 350 },
  aubergines: { unit: null, g: 300 },
  courgettes: { unit: null, g: 200 },
  celery: { unit: null, g: 60 },
  leeks: { unit: null, g: 200 },
  lettuce: { unit: null, g: 300 },
  potatoes: { unit: "g", pc: 1 / 170 },
  "sweet-potatoes": { unit: "g", pc: 1 / 250 },
  ginger: { unit: "g", ml: 1.7 },
  milk: { unit: "ml", ml: 1 },
  cream: { unit: "ml", ml: 1, g: 1 },
  "sour-cream": { unit: "g", ml: 1 },
  yoghurt: { unit: "g", ml: 1 },
  sweetcorn: { unit: "g", pc: 1 / 150 },
  pineapple: { unit: "g", ml: 1 },
  ...Object.fromEntries(["parsley", "coriander", "dill", "mint", "basil", "thai-basil", "chives", "thyme", "rosemary"].map((id) => [id, HERB])),
  ...Object.fromEntries(["canned-tomatoes", "chickpeas", "white-beans", "black-beans", "kidney-beans", "coconut-milk"].map((id) => [id, TIN])),
};

function asSold(id: string, part: Part): Part {
  const sold = SOLD[id];
  if (!sold || sold.unit === part.unit || (!sold.unit && part.unit === "pc")) return part;
  const each: Partial<Record<Unit, [keyof Sold, number]>> = { g: ["g", 1], kg: ["g", 1000], ml: ["ml", 1], l: ["ml", 1000], tsp: ["ml", 5], tbsp: ["ml", 15], bunch: ["bunch", 1] };
  const [name, factor] = (part.unit && each[part.unit]) ?? ["pc", 1];
  const holds = sold[name] as number | undefined;
  return holds && (!part.unit || part.unit === "pc" || each[part.unit]) ? { qty: (part.qty * factor) / holds, unit: sold.unit } : part;
}

/** Nobody sells a third of a lemon. */
const whole = (p: Part): Part => (!p.unit || ["pc", "can", "bunch", "slice", "clove"].includes(p.unit) ? { ...p, qty: Math.max(1, Math.ceil(p.qty - 0.15)) } : p);

export type BagLine = {
  key: string;
  name: string;
  group: BagGroup;
  /** Days it is used on, 0 is Monday. */
  days: number[];
  /** The amount per day, in the same order as `days`. */
  perDay: Part[][];
  parts: Part[];
};

export type Bag = {
  lines: BagLine[];
  /** Things most kitchens have, to check before going to the shop. */
  home: BagLine[];
  /** How many things it would be with a list for each dinner. */
  apart: number;
};

/** What to buy for the week, the same thing in two dishes as one line. */
export function bagOf(week: Dish[], people: number): Bag {
  const bag = new Map<string, BagLine>();
  const home = new Map<string, BagLine>();
  let apart = 0;
  const put = (to: Map<string, BagLine>, item: KitchenItem, day: number, need: KitchenNeed, servings: number) => {
    const key = `${item.id}|${item.name}`;
    let line = to.get(key);
    if (!line) {
      line = { key, name: item.name.charAt(0).toLocaleUpperCase() + item.name.slice(1), group: groupOf(item), days: [], perDay: [], parts: [] };
      to.set(key, line);
    }
    const parts = need.amounts.map((a) => asSold(item.id, { qty: (a.qty * people) / (servings || people), unit: a.unit }));
    const at = line.days.indexOf(day);
    if (at >= 0) line.perDay[at].push(...parts);
    else {
      line.days.push(day);
      line.perDay.push(parts);
    }
  };
  const open: [Dish, number, KitchenNeed][] = [];
  week.forEach((dish, day) => {
    for (const need of dish.needs) {
      if (!need.item.staple) apart++;
      if (need.or.length && !need.item.staple) open.push([dish, day, need]);
      else put(need.item.staple ? home : bag, need.item, day, need, dish.servings);
    }
  });
  // "Sour cream or yogurt": take the one that is in the bag already.
  for (const [dish, day, need] of open) {
    const there = [need.item, ...need.or].find((i) => bag.has(`${i.id}|${i.name}`));
    put(bag, there ?? need.item, day, need, dish.servings);
  }
  const finish = (m: Map<string, BagLine>) =>
    [...m.values()].map((l) => {
      const order = l.days.map((day, i) => ({ day, parts: l.perDay[i] })).sort((a, b) => a.day - b.day);
      return { ...l, days: order.map((o) => o.day), perDay: order.map((o) => o.parts), parts: sumParts(l.perDay.flat()).map(whole) };
    });
  const lines = finish(bag).sort((a, b) => bagGroups.indexOf(a.group) - bagGroups.indexOf(b.group) || b.days.length - a.days.length || a.days[0] - b.days[0]);
  return { lines, home: finish(home).sort((a, b) => b.days.length - a.days.length), apart };
}

/* ---------- Dates ---------- */

const DAY = 86_400_000;
export const dayOf = (monday: string, day: number): Date => new Date(Date.parse(`${monday}T00:00:00Z`) + day * DAY);

/** Monday of the week to plan (UTC, "2027-01-04"). From Friday on it is the coming week, in time for the shopping. */
export function weekStart(now: Date): string {
  const day = (now.getUTCDay() + 6) % 7;
  return new Date(now.getTime() + ((day > 3 ? 7 : 0) - day) * DAY).toISOString().slice(0, 10);
}

/** True until the last dinner of that week has been eaten. */
export const isOn = (monday: string, now: Date): boolean => now.getTime() < dayOf(monday, DAYS).getTime();

const DATES: Record<Locale, string> = { en: "en-GB", es: "es-ES", fr: "fr-FR", de: "de-DE" };

export type WeekDates = { monday: string; days: { short: string; long: string; date: string; month: string }[]; range: string };

/**
 * The days of a week in words. What a page shows first is worked out on the server and handed over, because the
 * browser may put other spaces and dots in a date.
 */
export function weekDates(monday: string, locale: Locale): WeekDates {
  const write = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(DATES[locale], { ...options, timeZone: "UTC" });
  const [short, long, date, month] = [write({ weekday: "short" }), write({ weekday: "long" }), write({ day: "numeric" }), write({ month: "short" })];
  const bare = (d: string) => d.replace(/\.$/, "");
  const days = Array.from({ length: DAYS }, (_, i) => dayOf(monday, i));
  return {
    monday,
    days: days.map((d) => ({ short: bare(short.format(d)), long: long.format(d), date: bare(date.format(d)), month: bare(month.format(d)) })),
    range: write({ day: "numeric", month: "long", year: "numeric" }).formatRange(days[0], days[DAYS - 1]),
  };
}
