import { countryName, eveningHref, getEvenings } from "./evening-pages";
import { getExploreLinks } from "./explore";
import { getDict, sectionPath, type Locale } from "./i18n";
import { eveningsDict } from "./i18n-evenings";
import { getPosts, postHref, postSummary, type Post, type PostSummary } from "./posts";
import { getBrowsableRecipes, hasLanguage, summarize, type Recipe, type RecipeSummary } from "./recipes";
import { cardData, recipeHrefFor } from "./routes";
import { chapters, guideHref, pathText } from "./path";
import { toolLinks } from "./tools";

/**
 * Site search.
 *
 * Everything searchable is turned into SearchDocs by a "source" (one per kind of content).
 * Recipes and blog posts are searched today; to add another kind of content, write a source and
 * add it to `sources` below.
 */

export type SearchKind = "recipe" | "post";

/** A weighted piece of text. Higher weight = a match here counts more. */
export type SearchField = { text: string; weight: number };

export type SearchDoc = {
  kind: SearchKind;
  id: string;
  href: string;
  title: string;
  description: string;
  /** ISO date, used to break ties (newer first). */
  date: string;
  fields: SearchField[];
  /** Card data for recipes, so results can be shown with the normal recipe card. */
  card?: ReturnType<typeof cardData>;
  /** Card data for blog posts. */
  postCard?: { post: PostSummary; href: string; dateLabel: string; timeLabel: string };
};

export type SearchHit = Omit<SearchDoc, "fields"> & { score: number };

type SearchSource = (locale: Locale) => Promise<SearchDoc[]>;

const W = { title: 10, keywords: 6, category: 5, ingredients: 4, description: 3, author: 3, body: 1 } as const;

function recipeDoc(r: Recipe, locale: Locale): SearchDoc {
  const t = getDict(locale);
  const c = r.locales[locale]!;
  const summary: RecipeSummary = summarize(r, locale);
  const ingredients = r.ingredients.flatMap((i) => ("group" in i ? [] : [i[locale] ?? ""])).join(" ");
  const diets = (r.diets ?? []).join(" ");
  return {
    kind: "recipe",
    id: r.id,
    href: recipeHrefFor(locale, summary),
    title: c.title,
    description: c.description,
    date: r.published,
    card: cardData(locale, summary),
    fields: [
      { text: c.title, weight: W.title },
      { text: c.keywords.join(" "), weight: W.keywords },
      { text: `${t.categories[r.category]} ${c.cuisine} ${diets}`, weight: W.category },
      { text: ingredients, weight: W.ingredients },
      { text: c.description, weight: W.description },
      { text: r.author?.displayName ?? "", weight: W.author },
      { text: `${c.intro} ${c.tips.join(" ")}`, weight: W.body },
    ],
  };
}

const recipeSource: SearchSource = async (locale) =>
  (await getBrowsableRecipes()).filter((r) => hasLanguage(r, locale)).map((r) => recipeDoc(r, locale));

/** Markdown → plain words: drop link targets, images and formatting characters. */
const plainText = (md: string) => md.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\]\([^)]*\)/g, " ").replace(/[#>*_`~[\]|-]+/g, " ");

function postDoc(p: Post, locale: Locale): SearchDoc {
  const t = getDict(locale);
  const c = p.locales[locale]!;
  const summary = postSummary(p, locale);
  const href = postHref(locale, c.slug);
  return {
    kind: "post",
    id: p.id,
    href,
    title: c.title,
    description: c.description,
    date: p.published,
    postCard: { post: summary, href, dateLabel: t.blog.date(p.published), timeLabel: t.blog.readTime(summary.minutes) },
    fields: [
      { text: c.title, weight: W.title },
      { text: c.description, weight: W.description },
      { text: p.author?.displayName ?? "", weight: W.author },
      { text: plainText(c.body), weight: W.body },
    ],
  };
}

const postSource: SearchSource = async (locale) => (await getPosts(locale)).map((p) => postDoc(p, locale));

const sources: SearchSource[] = [recipeSource, postSource];

/* ---------- Text handling ---------- */

/** Lower case, no accents, ß→ss, œ→oe, punctuation → spaces. "Crème brûlée" → "creme brulee". */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const words = (s: string) => normalize(s).split(" ").filter(Boolean);

/** "Italian recipes" means the same as "italian" here, and few recipes say "recipe" in their own text. */
const genericWords = new Set(["recipe", "recipes", "receta", "recetas", "recette", "recettes", "rezept", "rezepte"]);

/** True when a and b differ by at most one edit (insert, delete or substitute). */
function withinOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

type Indexed = { doc: SearchDoc; fields: { words: string[]; joined: string; weight: number }[]; title: string };

function index(doc: SearchDoc): Indexed {
  return {
    doc,
    title: normalize(doc.title),
    fields: doc.fields
      .filter((f) => f.text)
      .map((f) => {
        const w = words(f.text);
        return { words: w, joined: ` ${w.join(" ")} `, weight: f.weight };
      }),
  };
}

/** How well one query word matches one field: exact word > word start > inside a word > one typo. */
function termScore(term: string, field: Indexed["fields"][number]): number {
  if (field.joined.includes(` ${term} `)) return field.weight * 3;
  if (field.joined.includes(` ${term}`)) return field.weight * 2;
  if (term.length >= 3 && field.joined.includes(term)) return field.weight; // e.g. "brust" in "hähnchenbrust"
  if (term.length >= 4 && field.words.some((w) => withinOneEdit(term, w) || (w.length > term.length && withinOneEdit(term, w.slice(0, term.length)))))
    return field.weight * 0.6;
  return 0;
}

/** Score for a doc. With `all`, every query word must match; otherwise matching more words ranks higher. */
function scoreDoc(ix: Indexed, terms: string[], phrase: string, all: boolean): number {
  let total = 0;
  let matched = 0;
  for (const term of terms) {
    let best = 0;
    let sum = 0;
    for (const f of ix.fields) {
      const s = termScore(term, f);
      best = Math.max(best, s);
      sum += s;
    }
    if (best === 0) {
      if (all) return 0;
      continue;
    }
    matched++;
    total += best + sum * 0.1;
  }
  if (!matched) return 0;
  if (!all) total *= matched / terms.length;
  if (terms.length > 1 && ix.title.includes(phrase)) total += W.title * 4;
  if (ix.title.startsWith(phrase)) total += W.title * 2;
  return total;
}

/* ---------- Index cache ---------- */

const TTL_MS = 60_000;

/** Keeps what `load` returns per language for a minute. */
function cached<T>(load: (locale: Locale) => Promise<T>): (locale: Locale) => Promise<T> {
  const cache = new Map<Locale, { at: number; value: T }>();
  return async (locale) => {
    const hit = cache.get(locale);
    if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
    const value = await load(locale);
    cache.set(locale, { at: Date.now(), value });
    return value;
  };
}

const docsFor = cached(async (locale) => (await Promise.all(sources.map((s) => s(locale)))).flat().map(index));

export const MAX_QUERY_LENGTH = 100;

export async function search(
  locale: Locale,
  query: string,
  { kind, limit = 48 }: { kind?: SearchKind; limit?: number } = {},
): Promise<{ total: number; hits: SearchHit[]; partial: boolean }> {
  const phrase = normalize(query.slice(0, MAX_QUERY_LENGTH));
  let terms = [...new Set(phrase.split(" ").filter(Boolean))];
  const longer = terms.filter((t) => t.length > 1);
  if (longer.length) terms = longer;
  const telling = terms.filter((t) => !genericWords.has(t));
  if (telling.length) terms = telling;
  if (!terms.length) return { total: 0, hits: [], partial: false };

  const docs = (await docsFor(locale)).filter((ix) => !kind || ix.doc.kind === kind);
  const rank = (all: boolean) => {
    const scored: SearchHit[] = [];
    for (const ix of docs) {
      const score = scoreDoc(ix, terms, phrase, all);
      if (score > 0) {
        const { fields: _fields, ...rest } = ix.doc;
        scored.push({ ...rest, score: Math.round(score * 10) / 10 });
      }
    }
    return scored.sort((a, b) => b.score - a.score || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  };
  // Prefer recipes that match every word; if none do, show those that match some of them.
  let scored = rank(true);
  const partial = !scored.length && terms.length > 1;
  if (partial) scored = rank(false);
  return { total: scored.length, hits: scored.slice(0, limit), partial };
}

/* ---------- Pages ---------- */

/** A page that fits the query: a list on the explore page, one of the tools or a dinner party menu. */
export type SearchPageLink = { href: string; label: string };

const tellingWords = (s: string) => words(s).filter((w) => !genericWords.has(w));

const pagesFor = cached(async (locale) => {
  const t = eveningsDict(locale);
  const pages = [
    ...(await getExploreLinks(locale)),
    ...toolLinks(locale).map(({ href, name, words }) => ({ href, label: name, short: `${name} ${words}` })),
    { href: sectionPath(locale, "learn"), label: pathText(locale).name, short: `${pathText(locale).name} ${pathText(locale).words}` },
    ...chapters.map((c) => ({ href: guideHref(locale, c), label: pathText(locale).chapters[c.id].guide.title, short: pathText(locale).chapters[c.id].name })),
    ...(await getEvenings(locale)).map(({ evening }) => ({ href: eveningHref(locale, evening), label: t.evenings[evening.id].title, short: `${t.evenings[evening.id].city} ${t.evenings[evening.id].from} ${countryName(evening, locale)}` })),
  ];
  return pages.map(({ href, label, short }) => ({ link: { href, label }, words: tellingWords(`${short} ${label}`) }));
});

/** Lists where every query word starts (or nearly is) a word in the name, best first. */
export async function searchPages(locale: Locale, query: string, limit = 3): Promise<SearchPageLink[]> {
  const terms = tellingWords(query.slice(0, MAX_QUERY_LENGTH));
  if (!terms.length || terms.every((t) => t.length < 2)) return [];
  // The name itself comes first, so the earlier in it a word is found, the better.
  const wordScore = (term: string, pageWords: string[]) => {
    const exact = pageWords.indexOf(term);
    if (exact >= 0) return 3 - exact * 0.1;
    const start = pageWords.findIndex((w) => w.startsWith(term));
    if (start >= 0) return 2 - start * 0.1;
    return term.length >= 5 && pageWords.some((w) => withinOneEdit(term, w)) ? 0.5 : 0;
  };
  return (await pagesFor(locale))
    .map(({ link, words: pageWords }) => {
      const scores = terms.map((term) => wordScore(term, pageWords));
      return { link, score: scores.some((s) => s <= 0) ? 0 : scores.reduce((a, b) => a + b, 0) };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((p) => p.link);
}
