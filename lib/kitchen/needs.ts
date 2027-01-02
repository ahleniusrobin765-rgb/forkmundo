/**
 * What you have to have at home to cook a recipe, worked out from its ingredient list with the ingredient register.
 * Server only.
 */
import type { Locale } from "../i18n";
import type { Recipe, Unit } from "../recipes";
import { itemFor, items, type Item } from "./register";

export type Amount = { qty: number; unit: Unit | null };

export type Need = {
  /** Null when the register does not know the line; then `line` says what it is. */
  item: Item | null;
  /** Does just as well: "sour cream or Greek yogurt". */
  or: Item[];
  /** In most kitchens already, or there is something there that does just as well. */
  staple: boolean;
  amounts: Amount[];
  /** The recipe's own words, per language. */
  line: Partial<Record<Locale, string>>;
};

/** Not the thing itself, although the register finds a familiar word in it. */
const NO_SWAP = /ice cream|icing sugar|apple juice|verjuice|cayenne chill/;

/**
 * "galangal or ginger" → ["ginger"], "Shaoxing wine (or dry sherry)" → ["dry sherry"]. Names of the same thing
 * ("gigantes or butter beans" in brackets), examples ("such as cod or hake") and soaking liquids do not count.
 */
function alternatives(line: string): string[] {
  const text = line
    .replace(/\((?!or )[^)]*\)/gi, " ")
    .replace(/\b(?:such as|for example|e\.g\.|soaked in)\b.*$/i, " ");
  return text
    .split(/\bor\b/i)
    .slice(1)
    .map((part) => part.split(/[,()]| and | plus | mixed /i)[0].trim())
    .filter((part) => part.length > 2 && !NO_SWAP.test(part));
}

/** The recipe's shopping needs: one entry per thing, in recipe order. Water and optional extras are left out. */
export function needsOf(recipe: Pick<Recipe, "ingredients">): Need[] {
  const out = new Map<string, Need>();
  for (const ing of recipe.ingredients) {
    if ("group" in ing) continue;
    const { qty, unit, ...line } = ing;
    const en = line.en ?? "";
    const item = items.get(itemFor(en) ?? "") ?? null;
    if (item?.kind === "skip") continue;
    const key = item?.id ?? Object.values(line).join("|").toLowerCase();
    if (!key) continue;
    const amounts = qty === null ? [] : [{ qty, unit }];
    const known = out.get(key);
    if (known) {
      known.amounts.push(...amounts);
      continue;
    }
    const or: Item[] = [];
    let staple = item?.kind === "staple";
    // The thing the dish is built on is never swapped: "pork loin or leg steaks" is not beef.
    if (item && !item.main && !staple) {
      for (const part of alternatives(en)) {
        const other = items.get(itemFor(part) ?? "");
        if (!other || other.id === item.id || other.main || or.includes(other)) continue;
        if (other.kind === "staple" || other.id === "water") staple = true;
        else if (other.kind !== "skip") or.push(other);
      }
    }
    out.set(key, { item, or, staple, amounts, line });
  }
  return [...out.values()];
}
