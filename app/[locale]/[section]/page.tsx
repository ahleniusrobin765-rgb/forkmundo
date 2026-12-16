import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { RecipeBrowser } from "@/components/RecipeBrowser";
import { SavedList } from "@/components/SavedList";
import { SearchForm } from "@/components/SearchForm";
import { SearchPage } from "@/components/SearchPage";
import { Shell } from "@/components/Shell";
import {
  SITE_NAME,
  categories,
  getDict,
  isLocale,
  locales,
  sectionKeyFor,
  sectionPath,
  sections,
  type Locale,
  type SectionKey,
} from "@/lib/i18n";
import { getCooks, getSummaries } from "@/lib/recipes";
import { absolute, cardData, pageMetadata, recipeHrefFor, sectionAlternates } from "@/lib/routes";

export const dynamicParams = false;
export const revalidate = 300;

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
    case "cooks":
      return { title: t.cooks.title, description: t.cooks.intro };
    case "search":
      return { title: t.search.title, description: t.search.intro };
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
    indexable: r.key !== "saved" && r.key !== "cooks" && r.key !== "search",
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
    const summaries = await getSummaries(locale);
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
            <SearchForm locale={locale} />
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

  if (key === "search") {
    const recipesPath = sectionPath(locale, "recipes");
    const counts = await getSummaries(locale);
    const browse = categories
      .filter((c) => counts.some((s) => s.category === c))
      .map((c) => ({ href: `${recipesPath}#${c}`, label: t.categories[c] }));
    return (
      <Shell locale={locale} alternates={alternates} current="search">
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          <SearchPage locale={locale} browse={browse} />
        </div>
      </Shell>
    );
  }

  if (key === "saved") {
    const cards = (await getSummaries(locale)).map((s) => cardData(locale, s));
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

  if (key === "cooks") {
    const cooks = await getCooks();
    return (
      <Shell locale={locale} alternates={alternates} current="cooks">
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          {cooks.length ? (
            <ul className="cook-list">
              {cooks.map((c) => (
                <li key={c.username}>
                  <Link href={`${sectionPath(locale, "cooks")}/${c.username}`}>
                    <strong>{c.displayName}</strong>
                    <span>{t.recipes.count(c.count)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">{t.cooks.empty}</p>
          )}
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
