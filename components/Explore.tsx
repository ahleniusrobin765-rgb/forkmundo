import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Pic } from "@/components/Pic";
import { RecipeArt } from "@/components/RecipeArt";
import { RecipeCard } from "@/components/RecipeCard";
import { Shell } from "@/components/Shell";
import { EveningBanner } from "@/components/tools/EveningBanner";
import { ToolCards } from "@/components/tools/ToolCards";
import {
  exploreAlternates,
  getCategoryLists,
  getCollections,
  getExploreList,
  getTopLists,
  getWorld,
  exploreHref,
  type CardData,
  type ExploreList,
  type ExploreTarget,
} from "@/lib/explore";
import { SITE_NAME, categories, getDict, sectionPath, type Locale } from "@/lib/i18n";
import { categoryHref, exploreDict } from "@/lib/i18n-explore";
import { getSummaries } from "@/lib/recipes";
import { absolute, sectionAlternates } from "@/lib/routes";
import { toolLinks } from "@/lib/tools";

function Photo({ recipe, sizes, alt = "" }: { recipe: CardData["recipe"]; sizes: string; alt?: string }) {
  return recipe.image ? (
    <Pic src={recipe.image} alt={alt} sizes={sizes} />
  ) : (
    <RecipeArt id={recipe.id} hue={recipe.hue} category={recipe.category} title={alt} />
  );
}

/** One top 10 list on the explore page: its first three places and a link to the rest. */
function TopCard({ list, locale }: { list: ExploreList; locale: Locale }) {
  const t = exploreDict(locale);
  const href = exploreHref(locale, list.target);
  return (
    <article className="top-card">
      <h3>
        <Link href={href}>{list.short}</Link>
      </h3>
      <ol>
        {list.cards.slice(0, 3).map((c, i) => (
          <li key={c.recipe.id}>
            <Link href={c.href}>
              <span className="top-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="top-thumb">
                <Photo recipe={c.recipe} sizes="80px" />
              </span>
              <span className="top-name">
                <span className="top-title">{c.recipe.title}</span>
                {c.stat ? <small>{c.stat}</small> : null}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <Link href={href} className="top-more" aria-label={`${t.seeList}: ${list.short}`}>
        {t.seeList} →
      </Link>
    </article>
  );
}

/** Photo tiles that lead to a list or collection. */
export function ExploreTiles({ lists, locale }: { lists: ExploreList[]; locale: Locale }) {
  const t = getDict(locale);
  const used = new Set<string>();
  return (
    <div className="tile-grid">
      {lists.map((list) => {
        // A dish is the face of one tile only, as far as that is possible.
        const face =
          list.cards.find((c) => c.recipe.image && !used.has(c.recipe.id)) ??
          list.cards.find((c) => !used.has(c.recipe.id)) ??
          list.cards[0];
        used.add(face.recipe.id);
        return (
          <Link key={`${list.target.kind}-${list.target.id}`} href={exploreHref(locale, list.target)} className="tile">
            <span className="tile-media">
              <Photo recipe={face.recipe} sizes="(max-width: 480px) 45vw, 280px" />
            </span>
            <strong>{list.short}</strong>
            <small>{list.target.kind === "top" ? "Top 10" : t.recipes.count(list.cards.length)}</small>
          </Link>
        );
      })}
    </div>
  );
}

function itemList(name: string, cards: CardData[]) {
  return {
    "@type": "ItemList",
    name,
    itemListElement: cards.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absolute(c.href),
      name: c.recipe.title,
    })),
  };
}

/** /en/explore: the way into everything on the site. New recipes and search stay on the home page. */
export async function ExplorePage({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const x = exploreDict(locale);
  const [tops, collections, world, all] = await Promise.all([
    getTopLists(locale),
    getCollections(locale),
    getWorld(locale),
    getSummaries(locale),
  ]);
  const recipesPath = sectionPath(locale, "recipes");
  const counts = categories
    .map((c) => ({ key: c, label: t.categories[c], n: all.filter((r) => r.category === c).length }))
    .filter((c) => c.n > 0);

  return (
    <Shell locale={locale} alternates={sectionAlternates("explore")} current="explore">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${x.title} | ${SITE_NAME}`,
          description: x.intro,
          inLanguage: locale,
          url: absolute(sectionPath(locale, "explore")),
          hasPart: [
            ...toolLinks(locale).map((l) => ({ name: l.name, url: absolute(l.href) })),
            ...[...tops, ...collections].map((l) => ({ name: l.title, url: absolute(exploreHref(locale, l.target)) })),
            ...counts.map((c) => ({ name: x.categories[c.key].title, url: absolute(categoryHref(locale, c.key)) })),
          ].map((p) => ({ "@type": "CollectionPage", ...p })),
        }}
      />
      <div className="wrap">
        <header className="page-head explore-head">
          <h1>{x.title}</h1>
          <p>{x.intro}</p>
          <nav className="chips" aria-label={x.title}>
            {tops.length ? (
              <a href="#top" className="chip">
                {x.topTitle}
              </a>
            ) : null}
            {world.length ? (
              <a href="#world" className="chip">
                {x.worldTitle}
              </a>
            ) : null}
            {collections.length ? (
              <a href="#ideas" className="chip">
                {x.collectionsTitle}
              </a>
            ) : null}
            <a href="#categories" className="chip">
              {x.categoriesTitle}
            </a>
          </nav>
        </header>
        <ToolCards locale={locale} />

        {tops.length ? (
          <section id="top" className="explore-section">
            <h2>{x.topTitle}</h2>
            <p className="section-text">{x.topText}</p>
            <div className="top-grid">
              {tops.map((l) => (
                <TopCard key={l.target.id} list={l} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        {world.length ? (
          <section id="world" className="explore-section">
            <h2>{x.worldTitle}</h2>
            <p className="section-text">{x.worldText}</p>
            {world.map((g) => (
              <div key={g.region} className="region">
                <h3>
                  <Link href={g.href}>{g.name}</Link>
                  <small>{t.recipes.count(g.count)}</small>
                </h3>
                {g.countries.length ? (
                  <ul>
                    {g.countries.map((c) => (
                      <li key={c.id}>
                        <Link href={c.href} className="country">
                          <span className="country-face">
                            <Photo recipe={c.image} sizes="48px" />
                          </span>
                          {c.name}
                          <small aria-label={t.recipes.count(c.count)}>{c.count}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        {collections.length ? (
          <section id="ideas" className="explore-section">
            <h2>{x.collectionsTitle}</h2>
            <p className="section-text">{x.collectionsText}</p>
            <ExploreTiles lists={collections} locale={locale} />
          </section>
        ) : null}

        <section id="categories" className="explore-section">
          <div className="section-head">
            <h2>{x.categoriesTitle}</h2>
            <Link href={recipesPath}>{x.allRecipes} →</Link>
          </div>
          <div className="cat-grid">
            {counts.map((c) => (
              <Link key={c.key} href={categoryHref(locale, c.key)} className="cat-tile">
                {c.label} <span>{c.n}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </Shell>
  );
}

/** /en/explore/<slug>: one top list, collection, category, country or region. */
export async function ExploreListPage({ locale, target }: { locale: Locale; target: ExploreTarget }) {
  const list = await getExploreList(locale, target);
  if (!list) return null;
  const t = getDict(locale);
  const x = exploreDict(locale);
  const explorePath = sectionPath(locale, "explore");
  const url = absolute(exploreHref(locale, target));

  const world = target.kind === "country" || target.kind === "region" ? await getWorld(locale) : [];
  const region = world.find((g) => (target.kind === "region" ? g.region === target.id : g.countries.some((c) => c.id === target.id)));
  const countryLinks = region?.countries.filter((c) => c.id !== target.id) ?? [];
  const others =
    target.kind === "top"
      ? (await getTopLists(locale)).filter((l) => l.target.id !== target.id)
      : target.kind === "collection"
        ? (await getCollections(locale)).filter((l) => l.target.id !== target.id)
        : target.kind === "category"
          ? (await getCategoryLists(locale)).filter((l) => l.target.id !== target.id)
          : [];

  const crumbs = [
    { name: t.recipe.breadcrumbHome, href: `/${locale}` },
    { name: x.nav, href: explorePath },
    ...(target.kind === "country" && region ? [{ name: region.name, href: region.href }] : []),
  ];

  const countryNav = countryLinks.length ? (
    <ul className="country-row">
      {countryLinks.map((c) => (
        <li key={c.id}>
          <Link href={c.href} className="chip">
            {c.name} <small>{c.count}</small>
          </Link>
        </li>
      ))}
    </ul>
  ) : null;

  return (
    <Shell locale={locale} alternates={await exploreAlternates(target)} current="explore">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            itemList(list.title, list.cards),
            {
              "@type": "BreadcrumbList",
              itemListElement: [...crumbs.map((c) => ({ name: c.name, item: absolute(c.href) })), { name: list.title, item: url }].map(
                (c, i) => ({ "@type": "ListItem", position: i + 1, ...c }),
              ),
            },
          ],
        }}
      />
      <div className="wrap">
        <header className="page-head">
          <ol className="crumbs">
            {crumbs.map((c) => (
              <li key={c.href}>
                <Link href={c.href}>{c.name}</Link>
              </li>
            ))}
          </ol>
          <h1>{list.title}</h1>
          <p>{list.description}</p>
        </header>

        {target.kind === "region" ? countryNav : null}

        {target.kind === "top" ? (
          <ol className="rank-list">
            {list.cards.map((c, i) => (
              <li key={c.recipe.id}>
                <Link href={c.href}>
                  <span className="rank-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="rank-media">
                    <Photo recipe={c.recipe} sizes="200px" />
                  </span>
                  <span className="rank-text">
                    <strong>{c.recipe.title}</strong>
                    <span className="rank-desc">{c.recipe.description}</span>
                    <span className="card-meta">
                      <span className="cat">{c.categoryLabel}</span>
                      <span>{c.timeLabel}</span>
                    </span>
                  </span>
                  {c.stat && c.stat !== c.timeLabel ? <span className="rank-stat">{c.stat}</span> : null}
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <div className="grid">
            {list.cards.map(({ stat: _stat, ...c }) => (
              <RecipeCard key={c.recipe.id} {...c} />
            ))}
          </div>
        )}

        {target.kind === "country" ? <EveningBanner locale={locale} country={target.id} /> : null}

        {target.kind === "country" && countryNav ? (
          <section className="section">
            <h2>{x.otherCountries}</h2>
            {countryNav}
          </section>
        ) : null}
        {others.length ? (
          <section className="section">
            <div className="section-head">
              <h2>{x.moreLists}</h2>
              <Link href={explorePath}>{x.homeLink} →</Link>
            </div>
            <ExploreTiles lists={target.kind === "category" ? others : others.slice(0, 4)} locale={locale} />
          </section>
        ) : null}
      </div>
    </Shell>
  );
}
