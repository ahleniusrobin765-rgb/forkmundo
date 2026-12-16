/**
 * Blog posts written in the studio. Safe to import in the browser.
 * The body is plain text with a small Markdown subset (see lib/markdown.tsx).
 */
import { locales, type Locale } from "./i18n";
import { slugify, today } from "./draft";

export type PostLocaleContent = {
  slug: string;
  title: string;
  /** One sentence for meta description and cards (max ~155 chars). */
  description: string;
  /** The article in Markdown. */
  body: string;
};

export type PostData = {
  id: string;
  /** Date first published (YYYY-MM-DD). */
  published: string;
  /** Hue (0–360) for the placeholder artwork until there is a photo. */
  hue: number;
  image?: string;
  locales: Partial<Record<Locale, PostLocaleContent>>;
  /** Fingerprint of the English text when it was last translated. */
  translatedFrom?: string;
};

export type PostStatus = "draft" | "published";

export type StudioPostRow = {
  id: string;
  author_id: string;
  status: PostStatus;
  data: PostData;
  created_at: string;
  updated_at: string;
};

export function emptyPost(): PostData {
  return {
    id: "",
    published: today(),
    hue: Math.floor(Math.random() * 360),
    locales: { en: { slug: "", title: "", description: "", body: "" } },
  };
}

const nonEmpty = (s: unknown) => typeof s === "string" && s.trim().length > 0;

/** Problems that stop one language from being shown. Empty list = ready. */
export function postLocaleProblems(d: PostData, l: Locale): string[] {
  const c = d.locales[l];
  if (!c) return [`${l}: not written yet`];
  const p: string[] = [];
  if (!nonEmpty(c.title)) p.push(`${l}: title is empty`);
  if (!nonEmpty(c.slug)) p.push(`${l}: slug is empty`);
  else if (c.slug !== slugify(c.slug)) p.push(`${l}: slug may only use a-z, 0-9 and dashes`);
  if (!nonEmpty(c.description)) p.push(`${l}: description is empty`);
  if (!nonEmpty(c.body)) p.push(`${l}: the text is empty`);
  return p;
}

export function readyPostLanguages(d: PostData): Locale[] {
  return locales.filter((l) => postLocaleProblems(d, l).length === 0);
}

/** English is required; the other languages are shown only once they are complete. */
export function postPublishProblems(d: PostData): string[] {
  const p: string[] = [];
  if (!d.id || d.id !== slugify(d.id)) p.push("The post needs an English title (its id comes from it).");
  p.push(...postLocaleProblems(d, "en"));
  return p;
}

/** A published post with only its complete languages, or null if it cannot be shown. */
export function toPost(d: PostData): PostData | null {
  if (postPublishProblems(d).length) return null;
  const langs = readyPostLanguages(d);
  return {
    id: d.id,
    published: d.published,
    hue: d.hue,
    image: d.image,
    locales: Object.fromEntries(langs.map((l) => [l, d.locales[l]!])) as PostData["locales"],
  };
}

/** About 220 words a minute. */
export function readingMinutes(body: string): number {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
}

/** Short fingerprint of the English text, to tell when translations are out of date. */
export function postFingerprint(d: PostData): string {
  const text = JSON.stringify(d.locales.en ?? {});
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return String(h >>> 0);
}
