import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { categories } from "./i18n";
import { diets, units, type DraftRecipe } from "./draft";

export const AI_MODEL = "claude-opus-5-5";

const STYLE = `You write recipes for Forkmundo, an independent everyday-cooking site in English, Spanish, French and German.
House style:
- The recipe comes first. No life stories, no filler, no claims you cannot know (no "my grandmother", no "tested 20 times").
- Exact metric quantities. Units are one of: ${units.join(", ")}, or null (for "salt, to taste" style lines, use qty null and unit null).
- Every step is one clear action and says what the cook should see, smell or hear before moving on, with times.
- Write oven temperatures as {{t:200}} (degrees Celsius) and pan or tin sizes as {{cm:23}} or {{cm:23x13}}. Never write °C, °F or inches yourself.
- description: one sentence for search results and cards, at most 155 characters.
- intro: 2–3 sentences on what makes the dish good.
- keywords: 3–6 search phrases a home cook would type.
- Nutrition is per serving and approximate; estimate it from the ingredients.
- Recipes must be original writing. Do not copy text from other sites or books.`;

const ingredientLine = z.object({
  kind: z.enum(["item", "group"]).describe('"group" is a sub-heading such as "For the sauce"; qty and unit are then null'),
  qty: z.number().nullable(),
  unit: z.enum(units as [string, ...string[]]).nullable(),
  name: z.string().describe('The ingredient and its preparation, e.g. "onion, finely chopped"'),
});

export const englishRecipeSchema = z.object({
  title: z.string(),
  description: z.string(),
  intro: z.string(),
  cuisine: z.string(),
  keywords: z.array(z.string()),
  category: z.enum(categories),
  diets: z.array(z.enum(diets)),
  prepMinutes: z.number().int(),
  cookMinutes: z.number().int(),
  restMinutes: z.number().int().describe("Extra waiting time such as chilling or resting; 0 if none"),
  servings: z.number().int(),
  nutrition: z.object({ kcal: z.number(), protein: z.number(), carbs: z.number(), fat: z.number() }),
  ingredients: z.array(ingredientLine),
  steps: z.array(z.string()),
  tips: z.array(z.string()),
});
export type EnglishRecipe = z.infer<typeof englishRecipeSchema>;

const localeVersion = z.object({
  slug: z.string().describe("URL slug in this language: lowercase a-z, 0-9 and dashes, no accents"),
  title: z.string(),
  description: z.string(),
  intro: z.string(),
  cuisine: z.string(),
  keywords: z.array(z.string()),
  ingredients: z
    .array(z.string())
    .describe("One name per English ingredient line, same order and same count, group headings included"),
  steps: z.array(z.string()),
  tips: z.array(z.string()),
});

export const translationSchema = z.object({ es: localeVersion, fr: localeVersion, de: localeVersion });
export type Translation = z.infer<typeof translationSchema>;

/** The English part of a draft, as the model sees it. */
export function englishView(d: DraftRecipe): EnglishRecipe {
  const en = d.locales.en;
  return {
    title: en?.title ?? "",
    description: en?.description ?? "",
    intro: en?.intro ?? "",
    cuisine: en?.cuisine ?? "",
    keywords: en?.keywords ?? [],
    category: d.category,
    diets: d.diets ?? [],
    prepMinutes: d.prepMinutes,
    cookMinutes: d.cookMinutes,
    restMinutes: d.restMinutes ?? 0,
    servings: d.servings,
    nutrition: d.nutrition,
    ingredients: d.ingredients.map((i) =>
      "group" in i
        ? { kind: "group" as const, qty: null, unit: null, name: i.group.en ?? "" }
        : { kind: "item" as const, qty: i.qty, unit: i.unit, name: i.en ?? "" },
    ),
    steps: en?.steps ?? [],
    tips: en?.tips ?? [],
  };
}

let client: Anthropic | null = null;
export function anthropic(): Anthropic {
  // Reads ANTHROPIC_API_KEY from the environment.
  client ??= new Anthropic();
  return client;
}

export class AiError extends Error {}

/** One structured-output call to Claude. Throws AiError with a message that can be shown to the user. */
export async function run<T>(schema: z.ZodType<T>, system: string, user: string, effort: "low" | "medium"): Promise<T> {
  const response = await anthropic().beta.messages.parse({
    model: AI_MODEL,
    max_tokens: 16000,
    // If the model declines, the API retries the same request on a fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort, format: betaZodOutputFormat(schema) },
    system,
    messages: [{ role: "user", content: user }],
  });
  if (response.stop_reason === "refusal") throw new AiError("The AI declined this request. Try wording it differently.");
  if (response.stop_reason === "max_tokens") throw new AiError("The answer was too long. Try a smaller change.");
  if (!response.parsed_output) throw new AiError("The AI returned something unexpected. Please try again.");
  return response.parsed_output as T;
}

/** Applies a free-text instruction to the English recipe (or writes a new one from an empty draft). */
export async function editRecipe(draft: DraftRecipe, instruction: string): Promise<EnglishRecipe> {
  const current = englishView(draft);
  const isEmpty = !current.title && current.ingredients.every((i) => !i.name);
  const user = isEmpty
    ? `Write a new recipe from this brief:\n\n${instruction}`
    : `Here is the current English recipe as JSON:\n\n${JSON.stringify(current, null, 2)}\n\n` +
      `Apply this change and return the whole updated recipe. Keep everything the instruction does not ask you to change exactly as it is.\n\nChange: ${instruction}`;
  return run(englishRecipeSchema, STYLE, user, "medium");
}

/** Writes the Spanish, French and German versions from the English recipe. */
export async function translateRecipe(draft: DraftRecipe): Promise<Translation> {
  const en = englishView(draft);
  const system = `${STYLE}

You now localise a finished English recipe into Spanish (Spain), French (France) and German (Germany).
Write each version as a native food writer of that language would: natural cooking vocabulary and phrasing, not word-for-word translation.
Keep quantities, units and the {{t:..}} / {{cm:..}} tokens exactly as they are. Use the informal "du" in German and "tú" in Spanish, and "vous" in French.
Each language gets its own slug and its own search keywords.`;
  const out = await run(
    translationSchema,
    system,
    `English recipe:\n\n${JSON.stringify(en, null, 2)}\n\nThere are ${en.ingredients.length} ingredient lines; return exactly ${en.ingredients.length} names per language, in the same order.`,
    "low",
  );
  for (const l of ["es", "fr", "de"] as const) {
    if (out[l].ingredients.length !== en.ingredients.length) {
      throw new AiError(`The ${l} translation has the wrong number of ingredients. Please try again.`);
    }
  }
  return out;
}

// ------------------------------------------------------------------ blog posts

const POST_STYLE = `You write blog posts for Forkmundo, an independent everyday-cooking site in English, Spanish, French and German.
House style:
- Useful first: kitchen know-how, ingredient guides, techniques, round-ups. Every paragraph should teach or help the reader decide something.
- Friendly and direct, short paragraphs, no filler, no clickbait. No invented personal stories or claims you cannot know ("my grandmother", "we tested 50 times").
- Original writing only. Do not copy text from other sites or books.
- description: one sentence for search results and cards, at most 155 characters.
- body: Markdown with only these features: "## " and "### " headings (never "# "), paragraphs separated by a blank line, "- " or "1. " lists,
  "> " quotes, **bold**, *italic*, [link text](https://…) links, and "![alt text](https://…)" image lines.
  To show one of the site's recipes as a card, put {{recipe:<recipe id>}} on its own line. Use only ids from the list you are given.
- Do not repeat the title as a heading at the top of the body.
- Use metric measurements and degrees Celsius.`;

export const englishPostSchema = z.object({
  title: z.string(),
  description: z.string(),
  body: z.string().describe("The article in the Markdown subset described in the instructions"),
});
export type EnglishPost = z.infer<typeof englishPostSchema>;

const postLocaleVersion = z.object({
  slug: z.string().describe("URL slug in this language: lowercase a-z, 0-9 and dashes, no accents"),
  title: z.string(),
  description: z.string(),
  body: z.string(),
});
export const postTranslationSchema = z.object({ es: postLocaleVersion, fr: postLocaleVersion, de: postLocaleVersion });
export type PostTranslation = z.infer<typeof postTranslationSchema>;

export type RecipeRef = { id: string; title: string };

const recipeList = (recipes: RecipeRef[]) =>
  recipes.length
    ? `Recipes on the site that you may show with {{recipe:<id>}} (id: title):\n${recipes
        .slice(0, 300)
        .map((r) => `${r.id}: ${r.title}`)
        .join("\n")}`
    : "There are no site recipes to link to yet, so do not use {{recipe:...}}.";

/** Applies a free-text instruction to the English post (or writes a new one from an empty post). */
export async function editPost(post: EnglishPost, instruction: string, recipes: RecipeRef[]): Promise<EnglishPost> {
  const isEmpty = !post.title.trim() && !post.body.trim();
  const user = isEmpty
    ? `Write a new blog post from this brief:\n\n${instruction}\n\n${recipeList(recipes)}`
    : `Here is the current English post as JSON:\n\n${JSON.stringify(post, null, 2)}\n\n${recipeList(recipes)}\n\n` +
      `Apply this change and return the whole updated post. Keep everything the instruction does not ask you to change exactly as it is.\n\nChange: ${instruction}`;
  return run(englishPostSchema, POST_STYLE, user, "medium");
}

/** Writes the Spanish, French and German versions of an English post. */
export async function translatePost(post: EnglishPost): Promise<PostTranslation> {
  const system = `${POST_STYLE}

You now localise a finished English blog post into Spanish (Spain), French (France) and German (Germany).
Write each version as a native food writer of that language would, not word for word. Keep the Markdown structure.
Keep every {{recipe:...}} line, image URL and link URL exactly as it is. Use "du" in German, "tú" in Spanish and "vous" in French.
Each language gets its own slug.`;
  return run(postTranslationSchema, system, `English post:\n\n${JSON.stringify(post, null, 2)}`, "low");
}
