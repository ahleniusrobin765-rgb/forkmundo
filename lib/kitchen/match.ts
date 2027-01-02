/**
 * Dinner match: two people swipe on the same dishes. Nothing is stored on a server. The dishes and the answers are in
 * the part of the link after #, which browsers never send anywhere.
 */
import { isCountry } from "../countries";
import { pickDishes, type Dish, type KitchenData } from "./cook";
import { random } from "./week";

export const DECK = 12;
/** So many of the same kind in one deck, so that it is not all chicken. */
const MAX_KIND = 3;
const QUICK = 45;

export type DeckWish = { vegetarian: boolean; quick: boolean };
export const ANY: DeckWish = { vegetarian: false, quick: false };

/** Twelve dinners, each from another country as long as there are enough. Null when there are too few dishes. */
export function pickDeck(dishes: Dish[], wish: DeckWish, seed: string, avoid: ReadonlySet<string> = new Set()): Dish[] | null {
  const next = random(seed);
  const pool = dishes
    .filter(
      (d) =>
        d.category !== "breakfast" &&
        d.category !== "sides" &&
        d.category !== "baking" &&
        d.place &&
        isCountry(d.place.id) &&
        (!wish.vegetarian || d.vegetarian) &&
        (!wish.quick || d.minutes <= QUICK),
    )
    .map((d) => ({ d, at: next() + (avoid.has(d.id) ? 2 : 0) }))
    .sort((a, b) => a.at - b.at)
    .map((x) => x.d);
  if (pool.length < DECK) return null;
  const deck: Dish[] = [];
  const kinds = new Map<string, number>();
  for (const strict of [true, false]) {
    for (const d of pool) {
      if (deck.length === DECK) return deck;
      if (deck.includes(d)) continue;
      const many = kinds.get(d.category) ?? 0;
      if (strict && (many >= (wish.vegetarian ? DECK : MAX_KIND) || deck.some((x) => x.place!.id === d.place!.id))) continue;
      deck.push(d);
      kinds.set(d.category, many + 1);
    }
  }
  return deck.length === DECK ? deck : null;
}

/** Only what a card shows: the ingredients are left out. */
export const deckData = (data: KitchenData, ids: string[]): KitchenData =>
  pickDishes({ ...data, dishes: data.dishes.filter((d) => ids.includes(d[0])).map((d) => [d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], []]) }, ids);

/* ---------- The link ---------- */

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const CODE = 4;
const MASK = Math.ceil(DECK / 6);

const write = (n: number, length: number) => Array.from({ length }, (_, i) => ABC[(n >> (6 * i)) & 63]).join("");
const read = (s: string) => [...s].reduce((n, c, i) => n | (ABC.indexOf(c) << (6 * i)), 0);

/** Four letters for a dish. They are worked out from its id, so a link keeps working when new recipes are added. */
export function codeOf(id: string): string {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return write((h ^ (h >>> 24)) & 0xffffff, CODE);
}

export type Answers = (boolean | null)[];
export const NO_ANSWERS: Answers = Array<null>(DECK).fill(null);

/** The twelve dishes, then who wants what: one or two people's answers. */
export const writeMatch = (ids: string[], answers: Answers[]): string =>
  ids.map(codeOf).join("") + answers.map((a) => write(a.reduce((n, yes, i) => (yes ? n | (1 << i) : n), 0), MASK)).join("");

export function readMatch(hash: string): { codes: string[]; answers: Answers[] } | null {
  const size = DECK * CODE;
  if (!/^[\w-]+$/.test(hash) || (hash.length !== size + MASK && hash.length !== size + 2 * MASK)) return null;
  const codes = Array.from({ length: DECK }, (_, i) => hash.slice(i * CODE, (i + 1) * CODE));
  const answers: Answers[] = [];
  for (let at = size; at < hash.length; at += MASK) {
    const n = read(hash.slice(at, at + MASK));
    answers.push(Array.from({ length: DECK }, (_, i) => Boolean(n & (1 << i))));
  }
  return { codes, answers };
}
