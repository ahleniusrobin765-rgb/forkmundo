/** Looks at a photo of a fridge (server only): which foods are in it, and where. */
import { AI_MODEL, AiError, anthropic } from "./ai";
import type { Spotted } from "./fridge-photo";
import { foodOfItem, foods } from "./kitchen/foods";
import { items } from "./kitchen/register";

/** The foods on the shelves, each with everything it stands for. */
const shelf = foods.map((f) => {
  const names = new Set([f.name.en, ...f.items.map((id) => items.get(id)?.name.en ?? "")].filter(Boolean).map((n) => n.toLowerCase()));
  return `${f.id}: ${[...names].join(", ")}`;
});

/** The rest of the register, without what every kitchen has. Their ids say what they are. */
const others = [...items.values()].filter((i) => (i.kind === "fresh" || i.kind === "pantry") && !foodOfItem.has(i.id) && i.id !== "game").map((i) => i.id);

const known = new Set([...foods.map((f) => f.id), ...others]);

const SYSTEM = `Somebody has taken a photo of their fridge, freezer, cupboard or shopping. You say which foods are in it, so that a recipe site can show what they can cook.

Look only for the foods on these lists. First comes the id of a food, then what it stands for:
${shelf.join("\n")}

The ids on this list say what they stand for:
${others.join(", ")}

How to look:
- Go through the photo shelf by shelf, from the top to the bottom and from the left to the right, with the door and the drawers.
- Name a food when you can see it, or read it on its package. Labels can be in any language.
- Leave a food out when you are not sure. A wrong one is worse than a missing one.
- Ready meals, soups, sauces, spreads, juices, drinks, snacks and sweets are not the food they are made of or named after: tomato soup is not tomato, orange juice is not orange, oat drink is not milk.
- Name each food once, where it shows best, also when there is more of it.

Answer with one line for each food and nothing else: the id, then where its middle is as x and y in pixels from the top left corner of the photo. For example:
milk 412 880
If none of the foods is in the photo, answer with the word none.`;

/** "milk 412 880" → where the milk is, as a share of the photo. */
function readLine(line: string, width: number, height: number): Spotted | null {
  const m = /^[\s*-]*([a-z][a-z-]*)[\s:,(]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/.exec(line);
  if (!m || !known.has(m[1])) return null;
  const share = (n: string, of: number) => Math.round(Math.min(1, Number(n) / of) * 1000) / 1000;
  return { id: m[1], x: share(m[2], width), y: share(m[3], height) };
}

/** Gives the foods one by one, while the photo is being read. Throws AiError with a message for the log. */
export async function* spotFoods(photo: { jpeg: Uint8Array; width: number; height: number }, signal: AbortSignal): AsyncGenerator<Spotted> {
  const { width, height } = photo;
  const stream = anthropic().beta.messages.stream(
    {
      model: AI_MODEL,
      max_tokens: 4000,
      // If the model declines, the API retries the same request on a fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: Buffer.from(photo.jpeg).toString("base64") } },
            { type: "text", text: `The photo is ${width} pixels wide and ${height} pixels high. Which of the foods are in it?` },
          ],
        },
      ],
    },
    { signal },
  );

  const seen = new Set<string>();
  let rest = "";
  for await (const event of stream) {
    if (event.type !== "content_block_delta" || event.delta.type !== "text_delta") continue;
    rest += event.delta.text;
    const lines = rest.split("\n");
    rest = lines.pop()!;
    for (const line of lines) {
      const food = readLine(line, width, height);
      if (!food || seen.has(food.id)) continue;
      seen.add(food.id);
      yield food;
    }
  }
  const last = readLine(rest, width, height);
  if (last && !seen.has(last.id)) yield last;
  const { stop_reason } = await stream.finalMessage();
  if (stop_reason === "refusal") throw new AiError("refused");
}
