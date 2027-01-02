/**
 * The visitor's shopping list. Everything lives in the browser (localStorage), like saved recipes.
 *
 * Recipes go into the basket with the servings the cook chose. The list itself is worked out from the
 * basket every time (the same ingredient in several recipes becomes one line with the amounts added up),
 * and what the cook did to a line (ticked it, changed the amount, took it off) is kept per line in
 * `marks`, so it survives when servings change or another recipe is added. Lines the cook types in
 * themselves are `own` items. Store sections ("Dairy", "Fruit & vegetables" …) come from the AI once
 * per ingredient name and are remembered in `fm:shop:aisles`.
 */
import type { Locale } from "./i18n";
import type { Unit } from "./recipes";
import { formatAmount, type UnitSystem } from "./units";

export const aisles = ["vegetables", "fruit", "bakery", "meat", "dairy", "frozen", "pantry", "spices", "drinks", "other"] as const;
export type Aisle = (typeof aisles)[number];
export const isAisle = (v: unknown): v is Aisle => typeof v === "string" && (aisles as readonly string[]).includes(v);

export type ShopIngredient = { qty: number | null; unit: Unit | null; name: string };

export type ShopRecipe = {
  id: string;
  locale: Locale;
  title: string;
  href: string;
  /** Servings the ingredient amounts below are written for. */
  baseServings: number;
  /** Servings the cook wants to make. */
  servings: number;
  ingredients: ShopIngredient[];
  /** True when the cook's own AI version was on screen when it was added. */
  mine?: boolean;
  added: number;
};

export type Part = { qty: number; unit: Unit | null };

/** What the cook changed on a line worked out from the basket. */
export type Mark = { checked?: boolean; removed?: boolean; parts?: Part[]; name?: string };

export type OwnItem = { id: string; name: string; amount: string; checked: boolean; aisle?: Aisle; added: number };

export type ShopState = { v: 1; recipes: ShopRecipe[]; marks: Record<string, Mark>; own: OwnItem[] };

/** One line on the list as shown. */
export type ShopLine = {
  /** "r:<key>" for lines from recipes, "o:<id>" for the cook's own. */
  ref: string;
  name: string;
  /** Normalised name, used to look up the store section. */
  key: string;
  parts: Part[];
  /** Free-text amount (own items). */
  amount: string;
  checked: boolean;
  own: boolean;
  /** Recipe titles the line comes from. */
  from: string[];
  /** Section chosen for an own item; recipe lines use the shared section memory. */
  aisle?: Aisle;
  edited: boolean;
};

const KEY = "fm:shop";
const AISLE_KEY = "fm:shop:aisles";
const EVENT = "fm:shop-changed";
const EMPTY: ShopState = { v: 1, recipes: [], marks: {}, own: [] };

/* ---------- Storage ---------- */

let cache: { raw: string | null; state: ShopState } | null = null;

function parse(raw: string | null): ShopState {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<ShopState>;
    return {
      v: 1,
      recipes: Array.isArray(v.recipes) ? v.recipes.filter((r) => r && typeof r.id === "string") : [],
      marks: v.marks && typeof v.marks === "object" ? v.marks : {},
      own: Array.isArray(v.own) ? v.own.filter((o) => o && typeof o.id === "string") : [],
    };
  } catch {
    return EMPTY;
  }
}

export function readShop(): ShopState {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    /* storage blocked */
  }
  if (cache && cache.raw === raw) return cache.state;
  const state = parse(raw);
  cache = { raw, state };
  return state;
}

export const serverShop = () => EMPTY;

export function writeShop(next: ShopState) {
  // Marks for lines no longer on the list are dropped, so they cannot come back to life later.
  const keys = new Set(next.recipes.flatMap((r) => r.ingredients.map((i) => lineKey(i.name))));
  const marks: Record<string, Mark> = {};
  for (const [k, m] of Object.entries(next.marks)) if (keys.has(k)) marks[k] = m;
  const clean: ShopState = { ...next, marks };
  const raw = JSON.stringify(clean);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    /* storage full or blocked: keep it for this page at least */
  }
  cache = { raw, state: clean };
  window.dispatchEvent(new Event(EVENT));
}

export function updateShop(fn: (s: ShopState) => ShopState) {
  writeShop(fn(readShop()));
}

/** For useSyncExternalStore: fires on changes in this tab and in other tabs. */
export function subscribeShop(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === AISLE_KEY || e.key === null) cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/* ---------- Basket ---------- */

export function addRecipe(recipe: Omit<ShopRecipe, "added">) {
  updateShop((s) => {
    const others = s.recipes.filter((r) => r.id !== recipe.id);
    return { ...s, recipes: [...others, { ...recipe, added: Date.now() }] };
  });
}

export function removeRecipe(id: string) {
  updateShop((s) => ({ ...s, recipes: s.recipes.filter((r) => r.id !== id) }));
}

export function setRecipeServings(id: string, servings: number) {
  updateShop((s) => ({
    ...s,
    recipes: s.recipes.map((r) => (r.id === id ? { ...r, servings: Math.max(1, Math.min(48, servings)) } : r)),
  }));
}

/* ---------- Store sections ---------- */

type AisleMemory = Partial<Record<Locale, Record<string, Aisle>>>;

let aisleCache: { raw: string | null; value: AisleMemory } | null = null;

export function readAisles(): AisleMemory {
  if (typeof window === "undefined") return {};
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(AISLE_KEY);
  } catch {
    /* blocked */
  }
  if (aisleCache && aisleCache.raw === raw) return aisleCache.value;
  let value: AisleMemory = {};
  try {
    value = raw ? (JSON.parse(raw) as AisleMemory) : {};
  } catch {
    value = {};
  }
  aisleCache = { raw, value };
  return value;
}

export function rememberAisles(locale: Locale, found: Record<string, Aisle>) {
  const all = readAisles();
  const mine = { ...(all[locale] ?? {}), ...found };
  // Keep the memory small: the newest 600 names per language.
  const entries = Object.entries(mine);
  const trimmed = Object.fromEntries(entries.slice(Math.max(0, entries.length - 600)));
  const raw = JSON.stringify({ ...all, [locale]: trimmed });
  try {
    window.localStorage.setItem(AISLE_KEY, raw);
  } catch {
    /* ignore */
  }
  aisleCache = { raw, value: JSON.parse(raw) as AisleMemory };
  window.dispatchEvent(new Event(EVENT));
}

/* ---------- Working out the list ---------- */

/** Words that only describe what comes after the comma: "boneless, skinless chicken thighs". */
const DESCRIBING =
  /^(?:(?:boneless|skinless|bone[- ]in|skin[- ]on|thick|thin|large|small|ripe|firm|dried|fresh|raw|dicke|dünne|breite|große|kleine|reife|feste|frische|getrocknete|geschälte)(?:\s+|$))+$/i;

/** "Onion, finely chopped (optional)" → "Onion". */
export function baseName(name: string): string {
  const parts = name
    .replace(/\([^)]*\)/g, " ")
    .split(/([,;:]| – | - )/)
    .map((p) => p.replace(/\s+/g, " "));
  let cut = parts[0].trim();
  for (let i = 1; i + 1 < parts.length && DESCRIBING.test(cut.split(", ").at(-1)!); i += 2) cut = `${cut}, ${parts[i + 1].trim()}`;
  const n = cut || name.trim();
  return n.charAt(0).toLocaleUpperCase() + n.slice(1);
}

export function lineKey(name: string): string {
  return baseName(name)
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Tap water is never bought. */
const NOT_BOUGHT = /^(?:(?:cold|hot|warm|lukewarm|boiling|ice|tap) )?water$|^agua(?: (?:fria|caliente|tibia|hirviendo))?$|^eau(?: (?:froide|chaude|tiede|bouillante))?$|^(?:(?:kaltes|heisses|heißes|warmes|lauwarmes|kochendes) )?wasser$/;

type Family = "g" | "ml" | "spoon" | "pc" | Unit;
function family(unit: Unit | null): Family {
  if (unit === "g" || unit === "kg") return "g";
  if (unit === "ml" || unit === "l") return "ml";
  if (unit === "tsp" || unit === "tbsp") return "spoon";
  if (unit === null || unit === "pc") return "pc";
  return unit;
}

/** Amount in the family's base unit (g, ml, tsp, pieces …). */
function toBase(qty: number, unit: Unit | null): number {
  if (unit === "kg" || unit === "l") return qty * 1000;
  if (unit === "tbsp") return qty * 3;
  return qty;
}

function fromBase(f: Family, v: number): Part {
  if (f === "g") return { qty: v, unit: "g" };
  if (f === "ml") return { qty: v, unit: "ml" };
  if (f === "spoon") return v >= 3 ? { qty: v / 3, unit: "tbsp" } : { qty: v, unit: "tsp" };
  if (f === "pc") return { qty: v, unit: null };
  return { qty: v, unit: f };
}

/** Adds up parts per kind of unit: 200 g + 0.1 kg → 300 g; 1 tbsp + 1 tsp → 4 tsp. */
export function sumParts(parts: Part[]): Part[] {
  const totals = new Map<Family, number>();
  for (const p of parts) totals.set(family(p.unit), (totals.get(family(p.unit)) ?? 0) + toBase(p.qty, p.unit));
  return [...totals].map(([f, v]) => fromBase(f, v));
}

export function formatParts(parts: Part[], locale: Locale, system: UnitSystem): string {
  return parts
    .map((p) => formatAmount(p.qty, p.unit, 1, locale, system).amount)
    .filter(Boolean)
    .join(" + ");
}

/** A sensible step for the − / + buttons on a line. */
function stepFor(p: Part): number {
  const f = family(p.unit);
  if (f === "g" || f === "ml") {
    const base = toBase(p.qty, p.unit);
    const step = base < 100 ? 25 : base < 500 ? 50 : 100;
    return p.unit === "kg" || p.unit === "l" ? step / 1000 : step;
  }
  return p.qty < 1 ? 0.5 : 1;
}

export function stepParts(parts: Part[], dir: 1 | -1): Part[] {
  if (!parts.length) return dir > 0 ? [{ qty: 1, unit: null }] : parts;
  const [first, ...rest] = parts;
  const step = stepFor(first);
  const next = Math.round((first.qty + dir * step) / step) * step;
  if (next <= 0) return parts;
  return [{ ...first, qty: next }, ...rest];
}

/** The list as shown: lines from the basket (merged, scaled, with the cook's marks) and own items. */
export function shopLines(s: ShopState): ShopLine[] {
  const merged = new Map<string, { name: string; parts: Part[]; from: string[]; noAmount: boolean }>();
  for (const r of s.recipes) {
    const scale = r.baseServings > 0 ? r.servings / r.baseServings : 1;
    for (const ing of r.ingredients) {
      const key = lineKey(ing.name);
      if (!key || NOT_BOUGHT.test(key)) continue;
      const entry = merged.get(key) ?? { name: baseName(ing.name), parts: [], from: [], noAmount: false };
      if (ing.qty !== null && ing.qty > 0) entry.parts.push({ qty: ing.qty * scale, unit: ing.unit });
      else entry.noAmount = true;
      if (!entry.from.includes(r.title)) entry.from.push(r.title);
      merged.set(key, entry);
    }
  }
  const lines: ShopLine[] = [];
  for (const [key, e] of merged) {
    const mark = s.marks[key] ?? {};
    if (mark.removed) continue;
    lines.push({
      ref: `r:${key}`,
      key,
      name: mark.name ?? e.name,
      parts: mark.parts ?? sumParts(e.parts),
      amount: "",
      checked: Boolean(mark.checked),
      own: false,
      from: e.from,
      edited: Boolean(mark.parts || mark.name),
    });
  }
  for (const o of s.own) {
    lines.push({
      ref: `o:${o.id}`,
      key: lineKey(o.name),
      name: o.name,
      parts: [],
      amount: o.amount,
      checked: o.checked,
      own: true,
      from: [],
      aisle: o.aisle,
      edited: false,
    });
  }
  return lines;
}

/** Changes one line, whichever kind it is. */
export function changeLine(s: ShopState, ref: string, change: { checked?: boolean; removed?: boolean; name?: string; parts?: Part[]; amount?: string }): ShopState {
  if (ref.startsWith("o:")) {
    const id = ref.slice(2);
    if (change.removed) return { ...s, own: s.own.filter((o) => o.id !== id) };
    return {
      ...s,
      own: s.own.map((o) =>
        o.id === id
          ? {
              ...o,
              ...(change.checked !== undefined ? { checked: change.checked } : {}),
              ...(change.name !== undefined ? { name: change.name } : {}),
              ...(change.amount !== undefined ? { amount: change.amount } : {}),
            }
          : o,
      ),
    };
  }
  const key = ref.slice(2);
  const mark: Mark = { ...(s.marks[key] ?? {}) };
  if (change.checked !== undefined) mark.checked = change.checked;
  if (change.removed) mark.removed = true;
  if (change.name !== undefined) mark.name = change.name;
  if (change.parts !== undefined) mark.parts = change.parts;
  return { ...s, marks: { ...s.marks, [key]: mark } };
}

/** Lines still to buy, for the badge in the header. */
export function leftToBuy(s: ShopState): number {
  return shopLines(s).filter((l) => !l.checked).length;
}

/** Plain text for copying or sharing, grouped by store section. */
export function listAsText(
  lines: ShopLine[],
  aisleOf: (l: ShopLine) => Aisle,
  aisleNames: Record<Aisle, string>,
  locale: Locale,
  system: UnitSystem,
  title: string,
): string {
  const out = [title];
  for (const a of aisles) {
    const here = lines.filter((l) => !l.checked && aisleOf(l) === a);
    if (!here.length) continue;
    out.push("", aisleNames[a]);
    for (const l of here) {
      const amt = l.own ? l.amount : formatParts(l.parts, locale, system);
      out.push(`☐ ${l.name}${amt ? ` – ${amt}` : ""}`);
    }
  }
  return out.join("\n");
}
