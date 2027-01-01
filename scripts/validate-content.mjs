// Checks every recipe file: all four languages present, unique slugs per language,
// same number of steps in every language, no unknown units, description length for SEO,
// the optional hand-written drink pairings, and the plans of the dinner party menus.
import fs from "node:fs";
import path from "node:path";
import { evenings, problemsOf } from "../lib/evenings.ts";

const dir = path.join(process.cwd(), "content", "recipes");
const locales = ["en", "es", "fr", "de"];
const units = new Set(["g", "kg", "ml", "l", "tsp", "tbsp", "pc", "clove", "pinch", "can", "bunch", "slice", null]);
const drinkKinds = new Set(["redWine", "whiteWine", "roseWine", "sparkling", "beer", "cider", "cocktail", "spirit", "soft", "tea", "coffee"]);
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
    checkDrinks(c.drinks, r.locales.en?.drinks, l, p);
  }
}

// Optional hand-written "What to drink with it" (locales.<lang>.drinks). Must match lib/drinks.ts.
function checkDrinks(d, en, l, p) {
  if (!d && !en) return;
  if (!d || !en) return p(`${l} drinks: present in ${d ? l : "en"} only`);
  if (typeof d.intro !== "string" || !d.intro.trim()) p(`${l} drinks: missing intro`);
  if (!Array.isArray(d.drinks) || d.drinks.length < 2 || d.drinks.length > 6) return p(`${l} drinks: need 2 to 6 drinks`);
  if (d.drinks.length !== en.drinks.length) return p(`${l} drinks: ${d.drinks.length} drinks, en has ${en.drinks.length}`);
  d.drinks.forEach((x, i) => {
    if (!drinkKinds.has(x.kind)) p(`${l} drinks[${i}]: unknown kind ${x.kind}`);
    if (typeof x.alcoholFree !== "boolean") p(`${l} drinks[${i}]: alcoholFree must be true or false`);
    for (const f of ["name", "style", "why"]) if (typeof x[f] !== "string" || !x[f].trim()) p(`${l} drinks[${i}]: missing ${f}`);
    if (x.name?.length > 80 || x.style?.length > 80 || x.why?.length > 280) p(`${l} drinks[${i}]: text too long`);
    const e = en.drinks[i];
    if (x.kind !== e.kind || x.alcoholFree !== e.alcoholFree) p(`${l} drinks[${i}]: kind or alcoholFree differs from en`);
  });
}

// One cook, one plan: nothing at the same time, every step of every recipe, and ready when it is served.
for (const e of evenings) {
  for (const problem of problemsOf(e)) problems.push(`evening ${e.id}: ${problem}`);
  for (const kind of ["cities", "patterns"]) if (!fs.existsSync(path.join("assets", kind, `${e.city}.svg`))) problems.push(`evening ${e.id}: no drawing in assets/${kind}`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`OK: ${fs.readdirSync(dir).filter((f) => f.endsWith(".json")).length} recipes valid`);
