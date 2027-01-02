/** Page titles and descriptions as search engines show them, where they differ from the text on the page. */
import { SITE_NAME, type Locale, type SectionKey } from "./i18n";

/** Google cuts titles at roughly 600 px, which is about this many characters. */
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 155;
const BRAND = ` | ${SITE_NAME}`;

/** The first title that fits together with the site name, else the first that fits without it, else the shortest. */
export function fitTitle(...candidates: string[]): string {
  const branded = candidates.find((c) => c.length + BRAND.length <= MAX_TITLE && !c.includes(SITE_NAME));
  if (branded) return branded + BRAND;
  return candidates.find((c) => c.length <= MAX_TITLE) ?? candidates.reduce((a, b) => (b.length < a.length ? b : a));
}

/** The word people add when they search for a dish, longest form first. */
const recipeForms: Record<Locale, ((dish: string) => string)[]> = {
  en: [(d) => `${d} Recipe`],
  es: [(d) => `${d}: receta paso a paso`, (d) => `${d}: receta`],
  fr: [(d) => `${d} : recette pas à pas`, (d) => `${d} : recette`],
  de: [(d) => `${d}: Rezept Schritt für Schritt`, (d) => `${d}: Rezept`],
};
const hasRecipeWord = /\b(?:recipes?|recetas?|recettes?|rezepte?)\b/i;

/** "Danish Flæskesteg (Christmas Roast Pork)" → "Danish Flæskesteg". */
const withoutAside = (title: string) => title.replace(/\s*\([^)]*\)\s*$/, "") || title;

export function recipeTitle(title: string, locale: Locale): string {
  const short = withoutAside(title);
  if (hasRecipeWord.test(title)) return fitTitle(title, short);
  const forms = recipeForms[locale];
  return fitTitle(...forms.map((f) => f(title)), ...(short === title ? [] : [title, ...forms.map((f) => f(short))]), title, short);
}

const readyIn: Record<Locale, (time: string) => string> = {
  en: (time) => `Ready in ${time}.`,
  es: (time) => `Lista en ${time}.`,
  fr: (time) => `Prête en ${time}.`,
  de: (time) => `Fertig in ${time}.`,
};

/** A recipe's description, with the time it takes when there is room and the text does not say so already. */
export function describeRecipe(description: string, time: string, locale: Locale): string {
  const text = `${description.trim()} ${readyIn[locale](time)}`;
  if (text.length > MAX_DESCRIPTION || !/[.!?]$/.test(description.trim())) return description;
  return /\d\s*(?:-\s*)?(?:min|h\b|hour|hora|heure|stunde)/i.test(description) ? description : text;
}

/** A text somebody else wrote, cut at a word where search engines would cut it. */
export function shorten(text: string): string {
  const s = text.replace(/\s+/g, " ").trim();
  return s.length <= MAX_DESCRIPTION ? s : `${s.slice(0, MAX_DESCRIPTION - 1).replace(/\s+\S*$/, "")}…`;
}

const examples: Record<Locale, { lead: string; and: string }> = {
  en: { lead: "Try", and: "and" },
  es: { lead: "Prueba:", and: "y" },
  fr: { lead: "À essayer :", and: "et" },
  de: { lead: "Zum Beispiel:", and: "und" },
};

/** A list's description followed by as many of its dishes as fit, so every list says what is in it. */
export function describeList(description: string, dishes: string[], locale: Locale): string {
  const { lead, and } = examples[locale];
  const names = dishes.map(withoutAside);
  for (let n = Math.min(4, names.length); n >= 2; n--) {
    // "y" becomes "e" before an i sound in Spanish.
    const joiner = locale === "es" && /^h?i(?!e)/i.test(names[n - 1]) ? "e" : and;
    const text = `${description} ${lead} ${names.slice(0, n - 1).join(", ")} ${joiner} ${names[n - 1]}.`;
    if (text.length <= MAX_DESCRIPTION) return text;
  }
  return description;
}

type Texts = { title: string; description: string };

export const sectionSeo: Partial<Record<SectionKey, Record<Locale, Texts>>> = {
  recipes: {
    en: {
      title: "All recipes: dinners, breakfasts, sides and bakes",
      description: "Browse every recipe on Forkmundo: pasta, chicken, meat, fish, vegetarian, breakfast, baking and sides, with clear steps in metric or US measurements.",
    },
    es: {
      title: "Todas las recetas: cenas, desayunos y postres",
      description: "Todas las recetas de Forkmundo: pasta, pollo, carne, pescado, platos vegetarianos, desayunos, repostería y guarniciones, con pasos claros.",
    },
    fr: {
      title: "Toutes les recettes : dîners, desserts et plus",
      description: "Toutes les recettes de Forkmundo : pâtes, poulet, viande, poisson, plats végétariens, petits-déjeuners, pâtisserie et accompagnements, étape par étape.",
    },
    de: {
      title: "Alle Rezepte: Abendessen, Frühstück und Gebäck",
      description: "Alle Rezepte auf Forkmundo: Pasta, Hähnchen, Fleisch, Fisch, Vegetarisches, Frühstück, Gebäck und Beilagen, mit klaren Schritten und genauen Mengen.",
    },
  },
  explore: {
    en: {
      title: "Explore recipes by country and category",
      description: "Find your next dinner: top 10 lists, recipes by country from Italy to Thailand, and collections such as curries, soups, vegan and 30-minute meals.",
    },
    es: {
      title: "Recetas por país y por categoría",
      description: "Encuentra tu próxima cena: listas top 10, recetas por país, de Italia a Tailandia, y colecciones de curris, sopas, platos veganos y en 30 minutos.",
    },
    fr: {
      title: "Recettes par pays et par catégorie",
      description: "Trouvez votre prochain dîner : des top 10, des recettes par pays, de l’Italie à la Thaïlande, et des idées de currys, soupes, plats véganes ou express.",
    },
    de: {
      title: "Rezepte nach Land und Kategorie",
      description: "Finde dein nächstes Abendessen: Top-10-Listen, Rezepte nach Ländern von Italien bis Thailand sowie Currys, Suppen, Veganes und 30-Minuten-Gerichte.",
    },
  },
  blog: {
    en: {
      title: "Food blog: cooking tips and ingredient guides",
      description: "Kitchen know-how, ingredient guides and ideas for what to cook next, with recipes from around the world to try straight away.",
    },
    es: {
      title: "Blog de cocina: trucos, guías e ideas",
      description: "Trucos de cocina, guías de ingredientes e ideas para lo próximo que vas a cocinar, con recetas de todo el mundo para probar ya.",
    },
    fr: {
      title: "Blog de cuisine : astuces, guides et idées",
      description: "Astuces de cuisine, guides des ingrédients et idées pour vos prochains repas, avec des recettes du monde entier à essayer tout de suite.",
    },
    de: {
      title: "Food-Blog: Küchentipps, Zutaten und Ideen",
      description: "Küchenwissen, Zutaten-Guides und Ideen für das, was du als Nächstes kochst, mit Rezepten aus aller Welt zum sofort Ausprobieren.",
    },
  },
};
