import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PostCard } from "@/components/PostCard";
import { RecipeArt } from "@/components/RecipeArt";
import { RecipeCard } from "@/components/RecipeCard";
import { SearchForm } from "@/components/SearchForm";
import { Shell } from "@/components/Shell";
import { SITE_NAME, SITE_URL, categories, getDict, isLocale, sectionPath } from "@/lib/i18n";
import { getPosts, postHref, postSummary } from "@/lib/posts";
import { getSummaries } from "@/lib/recipes";
import { cardData, homeAlternates, pageMetadata, recipeHrefFor } from "@/lib/routes";

/** Studio recipes can appear at any time, so pages are rebuilt at most every 5 minutes. */
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return pageMetadata({
    locale,
    alternates: homeAlternates(),
    title: `${SITE_NAME}: ${t.tagline}`,
    absoluteTitle: true,
    description: t.metaDescription,
  });
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const all = await getSummaries(locale);
  const posts = (await getPosts(locale)).slice(0, 3).map((p) => postSummary(p, locale));
  const latest = all.slice(0, 6);
  const quick = all.filter((r) => r.quick).slice(0, 4);
  const heroPicks = all.slice(0, 4);
  const recipesPath = sectionPath(locale, "recipes");
  const counts = categories
    .map((c) => ({ key: c, label: t.categories[c], n: all.filter((r) => r.category === c).length }))
    .filter((c) => c.n > 0);

  return (
    <Shell locale={locale} alternates={homeAlternates()} current="home">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              name: SITE_NAME,
              url: SITE_URL,
              logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
            },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/${locale}#website`,
              name: SITE_NAME,
              url: `${SITE_URL}/${locale}`,
              inLanguage: locale,
              description: t.metaDescription,
              publisher: { "@id": `${SITE_URL}/#organization` },
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}${sectionPath(locale, "search")}?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "ItemList",
              name: t.home.latest,
              itemListElement: latest.map((r, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE_URL}${recipeHrefFor(locale, r)}`,
                name: r.title,
              })),
            },
          ],
        }}
      />
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>{t.home.heroTitle}</h1>
            <p>{t.home.heroText}</p>
            <SearchForm locale={locale} />
            <Link href={recipesPath} className="btn ghost">
              {t.home.heroCta} →
            </Link>
          </div>
          <div className="hero-art" aria-hidden="true">
            {heroPicks.map((r) => (
              <Link key={r.id} href={recipeHrefFor(locale, r)} tabIndex={-1}>
                {r.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.image} alt="" />
                ) : (
                  <RecipeArt id={r.id} hue={r.hue} category={r.category} title={r.title} />
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="section-head">
          <h2>{t.home.latest}</h2>
          <Link href={recipesPath}>{t.home.heroCta} →</Link>
        </div>
        <div className="grid">
          {latest.map((r) => (
            <RecipeCard key={r.id} {...cardData(locale, r)} />
          ))}
        </div>
      </section>

      {quick.length ? (
        <section className="section wrap">
          <div className="section-head">
            <h2>{t.home.quick}</h2>
          </div>
          <div className="grid">
            {quick.map((r) => (
              <RecipeCard key={r.id} {...cardData(locale, r)} badge="≤ 30 min" />
            ))}
          </div>
        </section>
      ) : null}

      {posts.length ? (
        <section className="section wrap">
          <div className="section-head">
            <h2>{t.blog.latest}</h2>
            <Link href={sectionPath(locale, "blog")}>{t.blog.all} →</Link>
          </div>
          <div className="grid">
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
        </section>
      ) : null}

      <section className="section wrap">
        <div className="section-head">
          <h2>{t.home.browse}</h2>
        </div>
        <div className="cat-grid">
          {counts.map((c) => (
            <Link key={c.key} href={`${recipesPath}#${c.key}`} className="cat-tile">
              {c.label} <span>{c.n}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section wrap">
        <div className="promises">
          <h2>{t.home.promiseTitle}</h2>
          <div className="promise-grid">
            {t.home.promises.map((p, i) => (
              <div key={p.title}>
                <span className="promise-num">{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
