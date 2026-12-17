/**
 * Drink pairings shown under a recipe ("What to drink with it"). Safe to import in the browser.
 *
 * House recipes carry hand-written pairings in content/recipes/<id>.json (locales.<lang>.drinks).
 * Every other recipe gets AI-written pairings from /api/drinks, cached per recipe, language and version.
 */

export const drinkKinds = [
  "redWine",
  "whiteWine",
  "roseWine",
  "sparkling",
  "beer",
  "cider",
  "cocktail",
  "spirit",
  "soft",
  "tea",
  "coffee",
] as const;
export type DrinkKind = (typeof drinkKinds)[number];

export type Drink = {
  /** Picks the glass icon and colour. */
  kind: DrinkKind;
  /** True for drinks without alcohol, including alcohol-free beer and wine. */
  alcoholFree: boolean;
  /** The drink itself, generic (a style, grape or region, never a brand): "Albariño", "Crisp pilsner". */
  name: string;
  /** A few words of detail: "White wine · Galicia, Spain". */
  style: string;
  /** One sentence on why it works with the dish. */
  why: string;
};

export type DrinkPairing = {
  /** One sentence that sums up the idea behind the pairings. */
  intro: string;
  drinks: Drink[];
};

/** Reads a pairing from untrusted JSON (a recipe file, the API, the database). Returns null if unusable. */
export function readPairing(value: unknown): DrinkPairing | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const str = (s: unknown, max: number) => (typeof s === "string" ? s.trim().slice(0, max) : "");
  const drinks: Drink[] = [];
  for (const d of Array.isArray(v.drinks) ? v.drinks : []) {
    if (!d || typeof d !== "object") continue;
    const o = d as Record<string, unknown>;
    const kind = (drinkKinds as readonly string[]).includes(o.kind as string) ? (o.kind as DrinkKind) : "soft";
    const name = str(o.name, 80);
    if (!name) continue;
    drinks.push({ kind, alcoholFree: o.alcoholFree === true, name, style: str(o.style, 80), why: str(o.why, 280) });
  }
  if (!drinks.length) return null;
  return { intro: str(v.intro, 240), drinks: drinks.slice(0, 6) };
}
