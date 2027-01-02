/** What this visitor has sent to "From real kitchens", kept in their own browser only. */
import { isKey } from "./cooked-entry";

const STORE = "fm:cooked";
const KEPT = 40;

/** Cook mode asks the recipe page to open the form, and tells how long the cooking took if it knows. */
export const SHOW_EVENT = "fm:cooked";

export type Sent = {
  name: string;
  stars: number;
  minutes: number | null;
  comment: string;
  /** A tiny copy of the photo (data URL), to show it again. */
  thumb: string | null;
  at: number;
};

type Mine = {
  /** Shows the server that an entry is this visitor's own. */
  key: string;
  name: string;
  sent: Record<string, Sent>;
};

export function readMine(): Mine {
  try {
    const v = JSON.parse(window.localStorage.getItem(STORE) || "null") as Mine | null;
    if (v && isKey(v.key)) return { key: v.key, name: String(v.name ?? ""), sent: v.sent ?? {} };
  } catch {
    /* blocked or broken: start over */
  }
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  return { key, name: "", sent: {} };
}

/** Remembers what was sent for a recipe, or forgets it when `sent` is null. */
export function writeMine(mine: Mine, recipeId: string, sent: Sent | null): void {
  const { [recipeId]: _, ...rest } = mine.sent;
  const list = Object.entries(rest).sort((a, b) => b[1].at - a[1].at);
  const next: Mine = {
    ...mine,
    name: sent?.name ?? mine.name,
    sent: Object.fromEntries(sent ? [[recipeId, sent], ...list.slice(0, KEPT - 1)] : list),
  };
  try {
    window.localStorage.setItem(STORE, JSON.stringify(next));
  } catch {
    /* storage full or blocked: it is sent all the same, but cannot be taken back from here */
  }
}
