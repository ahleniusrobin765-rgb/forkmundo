// Checks every recipe file: all four languages present, unique slugs per language,
// same number of steps in every language, no unknown units, description length for SEO.
import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "content", "recipes");
const locales = ["en", "es", "fr", "de"];
const units = new Set(["g", "kg", "ml", "l", "tsp", "tbsp", "pc", "clove", "pinch", "can", "bunch", "slice", null]);
const slugs = Object.fromEntries(locales.map((l) => [l, new Map()]));
const problems = [];

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const r = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  const p = (msg) => problems.push(`${file}: ${msg}`);
  if (`${r.id}.json` !== file) p("id does not match file name");
  for (const ing of r.ingredients) {
    const names = ing.group ?? ing;
    for (const l of locales) if (!names[l]) p(`ingredient missing ${l}: ${JSON.stringify(ing).slice(0, 60)}`);
    if (!ing.group && !units.has(ing.unit)) p(`unknown unit ${ing.unit}`);
  }
  const stepCount = r.locales.en?.steps.length;
  for (const l of locales) {
    const c = r.locales[l];
    if (!c) {
      p(`missing locale ${l}`);
      continue;
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug)) p(`${l} slug not url-safe: ${c.slug}`);
    if (slugs[l].has(c.slug)) p(`${l} slug duplicates ${slugs[l].get(c.slug)}`);
    slugs[l].set(c.slug, file);
    if (c.steps.length !== stepCount) p(`${l} has ${c.steps.length} steps, en has ${stepCount}`);
    if (c.description.length > 170) p(`${l} description is ${c.description.length} chars (aim for <= 160)`);
    if (c.tips.length !== r.locales.en.tips.length) p(`${l} tip count differs from en`);
    for (const s of c.steps) if (/\{\{(?!t:\d+\}\}|cm:\d+(x\d+)?\}\})/.test(s)) p(`${l} bad token in step: ${s.slice(0, 50)}`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`OK: ${fs.readdirSync(dir).filter((f) => f.endsWith(".json")).length} recipes valid`);
