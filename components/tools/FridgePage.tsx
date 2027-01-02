import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/Shell";
import { SITE_NAME, getDict, sectionPath, type Locale } from "@/lib/i18n";
import { fridgeDict } from "@/lib/i18n-fridge";
import { cookWith, viewOf, type DishView, type Kitchen } from "@/lib/kitchen/cook";
import { getKitchen } from "@/lib/kitchen/data";
import { foodIndex, foods, startFoods } from "@/lib/kitchen/foods";
import { absolute, sectionAlternates } from "@/lib/routes";
import { FoodPic } from "./FoodPic";
import { Fridge } from "./lazy";

/** Things people tend to have at home together. Each leads to real dishes and fills the fridge when tapped. */
const IDEAS = [
  ["chicken", "rice", "soy", "ginger"],
  ["mince", "onion", "tins", "pasta"],
  ["eggs", "potato", "onion"],
  ["salmon", "lemon", "dill", "potato"],
  ["chickpeas", "onion", "tins", "garlic"],
  ["pasta", "garlic", "parmesan", "eggs"],
  ["prawns", "garlic", "lime", "chilli"],
  ["lentils", "carrot", "onion", "tomato"],
  ["aubergine", "tomato", "garlic", "feta"],
];
const DISHES_PER_IDEA = 4;

/** Dishes that use at least so many of the foods. */
function dishesFor(kitchen: Kitchen, ids: string[], recipesPath: string, uses: number): DishView[] {
  const have = { foods: new Set(ids.map((id) => foodIndex.get(id)!)), items: new Set<string>() };
  return cookWith(kitchen, have)
    .filter((m) => m.uses >= uses)
    .map((m) => viewOf(m, recipesPath));
}

export async function FridgePage({ locale }: { locale: Locale }) {
  const t = fridgeDict(locale);
  const kitchen = await getKitchen(locale);
  const recipesPath = sectionPath(locale, "recipes");
  const start = dishesFor(kitchen, startFoods, recipesPath, 1);
  const ideas = IDEAS.map((ids) => ({ ids, dishes: dishesFor(kitchen, ids, recipesPath, 2).slice(0, DISHES_PER_IDEA) })).filter((i) => i.dishes.length > 1);
  const nameOf = (id: string) => foods[foodIndex.get(id)!].name[locale];
  const join = new Intl.ListFormat(locale === "en" ? "en-GB" : locale, { type: "conjunction" });

  return (
    <Shell locale={locale} alternates={sectionAlternates("fridge")} current="fridge">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${t.title} | ${SITE_NAME}`,
          description: t.seo.description,
          inLanguage: locale,
          url: absolute(sectionPath(locale, "fridge")),
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: getDict(locale).recipe.breadcrumbHome, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.name },
            ],
          },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: start.map((d, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(d.href), name: d.title })),
          },
        }}
      />
      <Fridge locale={locale} start={start} />

      {ideas.length ? (
        <section className="wrap fridge-ideas">
          <h2>{t.ideas.title}</h2>
          <p>{t.ideas.text}</p>
          <ul>
            {ideas.map(({ ids, dishes }) => {
              const title = join.format(ids.map((id, i) => (i && locale !== "de" ? nameOf(id).toLocaleLowerCase(locale) : nameOf(id))));
              return (
                <li key={ids.join()}>
                  <a href={`#${ids.join()}`} className="idea-pics" aria-label={`${t.ideas.fill}: ${title}`}>
                    {ids.map((id) => (
                      <FoodPic key={id} id={id} />
                    ))}
                  </a>
                  <h3>{title}</h3>
                  <ul>
                    {dishes.map((d) => (
                      <li key={d.id}>
                        <Link href={d.href} prefetch={false}>
                          {d.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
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
