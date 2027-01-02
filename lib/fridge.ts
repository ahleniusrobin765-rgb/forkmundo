/** What is in the fridge on "What can I cook with what I have?". */

/** Numbers in the food list (lib/kitchen/foods.ts), and things without a drawing by their id in the register. */
export type Ticked = { foods: number[]; extras: { id: string; name: string }[] };

/** A food that somebody has said, photographed or searched for. `food` is -1 when it has no drawing. */
export type Find = { food: number; id: string; name: string };

export const keyOf = (f: Pick<Find, "food" | "id">): string => (f.food >= 0 ? String(f.food) : f.id);

export const isIn = (now: Ticked, f: Pick<Find, "food" | "id">): boolean =>
  f.food >= 0 ? now.foods.includes(f.food) : now.extras.some((e) => e.id === f.id);

/** The fridge with some foods more and some fewer. New things without a drawing stand first in the cupboard. */
export function restock(now: Ticked, add: Find[], take: Find[] = []): Ticked {
  const out = new Set(take.map(keyOf));
  const next: Ticked = {
    foods: now.foods.filter((i) => !out.has(String(i))),
    extras: now.extras.filter((e) => !out.has(e.id)),
  };
  for (const f of add) {
    if (isIn(next, f)) continue;
    if (f.food >= 0) next.foods.push(f.food);
    else next.extras.unshift({ id: f.id, name: f.name });
  }
  return next;
}

/** "two onions" on a jar: with a capital letter. */
export const asName = (words: string): string => words.charAt(0).toLocaleUpperCase() + words.slice(1);
