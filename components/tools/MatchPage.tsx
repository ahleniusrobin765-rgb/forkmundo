import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/Shell";
import { SITE_NAME, getDict, sectionPath, type Locale } from "@/lib/i18n";
import { matchDict } from "@/lib/i18n-match";
import { readKitchen } from "@/lib/kitchen/cook";
import { getKitchen, getKitchenData } from "@/lib/kitchen/data";
import { ANY, DECK, deckData, pickDeck } from "@/lib/kitchen/match";
import { absolute, sectionAlternates } from "@/lib/routes";
import { Match } from "./lazy";

export async function MatchPage({ locale }: { locale: Locale }) {
  const t = matchDict(locale);
  const path = sectionPath(locale, "recipes");
  const data = await getKitchenData(locale);
  /** The same twelve in every language, and new ones every day. */
  const today = new Date().toISOString().slice(0, 10);
  const ids = pickDeck((await getKitchen("en")).dishes, ANY, today)?.map((d) => d.id) ?? [];
  let start = deckData(data, ids);
  if (start.dishes.length !== DECK) start = deckData(data, pickDeck(readKitchen(data).dishes, ANY, today)?.map((d) => d.id) ?? []);
  const deck = readKitchen(start).dishes;

  return (
    <Shell locale={locale} alternates={sectionAlternates("match")} current="match">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${t.title} | ${SITE_NAME}`,
          description: t.seo.description,
          inLanguage: locale,
          url: absolute(sectionPath(locale, "match")),
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: getDict(locale).recipe.breadcrumbHome, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.name },
            ],
          },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: deck.map((d, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`${path}/${d.slug}`), name: d.title })),
          },
        }}
      />
      <Match locale={locale} start={start} />

      <section className="wrap match-how">
        <h2>{t.how.title}</h2>
        <ol>
          {t.how.steps.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {deck.length ? (
        <section className="wrap match-today">
          <h2>{t.today.title}</h2>
          <p>{t.today.text}</p>
          <ul>
            {deck.map((d) => (
              <li key={d.id}>
                <Link href={`${path}/${d.slug}`} prefetch={false}>
                  {d.title}
                </Link>{" "}
                <small>{d.place?.name}</small>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Shell>
  );
}
