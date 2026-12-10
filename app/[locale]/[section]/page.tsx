import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { RecipeBrowser } from "@/components/RecipeBrowser";
import { SavedList } from "@/components/SavedList";
import { Shell } from "@/components/Shell";
import {
  SITE_NAME,
  categories,
  getDict,
  isLocale,
  locales,
  sectionKeyFor,
  sections,
  type Locale,
  type SectionKey,
} from "@/lib/i18n";
import { getSummaries } from "@/lib/recipes";
import { absolute, cardData, pageMetadata, recipeHrefFor, sectionAlternates } from "@/lib/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    (Object.keys(sections) as SectionKey[]).map((key) => ({ locale, section: sections[key][locale] })),
  );
}

type Params = Promise<{ locale: string; section: string }>;

function resolve(locale: string, section: string): { locale: Locale; key: SectionKey } | null {
  if (!isLocale(locale)) return null;
  const key = sectionKeyFor(locale, section);
  return key ? { locale, key } : null;
}

function texts(locale: Locale, key: SectionKey) {
  const t = getDict(locale);
  switch (key) {
    case "recipes":
      return { title: t.recipes.title, description: t.recipes.intro };
    case "saved":
      return { title: t.saved.title, description: t.saved.intro };
    case "about":
      return { title: t.about.title, description: t.about.body[0] };
    case "privacy":
      return { title: t.privacy.title, description: t.privacy.body[0] };
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, section } = await params;
  const r = resolve(locale, section);
  if (!r) return {};
  const { title, description } = texts(r.locale, r.key);
  return pageMetadata({
    locale: r.locale,
    alternates: sectionAlternates(r.key),
    title,
    description,
    indexable: r.key !== "saved",
  });
}

export default async function SectionPage({ params }: { params: Params }) {
  const { locale: l, section } = await params;
  const r = resolve(l, section);
  if (!r) notFound();
  const { locale, key } = r;
  const t = getDict(locale);
  const { title, description } = texts(locale, key);
  const alternates = sectionAlternates(key);

  if (key === "recipes") {
    const summaries = getSummaries(locale);
    const cards = summaries.map((s) => cardData(locale, s));
    return (
      <Shell locale={locale} alternates={alternates} current="recipes">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `${title} | ${SITE_NAME}`,
            itemListElement: summaries.map((s, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absolute(recipeHrefFor(locale, s)),
            })),
          }}
        />
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          <RecipeBrowser
            cards={cards}
            categories={categories.map((c) => ({ key: c, label: t.categories[c] }))}
            allLabel={`${t.recipes.all} (${cards.length})`}
            empty={t.recipes.empty}
          />
        </div>
      </Shell>
    );
  }

  if (key === "saved") {
    const cards = getSummaries(locale).map((s) => cardData(locale, s));
    return (
      <Shell locale={locale} alternates={alternates} current="saved">
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          <SavedList cards={cards} empty={t.saved.empty} />
        </div>
      </Shell>
    );
  }

  const body = key === "about" ? t.about.body : t.privacy.body;
  return (
    <Shell locale={locale} alternates={alternates} current={key}>
      <div className="wrap">
        <header className="page-head">
          <h1>{title}</h1>
        </header>
        <div className="prose">
          {body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </Shell>
  );
}
