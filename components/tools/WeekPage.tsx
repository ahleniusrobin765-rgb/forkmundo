import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Pic } from "@/components/Pic";
import { Shell } from "@/components/Shell";
import { SITE_NAME, getDict, sectionPath, type Locale } from "@/lib/i18n";
import { weekDict, type ReadyWeek } from "@/lib/i18n-week";
import type { Region } from "@/lib/countries";
import { pickDishes, readKitchen, type Dish, type Kitchen } from "@/lib/kitchen/cook";
import { getKitchen, getKitchenData } from "@/lib/kitchen/data";
import { DAYS, NO_WISH, bagOf, dayOf, dinners, planWeek, weekDates, weekStart, type Wish } from "@/lib/kitchen/week";
import { absolute, sectionAlternates } from "@/lib/routes";
import { Week } from "./lazy";

/** For readers all over the world. The recipes from the editors' own country can still be swapped in. */
const notHome = (country: string) => country !== "sweden";
const MEDITERRANEAN = new Set(["italy", "france", "spain", "portugal", "greece", "croatia", "albania", "malta", "cyprus"]);

const READY: { id: ReadyWeek; wish: Wish; from: (country: string, region: Region) => boolean }[] = [
  { id: "vegetarian", wish: { ...NO_WISH, vegetarian: true }, from: notHome },
  { id: "quick", wish: { ...NO_WISH, quick: true }, from: notHome },
  { id: "mediterranean", wish: NO_WISH, from: (country, region) => region === "mena" || MEDITERRANEAN.has(country) },
  { id: "asia", wish: NO_WISH, from: (_, region) => region === "asia" },
];

/** This week's five dinners: the same in every language, and none that was in one of the last two weeks. */
function thisWeek(kitchen: Kitchen, monday: string): Dish[] | null {
  const all = dinners(kitchen, NO_WISH, notHome);
  const before = [-14, -7].flatMap((days) => planWeek(all, NO_WISH, dayOf(monday, days).toISOString().slice(0, 10)) ?? []);
  return planWeek(all, NO_WISH, monday, [], new Set(before.map((d) => d.id)));
}

export async function WeekPage({ locale }: { locale: Locale }) {
  const t = weekDict(locale);
  const monday = weekStart(new Date());
  const english = await getKitchen("en");
  const data = await getKitchenData(locale);
  const path = sectionPath(locale, "recipes");
  /** The same dishes in this page's language. Null when one of them is not translated. */
  const own = (week: Dish[] | null): Dish[] | null => {
    const dishes = week ? readKitchen(pickDishes(data, week.map((d) => d.id))).dishes : [];
    return dishes.length === DAYS ? dishes : null;
  };
  const week = own(thisWeek(english, monday)) ?? thisWeek(readKitchen(data), monday) ?? [];
  const used = new Set(week.map((d) => d.id));
  const ready = READY.flatMap(({ id, wish, from }) => {
    const dishes = own(planWeek(dinners(english, wish, from), wish, `${monday} ${id}`, [], used));
    dishes?.forEach((d) => used.add(d.id));
    return dishes ? [{ id, dishes, things: bagOf(dishes, 4).lines.length }] : [];
  });

  return (
    <Shell locale={locale} alternates={sectionAlternates("week")} current="week">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${t.name}: ${t.title} | ${SITE_NAME}`,
          description: t.seo.description,
          inLanguage: locale,
          url: absolute(sectionPath(locale, "week")),
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: getDict(locale).recipe.breadcrumbHome, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.name },
            ],
          },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: week.map((d, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`${path}/${d.slug}`), name: d.title })),
          },
        }}
      />
      <Week locale={locale} start={pickDishes(data, week.map((d) => d.id))} dates={weekDates(monday, locale)} />

      {ready.length ? (
        <section className="wrap ready-weeks">
          <h2>{t.ready.title}</h2>
          <p>{t.ready.text}</p>
          <ul>
            {ready.map(({ id, dishes, things }) => (
              <li key={id}>
                <div className="ready-photos" aria-hidden="true">
                  {dishes.map((d) => (d.image ? <Pic key={d.id} src={d.image} alt="" sizes="96px" /> : null))}
                </div>
                <h3>{t.ready.weeks[id]}</h3>
                <small>{t.ready.things(things)}</small>
                <ol>
                  {dishes.map((d) => (
                    <li key={d.id}>
                      <Link href={`${path}/${d.slug}`} prefetch={false}>
                        {d.title}
                      </Link>
                    </li>
                  ))}
                </ol>
                <a href={`#${dishes.map((d) => d.id).join()}`} className="btn ghost small" aria-label={`${t.ready.use}: ${t.ready.weeks[id]}`}>
                  {t.ready.use}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="wrap tool-how">
        <h2>{t.how.title}</h2>
        {t.how.text.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
    </Shell>
  );
}
