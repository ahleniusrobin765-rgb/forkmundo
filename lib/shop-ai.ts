/** AI help for the shopping list (server only): store sections, and changing the list from a sentence. */
import { z } from "zod";
import { run } from "./ai";
import { languageNames, type Locale } from "./i18n";
import { aisles, type Aisle } from "./shop";

export const SHOP_LIMITS = { names: 80, name: 80, items: 150, text: 300 } as const;

const AISLE_HELP = `Store sections:
- vegetables: fresh vegetables, salad, potatoes, fresh herbs, mushrooms, garlic, ginger, chillies
- fruit: fresh fruit, lemons and limes, berries
- bakery: bread, rolls, tortillas, pitta, fresh pastry
- meat: meat, poultry, fish, seafood, cold cuts, tofu sold chilled
- dairy: milk, cream, butter, cheese, yoghurt, eggs, plant milks and yoghurts in the chilled section
- frozen: frozen vegetables, frozen fruit, frozen pastry, ice cream
- pantry: dry and tinned food, pasta, rice, flour, sugar, oil, vinegar, sauces, stock, nuts, baking supplies
- spices: dried spices, salt, pepper, dried herbs, spice mixes
- drinks: drinks, wine and beer for drinking, juice
- other: anything else (household, kitchen paper …)`;

const sortSchema = z.object({
  items: z.array(z.object({ name: z.string(), section: z.enum(aisles) })),
});

/** Puts ingredient names into store sections. Answers only for the names it was given. */
export async function sortIntoAisles(locale: Locale, names: string[]): Promise<Record<string, Aisle>> {
  const result = await run(
    sortSchema,
    `You sort a home cook's shopping list (written in ${languageNames[locale]}) into supermarket sections.\n${AISLE_HELP}\nReturn every name exactly as given, once, with its section.`,
    JSON.stringify(names),
    "low",
  );
  const asked = new Set(names);
  const out: Record<string, Aisle> = {};
  for (const i of result.items) if (asked.has(i.name)) out[i.name] = i.section;
  return out;
}

export type ListItemIn = { ref: string; name: string; amount: string; checked: boolean };

const updateSchema = z.object({
  understood: z.boolean().describe("false when the request is not about the shopping list or cannot be done"),
  clear: z.boolean().describe("true only when the cook asks to empty or clear the whole list"),
  remove: z.array(z.string()).describe("refs of lines to take off the list"),
  change: z
    .array(z.object({ ref: z.string(), name: z.string(), amount: z.string() }))
    .describe("lines whose name or amount should change; amount is free text such as '500 g' or '2', or '' for none"),
  add: z
    .array(z.object({ name: z.string(), amount: z.string(), section: z.enum(aisles) }))
    .describe("new lines; amount is free text or ''"),
});
export type ListUpdate = z.infer<typeof updateSchema>;

/** Changes the shopping list as the cook asks in one sentence ("I'm making tacos too", "no dairy"). */
export async function updateListWithAi(locale: Locale, items: ListItemIn[], text: string): Promise<ListUpdate> {
  const lang = languageNames[locale];
  return run(
    updateSchema,
    `You keep a home cook's shopping list on Forkmundo, a recipe site. The list is in ${lang}; write every new or changed name in ${lang}, short and plain ("Red onions", not a recipe line).
The cook tells you, in their own words, how to change the list. Do only that:
- To add what a dish needs, add the usual shopping items for it (for about 4 people unless told otherwise) that are not already on the list. Skip salt, pepper, water and cooking oil unless asked.
- To remove something, give the refs of the matching lines. "Without dairy" means remove the dairy lines (and add plant-based swaps only if asked).
- To change an amount, give the ref with the new name and amount.
- Never invent refs. Leave lines the cook did not mention alone.
- If the request has nothing to do with the shopping list, set understood to false and change nothing.
${AISLE_HELP}`,
    JSON.stringify({ request: text, list: items }),
    "low",
  );
}
