import type { Metadata } from "next";
import {
  ALLOW_INDEXING,
  SITE_NAME,
  SITE_URL,
  defaultLocale,
  getDict,
  locales,
  ogLocale,
  sections,
  type Locale,
  type SectionKey,
} from "./i18n";
import type { Recipe, RecipeSummary } from "./recipes";

export type Alternates = Record<Locale, string>;

function byLocale(fn: (l: Locale) => string): Alternates {
  return Object.fromEntries(locales.map((l) => [l, fn(l)])) as Alternates;
}

export const homeAlternates = (): Alternates => byLocale((l) => `/${l}`);
export const sectionAlternates = (key: SectionKey): Alternates => byLocale((l) => `/${l}/${sections[key][l]}`);
export const recipeAlternates = (r: Recipe): Alternates =>
  byLocale((l) => `/${l}/${sections.recipes[l]}/${r.locales[l].slug}`);

export function recipeHrefFor(locale: Locale, s: Pick<RecipeSummary, "slug">) {
  return `/${locale}/${sections.recipes[locale]}/${s.slug}`;
}

export const absolute = (p: string) => `${SITE_URL}${p}`;

/** Canonical + hreflang (incl. x-default → English) + Open Graph for one page. */
export function pageMetadata({
  locale,
  alternates,
  title,
  description,
  type = "website",
  indexable = true,
  absoluteTitle = false,
}: {
  locale: Locale;
  alternates: Alternates;
  title: string;
  description: string;
  type?: "website" | "article";
  indexable?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = absolute(alternates[l]);
  languages["x-default"] = absolute(alternates[defaultLocale]);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: absolute(alternates[locale]), languages },
    openGraph: {
      title,
      description,
      type,
      url: absolute(alternates[locale]),
      siteName: SITE_NAME,
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
    },
    twitter: { card: "summary_large_image", title, description },
    robots: indexable && ALLOW_INDEXING ? undefined : { index: false, follow: ALLOW_INDEXING },
  };
}

export function cardData(locale: Locale, s: RecipeSummary) {
  const t = getDict(locale);
  return {
    recipe: s,
    href: recipeHrefFor(locale, s),
    categoryLabel: t.categories[s.category],
    timeLabel: t.recipe.minutes(s.totalMinutes),
  };
}
