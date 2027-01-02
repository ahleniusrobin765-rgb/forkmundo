import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BusinessPage } from "@/components/BusinessPage";
import { ExplorePage } from "@/components/Explore";
import { JsonLd } from "@/components/JsonLd";
import { NearbyStores } from "@/components/NearbyStores";
import { PostCard } from "@/components/PostCard";
import { RecipeBrowser } from "@/components/RecipeBrowser";
import { SavedList } from "@/components/SavedList";
import { SearchForm } from "@/components/SearchForm";
import { SearchPage } from "@/components/SearchPage";
import { ShoppingList } from "@/components/ShoppingList";
import { Shell } from "@/components/Shell";
import { PathPage } from "@/components/path/PathPage";
import { EveningsPage } from "@/components/tools/EveningsPage";
import { FridgePage } from "@/components/tools/FridgePage";
import { MatchPage } from "@/components/tools/MatchPage";
import { WeekPage } from "@/components/tools/WeekPage";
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
import { categoryHref, exploreDict } from "@/lib/i18n-explore";
import { eveningsDict } from "@/lib/i18n-evenings";
import { fridgeDict } from "@/lib/i18n-fridge";
import { matchDict } from "@/lib/i18n-match";
import { storesDict } from "@/lib/i18n-stores";
import { weekDict } from "@/lib/i18n-week";
import { pathText } from "@/lib/path";
import { fitTitle, sectionSeo } from "@/lib/seo";
import { blogAlternates, getPosts, postHref, postSummary } from "@/lib/posts";
import { getCooks, getRecipesByAuthor, getSummaries } from "@/lib/recipes";
import { getBusinesses } from "@/lib/businesses";
import { businessDict } from "@/lib/i18n-business";
import { CookCard, type CookCardData } from "@/components/CookCard";
import { FollowedCooks } from "@/components/FollowedCooks";
import { absolute, cardData, pageMetadata, recipeHrefFor, sectionAlternates } from "@/lib/routes";
import { isTool, toolsDict } from "@/lib/tools";

/** Unknown sections get notFound() below, which shows the site's own 404 page. */
export const dynamicParams = true;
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

/** Everybody with a page to show: businesses first, newest first, then cooks with the most recipes. */
async function getCookCards(locale: Locale): Promise<CookCardData[]> {
  const [cooks, businesses] = await Promise.all([getCooks(), getBusinesses()]);
  // The count on a profile is of recipes in the reader's language, and "new" is measured against it.
  const inLanguage = async (username: string) => (await getRecipesByAuthor(username, locale)).length;
  const byName = new Map(cooks.map((c) => [c.username, c]));
  return Promise.all([
    ...businesses.map(async (b): Promise<CookCardData> => {
      const pictures = b.products.flatMap((p) => p.image ?? []).slice(0, 3);
      return {
        username: b.username,
        name: b.name,
        avatar: b.avatar,
        count: await inLanguage(b.username),
        kind: b.kind,
        place: b.place,
        photos: pictures.length ? pictures : (byName.get(b.username)?.photos ?? []),
      };
    }),
    ...cooks
      .filter((c) => !c.business)
      .map(async (c): Promise<CookCardData> => ({ username: c.username, name: c.displayName, avatar: c.avatar, count: await inLanguage(c.username), photos: c.photos })),
  ]);
}

function texts(locale: Locale, key: SectionKey) {
  const t = getDict(locale);
  switch (key) {
    case "recipes":
      return { title: t.recipes.title, description: t.recipes.intro };
    case "saved":
      return { title: t.saved.title, description: t.saved.intro };
    case "shopping":
      return { title: t.shopping.title, description: t.shopping.intro };
    case "stores":
      return { title: storesDict(locale).title, description: storesDict(locale).intro };
    case "about":
      return { title: t.about.title, description: t.about.body[0] };
    case "privacy":
      return { title: t.privacy.title, description: t.privacy.body[0] };
    case "cooks":
      return { title: t.cooks.title, description: t.cooks.intro };
    case "business":
      return businessDict(locale).landing.seo;
    case "search":
      return { title: t.search.title, description: t.search.intro };
    case "blog":
      return { title: t.blog.title, description: t.blog.intro };
    case "explore":
      return { title: exploreDict(locale).title, description: exploreDict(locale).intro };
    case "week":
      return weekDict(locale).seo;
    case "match":
      return matchDict(locale).seo;
    case "evenings":
      return eveningsDict(locale).seo;
    case "learn":
      return pathText(locale).seo;
    case "fridge":
      return fridgeDict(locale).seo;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, section } = await params;
  const r = resolve(locale, section);
  if (!r) return {};
  const own = texts(r.locale, r.key);
  const { title, description } = sectionSeo[r.key]?.[r.locale] ?? own;
  const titles = { title: fitTitle(title), shareTitle: title };
  if (r.key === "blog") {
    const hasPosts = (await getPosts(r.locale)).length > 0;
    return pageMetadata({ locale: r.locale, alternates: await blogAlternates(r.locale), ...titles, description, indexable: hasPosts });
  }
  return pageMetadata({
    locale: r.locale,
    alternates: sectionAlternates(r.key),
    ...titles,
    description,
    card: isTool(r.key) || r.key === "learn" ? r.key : undefined,
    indexable: r.key !== "saved" && r.key !== "shopping" && r.key !== "stores" && r.key !== "cooks" && r.key !== "search",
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

  if (key === "business") return <BusinessPage locale={locale} />;
  if (key === "explore") return <ExplorePage locale={locale} />;
  if (key === "fridge") return <FridgePage locale={locale} />;
  if (key === "week") return <WeekPage locale={locale} />;
  if (key === "match") return <MatchPage locale={locale} />;
  if (key === "learn") return <PathPage locale={locale} />;
  if (key === "evenings") return <EveningsPage locale={locale} />;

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
    const counts = await getSummaries(locale);
    const browse = categories
      .filter((c) => counts.some((s) => s.category === c))
      .map((c) => ({ href: categoryHref(locale, c), label: t.categories[c] }));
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

  if (key === "blog") {
    const posts = (await getPosts(locale)).map((p) => postSummary(p, locale));
    return (
      <Shell locale={locale} alternates={sectionAlternates("blog")} current="blog">
        {posts.length ? (
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "Blog",
              name: `${title} | ${SITE_NAME}`,
              description,
              inLanguage: locale,
              url: absolute(sectionPath(locale, "blog")),
              blogPost: posts.map((p) => ({
                "@type": "BlogPosting",
                headline: p.title,
                url: absolute(postHref(locale, p.slug)),
                datePublished: p.published,
              })),
            }}
          />
        ) : null}
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          {posts.length ? (
            <div className="grid post-grid">
              {posts.map((p) => (
                <PostCard
                  key={p.id}
                  post={p}
                  href={postHref(locale, p.slug)}
                  dateLabel={t.blog.date(p.published)}
                  timeLabel={t.blog.readTime(p.minutes)}
                />
              ))}
            </div>
          ) : (
            <p className="empty">
              {t.blog.empty}
              {locale !== "en" && t.blog.englishLink ? (
                <>
                  {" "}
                  <a href={sectionPath("en", "blog")} hrefLang="en">
                    {t.blog.englishLink} →
                  </a>
                </>
              ) : null}
            </p>
          )}
        </div>
      </Shell>
    );
  }

  if (key === "saved") {
    // A recipe someone saved stays in their list even if it has no photo.
    const cards = (await getSummaries(locale, { withoutPhoto: true })).map((s) => cardData(locale, s));
    return (
      <Shell locale={locale} alternates={alternates} current="saved">
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          <SavedList cards={cards} empty={t.saved.empty} />
          <FollowedCooks locale={locale} cooks={await getCookCards(locale)} />
        </div>
      </Shell>
    );
  }

  if (key === "shopping") {
    return (
      <Shell locale={locale} alternates={alternates} current="shopping">
        <div className="wrap shop-wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          <ShoppingList locale={locale} aiEnabled={Boolean(process.env.ANTHROPIC_API_KEY)} plan={{ href: sectionPath(locale, "week"), name: toolsDict(locale).tools.week.name }} />
        </div>
      </Shell>
    );
  }

  if (key === "stores") {
    return (
      <Shell locale={locale} alternates={alternates} current="stores">
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          <NearbyStores locale={locale} />
        </div>
      </Shell>
    );
  }

  if (key === "cooks") {
    const all = await getCookCards(locale);
    const b = businessDict(locale).cooks;
    const groups = [
      { title: b.businesses, cooks: all.filter((c) => c.kind) },
      { title: b.people, cooks: all.filter((c) => !c.kind) },
    ].filter((g) => g.cooks.length);
    return (
      <Shell locale={locale} alternates={alternates} current="cooks">
        <div className="wrap">
          <header className="page-head">
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          {groups.map((g) => (
            <section key={g.title} className="cook-group">
              {groups.length > 1 ? <h2>{g.title}</h2> : null}
              <ul className="cook-cards">
                {g.cooks.map((c) => (
                  <li key={c.username}>
                    <CookCard locale={locale} cook={c} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {groups.length ? null : <p className="empty">{t.cooks.empty}</p>}
          <aside className="cook-join">
            <div>
              <h2>{b.joinTitle}</h2>
              <p>{b.joinText}</p>
            </div>
            <div className="cook-join-links">
              <Link href={`/${locale}/studio`} rel="nofollow" className="btn">
                {b.joinCook}
              </Link>
              <Link href={sectionPath(locale, "business")} className="btn ghost">
                {b.joinBusiness}
              </Link>
            </div>
          </aside>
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
