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
import type { Author, Recipe, RecipeSummary } from "./recipes";
import { shareImage } from "./uploads";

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

export const cookAlternates = (username: string): Alternates => byLocale((l) => `/${l}/${sections.cooks[l]}/${username}`);

export function recipeHrefFor(locale: Locale, s: Pick<RecipeSummary, "slug">) {
  return `/${locale}/${sections.recipes[locale]}/${s.slug}`;
}

export const absolute = (p: string) => (/^https?:\/\//.test(p) ? p : `${SITE_URL}${p}`);

/** The share image of a tool or an evening (lib/share-cards.tsx), or the one for the whole site. */
export const cardHref = (locale: Locale, name?: string): string => (name ? `/api/og/${locale}/${name}` : `/api/og/${locale}`);

/** Canonical + hreflang (incl. x-default → English) + Open Graph for one page. */
export function pageMetadata({
  locale,
  alternates,
  title,
  shareTitle = title,
  description,
  type = "website",
  indexable = true,
  image,
  card,
}: {
  locale: Locale;
  alternates: Alternates;
  /** The whole <title>, site name included (see fitTitle in lib/seo.ts). */
  title: string;
  /** Title when shared, where the site name is shown separately. */
  shareTitle?: string;
  description: string;
  type?: "website" | "article";
  indexable?: boolean;
  /** Share image; pages without one get the branded card for their language. */
  image?: string;
  /** Name of a share image of its own. */
  card?: string;
}): Metadata {
  const present = alternateLocales(alternates);
  const self = alternates[locale] ?? `/${locale}`;
  const shared = image
    ? { url: absolute(shareImage(image)) }
    : { url: absolute(cardHref(locale, card)), width: 1200, height: 630, alt: card ? shareTitle : SITE_NAME };
  const languages: Record<string, string> = {};
  if (present.length > 1) {
    for (const l of present) languages[l] = absolute(alternates[l]!);
    languages["x-default"] = absolute(alternates[defaultLocale] ?? alternates[present[0]]!);
  }
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: absolute(self), languages },
    openGraph: {
      title: shareTitle,
      description,
      type,
      url: absolute(self),
      siteName: SITE_NAME,
      locale: ogLocale[locale],
      alternateLocale: present.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: [shared],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [shared.url] },
    robots: indexable && ALLOW_INDEXING ? undefined : { index: false, follow: ALLOW_INDEXING },
  };
}

/** The site itself in structured data. The home page describes it in full under the same @id. */
export const organizationLd = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
};

/** The site's own account is the organization, not a person. */
export function authorLd(author: Author | null | undefined, locale: Locale) {
  if (!author || author.username === "forkmundo") return organizationLd;
  return { "@type": author.business ? "Organization" : "Person", name: author.displayName, url: absolute(cookAlternates(author.username)[locale]!) };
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
