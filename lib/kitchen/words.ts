/**
 * Finds the foods in what somebody says or types: "two onions, a bit of chicken and no milk" → onions, chicken, not
 * milk. Used by the microphone on the fridge and by its search field, in the browser only; the words of a language are
 * loaded when they are needed.
 *
 * It knows the names on the shelves, in the recipes and in the register, and the rows in words/<language>.ts:
 *
 *   tomato | cherry tomato, plum tomato      a food on the shelves, or a thing in the register
 *   +      | olive oil, salt                 every kitchen has it, so there is nothing to tick
 *   -      | oat milk, tomato soup           known, but not the food its words make you think of
 *
 * The longest words win: "sweet potato" is never a potato. Singular and plural are the same, =peppers means exactly
 * that word, and *tomaten and hähnchen* are the end and the beginning of a compound. Words that only sound right are in
 * the lists too, because a microphone writes "leak" and "sprig of time". What is right before or after a food can make it
 * something else ("tomato soup", "zumo de naranja").
 */
import type { Locale } from "../i18n";
import type { Kitchen } from "./cook";
import { foodIndex, foods } from "./foods";

export type WordList = {
  rows: string;
  /** Right before a food these make it something else: "vegan", "zumo de". */
  before: string;
  /** Right after a food, the same: "soup", "en polvo". */
  after: string;
  /** What comes next is not there: "no", "pas de", "keine". */
  no: string;
  /** Words that may stand between a "no" and the food: "any", "more". */
  between: string;
  /** Carries a "no" on to the next food: "no milk or eggs". */
  or: string;
  /** After the food: "milk is gone", "Milch habe ich nicht". */
  gone: string;
};

/** A food in the text, and where it stands. `food` is its number in the food list, -1 when it is not in it. */
export type Heard = {
  from: number;
  to: number;
  /** "ticked": it goes on the shelves. "counted": every kitchen has it. */
  kind: "ticked" | "counted";
  food: number;
  /** Register id, for what is not in the food list. */
  id: string;
  /** "No milk". */
  no: boolean;
};

export type Reader = (text: string) => Heard[];

const LISTS: Record<Locale, () => Promise<{ list: WordList }>> = {
  en: () => import("./words/en"),
  es: () => import("./words/es"),
  fr: () => import("./words/fr"),
  de: () => import("./words/de"),
};

/* ---------- Words ---------- */

type Word = {
  from: number;
  to: number;
  /** Lower case, no accents. */
  plain: string;
  /** Without its ending, so that one and many are the same. */
  stem: string;
  /** A comma, a full stop or a new line stands before it. */
  first: boolean;
};

const PIECES: Record<Locale, RegExp> = {
  // "don't" and "goat's" are one word, "d'ail" is two.
  en: /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}]+)*/gu,
  es: /[\p{L}\p{M}\p{N}]+/gu,
  fr: /[\p{L}\p{M}\p{N}]+/gu,
  de: /[\p{L}\p{M}\p{N}]+/gu,
};

const ACCENTS = /[\u0300-\u036f]/g;

function plainOf(raw: string, locale: Locale): string {
  let s = raw.toLowerCase();
  if (locale === "fr") {
    // Without the accent "maïs" is "but", and "pâté" is pasta.
    if (s === "maïs") return "maiis";
    if (/^pâtés?$/.test(s)) return "patee";
  }
  s = s
    .replace(/['’]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(ACCENTS, "");
  // "Moehren" is how "Möhren" is typed without the dots.
  return locale === "de" ? s.replace(/([aou])e(?=[^aeiou]|$)/g, "$1") : s;
}

const STEM: Record<Locale, (w: string) => string> = {
  en: (w) => {
    if (w.length < 4 || !w.endsWith("s") || w.endsWith("ss")) return w;
    if (w.endsWith("ies") && w.length > 4) return `${w.slice(0, -3)}y`;
    return /(?:oes|shes|ches|xes|sses)$/.test(w) ? w.slice(0, -2) : w.slice(0, -1);
  },
  es: (w) => {
    let s = w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w;
    if (s.length > 3 && /[lnrdjzc]e$/.test(s)) s = s.slice(0, -1);
    return s.replace(/z$/, "c");
  },
  fr: (w) => (w.length > 3 ? w.replace(/[sx]$/, "") : w),
  de: (w) => {
    if (w.length < 4) return w;
    let s = w;
    if (/[aou]s$|[klmnprt]s$/.test(s) && s.length > 4) s = s.slice(0, -1);
    s = s.replace(/n$/, "");
    return s.length > 3 ? s.replace(/e$/, "") : s;
  },
};

function split(text: string, locale: Locale): Word[] {
  const words: Word[] = [];
  let last = 0;
  for (const m of text.matchAll(PIECES[locale])) {
    const plain = plainOf(m[0], locale);
    words.push({
      from: m.index,
      to: m.index + m[0].length,
      plain,
      stem: STEM[locale](plain),
      first: words.length > 0 && /[.,;:!?()\n\r•–—+/]/.test(text.slice(last, m.index)),
    });
    last = m.index + m[0].length;
  }
  return words;
}

/* ---------- The book of words ---------- */

type Meaning = { kind: "ticked" | "counted" | "other"; food: number; id: string };
const COUNTED: Meaning = { kind: "counted", food: -1, id: "" };
const OTHER: Meaning = { kind: "other", food: -1, id: "" };

const MAX_WORDS = 6;

class Book {
  /** Words as they are written. */
  private exact = new Map<string, Meaning>();
  private stems = new Map<string, Meaning>();
  /** Without the spaces: "kokos milch", "springonions". */
  private joined = new Map<string, Meaning>();
  private ends: [string, Meaning][] = [];
  private starts: [string, Meaning][] = [];

  constructor(private locale: Locale) {}

  /** What a phrase is looked up by. In English only the last word has a plural, so "eggs noodles" are two things. */
  private key(words: Word[]): string {
    return words.map((w, i) => (this.locale === "en" && i < words.length - 1 ? w.plain : w.stem)).join(" ");
  }

  private joinedKey = (words: Word[]) => words.map((w, i) => (i < words.length - 1 ? w.plain : w.stem)).join("");

  add(phrase: string, meaning: Meaning): void {
    const text = phrase.trim();
    const exact = text.startsWith("=");
    const end = text.startsWith("*");
    const start = text.endsWith("*");
    const words = split(text, this.locale);
    if (!words.length) return;
    const put = (map: Map<string, Meaning>, key: string) => void (map.has(key) || map.set(key, meaning));
    if (end) this.ends.push([words[0].stem, meaning]);
    else if (start) this.starts.push([words[0].plain, meaning]);
    else if (exact) put(this.exact, words.map((w) => w.plain).join(" "));
    else {
      put(this.stems, this.key(words));
      put(this.joined, this.joinedKey(words));
    }
  }

  ready(): this {
    const longest = (a: [string, Meaning], b: [string, Meaning]) => b[0].length - a[0].length;
    this.ends.sort(longest);
    this.starts.sort(longest);
    return this;
  }

  private one(words: Word[]): Meaning | undefined {
    const found = this.exact.get(words.map((w) => w.plain).join(" ")) ?? this.stems.get(this.key(words));
    if (found) return found;
    if (words.length === 1) {
      const [w] = words;
      return (
        this.joined.get(w.stem) ??
        this.ends.find(([end]) => w.stem.length > end.length + 1 && w.stem.endsWith(end))?.[1] ??
        this.starts.find(([start]) => w.plain.length > start.length && w.plain.startsWith(start))?.[1]
      );
    }
    // "Kokos Milch" is coconut milk, but "Eier Nudeln" are two things.
    return this.one(words.slice(0, 1)) ? undefined : this.joined.get(this.joinedKey(words));
  }

  /** The longest phrase that begins at this word. */
  at(words: Word[], i: number): { meaning: Meaning; length: number } | null {
    let n = 1;
    while (n < MAX_WORDS && i + n < words.length && !words[i + n].first) n++;
    for (; n > 0; n--) {
      const meaning = this.one(words.slice(i, i + n));
      if (meaning) return { meaning, length: n };
    }
    return null;
  }
}

/** Short phrases that are matched word for word. */
class Phrases {
  private all: string[][];
  constructor(list: string, locale: Locale) {
    this.all = list
      .split(",")
      .map((p) => split(p, locale).map((w) => w.stem))
      .filter((p) => p.length)
      .sort((a, b) => b.length - a.length);
  }
  /** How many words of a phrase stand here, 0 when none does. */
  at(words: Word[], i: number): number {
    return this.all.find((p) => p.every((stem, n) => words[i + n]?.stem === stem && (n === 0 || !words[i + n].first)))?.length ?? 0;
  }
}

/* ---------- Reading ---------- */

/** A reader for one language, with the names the recipes use today. */
export async function getReader(locale: Locale, { items, unused }: Pick<Kitchen, "items" | "unused">): Promise<Reader> {
  const { list } = await LISTS[locale]();
  const offShelf = new Set([...items.filter((i) => i.id && i.food < 0 && !i.staple), ...unused].map((i) => i.id));
  const meaningOf = (id: string): Meaning | null => {
    if (id === "+") return COUNTED;
    if (id === "-") return OTHER;
    const food = foodIndex.get(id);
    if (food !== undefined) return { kind: "ticked", food, id: "" };
    return offShelf.has(id) ? { kind: "ticked", food: -1, id } : OTHER;
  };

  const book = new Book(locale);
  for (const row of list.rows.trim().split("\n")) {
    const [id, phrases] = row.split("|");
    const meaning = phrases && meaningOf(id.trim());
    if (meaning) for (const p of phrases.split(",")) book.add(p, meaning);
  }
  foods.forEach((f, food) => book.add(f.name[locale], { kind: "ticked", food, id: "" }));
  for (const i of items) {
    if (!i.id) continue;
    book.add(i.name, i.food >= 0 ? { kind: "ticked", food: i.food, id: "" } : i.staple ? COUNTED : { kind: "ticked", food: -1, id: i.id });
  }
  for (const i of unused) book.add(i.name, { kind: "ticked", food: -1, id: i.id });
  book.ready();

  const before = new Phrases(list.before, locale);
  const after = new Phrases(list.after, locale);
  const no = new Phrases(list.no, locale);
  const between = new Phrases(list.between, locale);
  const or = new Phrases(list.or, locale);
  const gone = new Phrases(list.gone, locale);

  return (text) => {
    const words = split(text, locale);
    const heard: Heard[] = [];
    /** A "no" has been said and waits for its food. */
    let waiting = false;
    /** Foods since the last "no" with nothing but commas between them: "no milk, eggs or butter". */
    let run: Heard[] = [];
    let i = 0;

    while (i < words.length) {
      if (words[i].first) waiting = false;
      const match = book.at(words, i);

      if (match) {
        let end = i + match.length;
        let { kind } = match.meaning;
        // "Tomato soup" is no tomato. "Tomatoes, salad" and "tomatoes salad" are two things.
        const last = words[end - 1];
        const extra = words[end]?.first || (locale === "en" && last.plain !== last.stem) ? 0 : after.at(words, end);
        if (extra) {
          kind = "other";
          end += extra;
        }
        if (kind !== "other") {
          const it: Heard = { from: words[i].from, to: words[end - 1].to, kind, food: match.meaning.food, id: match.meaning.id, no: waiting };
          const left = gone.at(words, end);
          if (left && !nextIsFood(end + left)) {
            it.no = true;
            end += left;
          }
          if (waiting) run = [];
          run.push(it);
          heard.push(it);
          // "… or butter": then the whole list was about what is not there.
          const link = or.at(words, end);
          if (link && run[0].no && nextIsFood(end + link)) {
            for (const r of run) r.no = true;
            waiting = true;
            i = end + link;
            continue;
          }
        }
        waiting = false;
        i = end;
        continue;
      }

      const not = no.at(words, i);
      if (not) {
        waiting = true;
        run = [];
        i += not;
        continue;
      }

      const makesOther = before.at(words, i);
      if (makesOther) {
        let at = i + makesOther;
        at += between.at(words, at);
        const food = words[at] && !words[at].first ? book.at(words, at) : null;
        if (food) {
          waiting = false;
          run = [];
          i = at + food.length;
          continue;
        }
      }

      if (!between.at(words, i)) {
        waiting = false;
        run = [];
      }
      i++;
    }
    return heard;

    /** Is a food named within the next words, before any comma? Then "I don't have" is about that one. */
    function nextIsFood(from: number): boolean {
      for (let n = from; n < words.length && !words[n].first; n += Math.max(1, between.at(words, n))) {
        if (book.at(words, n)) return true;
        if (!between.at(words, n)) return false;
      }
      return false;
    }
  };
}
