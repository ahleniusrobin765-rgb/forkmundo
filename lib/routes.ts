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

/** URL of the same page per language. A recipe that is not in every language leaves the others out. */
export type Alternates = Partial<Record<Locale, string>>;

export const alternateLocales = (alt: Alternates): Locale[] => locales.filter((l) => alt[l]);

function byLocale(fn: (l: Locale) => string): Alternates {
  return Object.fromEntries(locales.map((l) => [l, fn(l)])) as Alternates;
}

export const homeAlternates = (): Alternates => byLocale((l) => `/${l}`);
export const sectionAlternates = (key: SectionKey): Alternates => byLocale((l) => `/${l}/${sections[key][l]}`);
export const recipeAlternates = (r: Recipe): Alternates =>
  Object.fromEntries(
    locales.filter((l) => r.locales[l]).map((l) => [l, `/${l}/${sections.recipes[l]}/${r.locales[l]!.slug}`]),
  ) as Alternates;

export function recipeHrefFor(locale: Locale, s: Pick<RecipeSummary, "slug">) {
  return `/${locale}/${sections.recipes[locale]}/${s.slug}`;
}

export const absolute = (p: string) => (/^https?:\/\//.test(p) ? p : `${SITE_URL}${p}`);

/** Canonical + hreflang (incl. x-default → English) + Open Graph for one page. */
export function pageMetadata({
  locale,
  alternates,
  title,
  description,
  type = "website",
  indexable = true,
  absoluteTitle = false,
  image,
}: {
  locale: Locale;
  alternates: Alternates;
  title: string;
  description: string;
  type?: "website" | "article";
  indexable?: boolean;
  absoluteTitle?: boolean;
  /** Share image; pages without one get the branded card for their language. */
  image?: string;
}): Metadata {
  const present = alternateLocales(alternates);
  const self = alternates[locale] ?? `/${locale}`;
  const shareImage = image
    ? { url: absolute(image) }
    : { url: absolute(`/api/og/${locale}`), width: 1200, height: 630, alt: SITE_NAME };
  const languages: Record<string, string> = {};
  if (present.length > 1) {
    for (const l of present) languages[l] = absolute(alternates[l]!);
    languages["x-default"] = absolute(alternates[defaultLocale] ?? alternates[present[0]]!);
  }
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: absolute(self), languages },
    openGraph: {
      title,
      description,
      type,
      url: absolute(self),
      siteName: SITE_NAME,
      locale: ogLocale[locale],
      alternateLocale: present.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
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
