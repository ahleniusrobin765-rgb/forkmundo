import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cooked, CookedScore } from "@/components/cooked/Cooked";
import { CookAvatar } from "@/components/CookProfileBits";
import { CountView } from "@/components/CountView";
import { ExploreListPage } from "@/components/Explore";
import { JsonLd } from "@/components/JsonLd";
import { Pic } from "@/components/Pic";
import { PostArt, PostCard } from "@/components/PostCard";
import { PhotoActions, PrintButton } from "@/components/RecipeActions";
import { ProductShelf } from "@/components/ProductShelf";
import { ProfilePage } from "@/components/Profile";
import { RecipeArt } from "@/components/RecipeArt";
import { RecipeCard } from "@/components/RecipeCard";
import { DrinkPairings } from "@/components/DrinkPairings";
import { getSavedPairing } from "@/lib/drink-store";
import {
  ChangeWithAiButton,
  CookDock,
  StartCookingButton,
  MineBanner,
  MinePill,
  RecipeVersionProvider,
  VersionFacts,
  VersionIntro,
  VersionNutrition,
  VersionTips,
  VersionTitle,
  VersionedInteractive,
} from "@/components/RecipeVersion";
import { exploreAlternates, exploreTargetFor, getExploreList, getExploreParams, getListsWith } from "@/lib/explore";
import { originalVersion, presetsToHide } from "@/lib/adapt";
import { getCooked } from "@/lib/cooked";
import { scoreOf, type CookedEntry } from "@/lib/cooked-entry";
import { Shell } from "@/components/Shell";
import { GuidePage } from "@/components/path/GuidePage";
import { EveningPage } from "@/components/tools/EveningPage";
import { dishNames, eveningAlternates, eveningHref, eveningWith, getEvening, getEvenings } from "@/lib/evening-pages";
import { getDict, isLocale, locales, sectionPath, sections, type Locale } from "@/lib/i18n";
import {
  getAllRecipes,
  getCook,
  getRecipeById,
  getRecipeBySlug,
  getRecipesByAuthor,
  summarize,
  localizeIngredients,
  recipeVersionKey,
  relatedRecipes,
  totalMinutes,
  type Recipe,
} from "@/lib/recipes";
import { absolute, authorLd, cardData, cookAlternates, organizationLd, pageMetadata, recipeAlternates } from "@/lib/routes";
import { describeList, describeRecipe, fitTitle, recipeTitle, shorten } from "@/lib/seo";
import { businessDict } from "@/lib/i18n-business";
import { getBusiness } from "@/lib/businesses";
import { productsFor } from "@/lib/business";
import { cookDict } from "@/lib/i18n-cook";
import { chapters, guideAlternates, guideFor, pathLinks, pathText } from "@/lib/path";
import { eveningsDict } from "@/lib/i18n-evenings";
import { categoryHref, exploreDict } from "@/lib/i18n-explore";
import { ingredientLine, renderStepTokens } from "@/lib/units";
import { Markdown, parseMarkdown } from "@/lib/markdown";
import { getAllPosts, getPostBySlug, getPosts, postAlternates, postHref, postSummary, type Post } from "@/lib/posts";
import { readingMinutes } from "@/lib/post-draft";

/** Recipes published in the studio after the build are rendered on first visit. */
export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  const [recipes, posts, explore] = await Promise.all([getAllRecipes(), getAllPosts(), getExploreParams()]);
  const evenings = await Promise.all(locales.map(getEvenings));
  return locales.flatMap((locale, i) => [
    ...chapters.map((c) => ({ locale, section: sections.learn[locale], slug: c.slug[locale] })),
    ...evenings[i].map(({ evening }) => ({ locale, section: sections.evenings[locale], slug: evening.slug[locale] })),
    ...explore.filter((e) => e.locale === locale).map(({ slug }) => ({ locale, section: sections.explore[locale], slug })),
    ...recipes
      .filter((r) => r.locales[locale])
      .map((r) => ({ locale, section: sections.recipes[locale], slug: r.locales[locale]!.slug })),
    ...posts
      .filter((p) => p.locales[locale])
      .map((p) => ({ locale, section: sections.blog[locale], slug: p.locales[locale]!.slug })),
  ]);
}

type Params = Promise<{ locale: string; section: string; slug: string }>;

async function load(params: Params) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || section !== sections.recipes[locale]) return null;
  const recipe = await getRecipeBySlug(locale, slug);
  return recipe ? { locale, recipe } : null;
}

async function loadCook(params: Params) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || section !== sections.cooks[locale]) return null;
  const cook = await getCook(slug);
  return cook ? { locale, cook } : null;
}

async function loadPost(params: Params) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || section !== sections.blog[locale]) return null;
  const post = await getPostBySlug(locale, slug);
  return post ? { locale, post } : null;
}

async function loadExplore(params: Params) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || section !== sections.explore[locale]) return null;
  const target = exploreTargetFor(locale, slug);
  return target ? { locale, target } : null;
}

async function loadEvening(params: Params) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || section !== sections.evenings[locale]) return null;
  const served = await getEvening(locale, slug);
  return served ? { locale, served } : null;
}

async function loadGuide(params: Params) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || section !== sections.learn[locale]) return null;
  const chapter = guideFor(locale, slug);
  return chapter ? { locale, chapter } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const g = await loadGuide(params);
  if (g) {
    const { title, seo } = pathText(g.locale).chapters[g.chapter.id].guide;
    return pageMetadata({ locale: g.locale, alternates: guideAlternates(g.chapter), title: fitTitle(seo.title), shareTitle: title, description: seo.description, type: "article", card: g.chapter.id });
  }
  const n = await loadEvening(params);
  if (n) {
    const { evening } = n.served;
    const t = eveningsDict(n.locale);
    const own = t.evenings[evening.id];
    return pageMetadata({
      locale: n.locale,
      alternates: await eveningAlternates(evening),
      title: fitTitle(t.seoTitle(own.from)),
      shareTitle: own.title,
      description: t.seoText(own.from, dishNames(evening, n.locale).join(", ")),
      card: evening.id,
    });
  }
  const e = await loadExplore(params);
  if (e) {
    const list = await getExploreList(e.locale, e.target);
    if (!list) return {};
    return pageMetadata({
      locale: e.locale,
      alternates: await exploreAlternates(e.target),
      title: fitTitle(list.title),
      shareTitle: list.title,
      description: describeList(list.description, list.cards.map((c) => c.recipe.title), e.locale),
      indexable: list.indexed,
      image: list.cards.find((c) => c.recipe.image)?.recipe.image,
    });
  }
  const r = await load(params);
  if (!r) {
    const p = await loadPost(params);
    if (p) {
      const c = p.post.locales[p.locale]!;
      const meta = pageMetadata({
        locale: p.locale,
        alternates: postAlternates(p.post),
        title: fitTitle(c.title),
        shareTitle: c.title,
        description: c.description,
        type: "article",
        image: p.post.image || undefined,
      });
      return {
        ...meta,
        openGraph: {
          ...meta.openGraph,
          type: "article",
          publishedTime: p.post.published,
          modifiedTime: p.post.updated,
        },
      };
    }
    const k = await loadCook(params);
    if (!k) return {};
    const t = getDict(k.locale);
    return pageMetadata({
      locale: k.locale,
      alternates: cookAlternates(k.cook.username),
      title: fitTitle(k.cook.business ? `${k.cook.displayName}: ${businessDict(k.locale).kinds[k.cook.business.kind]}` : t.cooks.recipesBy(k.cook.displayName), k.cook.displayName),
      shareTitle: k.cook.business ? k.cook.displayName : t.cooks.recipesBy(k.cook.displayName),
      description:
        shorten(k.cook.bio ?? "") ||
        describeList(
          `${t.cooks.recipesBy(k.cook.displayName)}.`,
          (await getRecipesByAuthor(k.cook.username, k.locale)).map((r) => summarize(r, k.locale).title),
          k.locale,
        ),
      // An editor has read a business page. It is for search engines once there is something on it.
      indexable: k.cook.role === "editor" || Boolean(k.cook.business && (k.cook.business.products.length || (await getRecipesByAuthor(k.cook.username, k.locale)).length)),
    });
  }
  const c = r.recipe.locales[r.locale]!;
  const t = getDict(r.locale);
  return pageMetadata({
    locale: r.locale,
    alternates: recipeAlternates(r.recipe),
    title: recipeTitle(c.title, r.locale),
    shareTitle: c.title,
    description: describeRecipe(c.description, t.recipe.minutes(totalMinutes(r.recipe)), r.locale),
    type: "article",
    indexable: r.recipe.listed !== false,
    image: r.recipe.image || undefined,
  });
}

const iso = (min: number) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ""}${min % 60 ? `${min % 60}M` : ""}` || "PT0M";

const dietSchema = { vegetarian: "VegetarianDiet", vegan: "VeganDiet", glutenFree: "GlutenFreeDiet" } as const;

/** The stars of the people who cooked it, and their words in this language, all of it also shown on the page. */
function ratingLd(cooked: CookedEntry[], locale: Locale) {
  const score = scoreOf(cooked);
  if (!score) return {};
  const range = { bestRating: 5, worstRating: 1 };
  const reviews = cooked.filter((e) => e.comment && e.locale === locale).slice(0, 5);
  return {
    aggregateRating: { "@type": "AggregateRating", ratingValue: score.average, ratingCount: score.votes, ...range },
    ...(reviews.length
      ? {
          review: reviews.map((e) => ({
            "@type": "Review",
            author: { "@type": "Person", name: e.name },
            datePublished: e.date,
            reviewBody: e.comment,
            reviewRating: { "@type": "Rating", ratingValue: e.stars, ...range },
          })),
        }
      : {}),
  };
}

function recipeJsonLd(recipe: Recipe, locale: Locale, cooked: CookedEntry[]) {
  const c = recipe.locales[locale]!;
  const t = getDict(locale);
  const url = absolute(recipeAlternates(recipe)[locale]!);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Recipe",
      name: c.title,
      description: c.description,
      url,
      mainEntityOfPage: url,
      inLanguage: locale,
      ...(recipe.image ? { image: [absolute(recipe.image)] } : {}),
      author: authorLd(recipe.author, locale),
      publisher: organizationLd,
      datePublished: recipe.published,
      ...(recipe.updated ? { dateModified: recipe.updated } : {}),
      prepTime: iso(recipe.prepMinutes),
      cookTime: iso(recipe.cookMinutes),
      totalTime: iso(totalMinutes(recipe)),
      recipeYield: [String(recipe.servings), cookDict(locale).servings(recipe.servings)],
      recipeCategory: t.categories[recipe.category],
      recipeCuisine: c.cuisine,
      keywords: c.keywords.join(", "),
      ...(recipe.diets?.length ? { suitableForDiet: recipe.diets.map((d) => `https://schema.org/${dietSchema[d]}`) } : {}),
      nutrition: {
        "@type": "NutritionInformation",
        calories: `${recipe.nutrition.kcal} kcal`,
        proteinContent: `${recipe.nutrition.protein} g`,
        carbohydrateContent: `${recipe.nutrition.carbs} g`,
        fatContent: `${recipe.nutrition.fat} g`,
        servingSize: cookDict(locale).servings(1),
      },
      ...ratingLd(cooked, locale),
      recipeIngredient: localizeIngredients(recipe, locale)
        .filter((i) => i.kind === "item")
        .map((i) => (i.kind === "item" ? ingredientLine(i.qty, i.unit, i.name, locale) : "")),
      recipeInstructions: c.steps.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        text: renderStepTokens(s, locale, "metric"),
        url: `${url}#step-${i + 1}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.recipe.breadcrumbHome, item: absolute(`/${locale}`) },
        { "@type": "ListItem", position: 2, name: t.nav.recipes, item: absolute(sectionPath(locale, "recipes")) },
        {
          "@type": "ListItem",
          position: 3,
          name: t.categories[recipe.category],
          item: absolute(categoryHref(locale, recipe.category)),
        },
        { "@type": "ListItem", position: 4, name: c.title, item: url },
      ],
    },
  ];
}

async function PostPage({ locale, post }: { locale: Locale; post: Post }) {
  const t = getDict(locale);
  const c = post.locales[locale]!;
  const url = absolute(postHref(locale, c.slug));
  const blogPath = sectionPath(locale, "blog");

  // Recipe cards placed in the text with {{recipe:id}}, in this language only.
  const ids = parseMarkdown(c.body).flatMap((b) => (b.kind === "recipe" ? [b.id] : []));
  const embedded = new Map<string, Recipe>();
  for (const id of ids) {
    const rec = await getRecipeById(id);
    if (rec?.locales[locale]) embedded.set(id, rec);
  }
  const others = (await getPosts(locale)).filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <Shell locale={locale} alternates={postAlternates(post)} current="blog">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: c.title,
            description: c.description,
            url,
            mainEntityOfPage: url,
            inLanguage: locale,
            datePublished: post.published,
            dateModified: post.updated,
            ...(post.image ? { image: [absolute(post.image)] } : {}),
            author: authorLd(post.author, locale),
            publisher: organizationLd,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: t.recipe.breadcrumbHome, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.blog.title, item: absolute(blogPath) },
              { "@type": "ListItem", position: 3, name: c.title, item: url },
            ],
          },
        ]}
      />
      <article className="wrap post">
        <header className="post-head">
          <ol className="crumbs">
            <li>
              <Link href={`/${locale}`}>{t.recipe.breadcrumbHome}</Link>
            </li>
            <li>
              <Link href={blogPath}>{t.blog.title}</Link>
            </li>
          </ol>
          <h1>{c.title}</h1>
          <p className="lead">{c.description}</p>
          <p className="byline">
            {post.author ? (
              <>
                {t.recipe.by}{" "}
                <Link href={`${sectionPath(locale, "cooks")}/${post.author.username}`}>{post.author.displayName}</Link>
                {" · "}
              </>
            ) : null}
            <time dateTime={post.published}>{t.blog.date(post.published)}</time>
            {" · "}
            {t.blog.readTime(readingMinutes(c.body))}
          </p>
        </header>
        <div className="post-media">
          {post.image ? (
            <Pic src={post.image} alt={c.title} sizes="(max-width: 1200px) 100vw, 1160px" priority />
          ) : (
            <PostArt id={post.id} hue={post.hue} title={c.title} />
          )}
        </div>
        <div className="prose post-body">
          <Markdown
            source={c.body}
            renderRecipe={(id) => {
              const rec = embedded.get(id);
              if (!rec) return null;
              return (
                <div className="post-recipe">
                  <RecipeCard {...cardData(locale, summarize(rec, locale))} />
                </div>
              );
            }}
          />
        </div>
      </article>

      {others.length ? (
        <section className="section wrap related">
          <div className="section-head">
            <h2>{t.blog.otherPosts}</h2>
            <Link href={blogPath}>{t.blog.all} →</Link>
          </div>
          <div className="grid">
            {others.map((p) => {
              const s = postSummary(p, locale);
              return (
                <PostCard
                  key={s.id}
                  post={s}
                  href={postHref(locale, s.slug)}
                  dateLabel={t.blog.date(s.published)}
                  timeLabel={t.blog.readTime(s.minutes)}
                />
              );
            })}
          </div>
        </section>
      ) : null}
    </Shell>
  );
}

export default async function RecipePage({ params }: { params: Params }) {
  const g = await loadGuide(params);
  if (g) return <GuidePage {...g} />;
  const n = await loadEvening(params);
  if (n) return <EveningPage {...n} />;
  const e = await loadExplore(params);
  if (e) return (await ExploreListPage(e)) ?? notFound();
  const r = await load(params);
  if (!r) {
    const p = await loadPost(params);
    if (p) return <PostPage locale={p.locale} post={p.post} />;
    const { locale, section, slug } = await params;
    if (isLocale(locale) && section === sections.cooks[locale]) return <ProfilePage locale={locale} username={slug} />;
    notFound();
  }
  const { locale, recipe } = r;
  const t = getDict(locale);
  const c = recipe.locales[locale]!;
  const [related, lists, evening, cooked] = await Promise.all([
    relatedRecipes(recipe, locale),
    getListsWith(recipe, locale),
    eveningWith(recipe, locale),
    getCooked(recipe.id),
  ]);
  const score = cooked && scoreOf(cooked);
  const business = recipe.author?.business ? await getBusiness(recipe.author.username) : null;
  const b = businessDict(locale);
  if (evening) lists.push({ href: eveningHref(locale, evening), label: eveningsDict(locale).evenings[evening.id].title });
  lists.unshift(...pathLinks(recipe, locale));
  const recipesPath = sectionPath(locale, "recipes");
  const versionKey = recipeVersionKey(recipe, locale);
  // The visitor AI tools need the Anthropic key on the server; without it they are hidden.
  const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY);
  // Drinks an earlier visitor already got from the AI are shown straight away, without asking it again.
  const savedDrinks = c.drinks ? null : await getSavedPairing(recipe.id, locale, versionKey);

  return (
    <Shell locale={locale} alternates={recipeAlternates(recipe)} current="recipes">
      <JsonLd data={recipeJsonLd(recipe, locale, cooked ?? [])} />
      <CountView id={recipe.id} />
      <RecipeVersionProvider
        recipeId={recipe.id}
        locale={locale}
        versionKey={versionKey}
        original={originalVersion(recipe, locale)}
        hiddenPresets={[...presetsToHide(recipe.diets)]}
        aiEnabled={aiEnabled}
        cookedOn={Boolean(cooked)}
      >
        <article className="wrap">
          <div className="recipe-hero">
            <div>
              <ol className="crumbs">
                <li>
                  <Link href={`/${locale}`}>{t.recipe.breadcrumbHome}</Link>
                </li>
                <li>
                  <Link href={recipesPath}>{t.nav.recipes}</Link>
                </li>
                <li>
                  <Link href={categoryHref(locale, recipe.category)}>{t.categories[recipe.category]}</Link>
                </li>
              </ol>
              <MinePill />
              <h1>
                <VersionTitle />
              </h1>
              {recipe.author ? (
                <p className="byline byline-cook">
                  <CookAvatar name={recipe.author.displayName} username={recipe.author.username} src={recipe.author.avatar} size={32} />
                  <span>
                    {t.recipe.by}{" "}
                    <Link href={`${sectionPath(locale, "cooks")}/${recipe.author.username}`}>{recipe.author.displayName}</Link>
                  </span>
                  {business ? <span className="cook-badge business">{b.badge}</span> : null}
                </p>
              ) : null}
              {score ? <CookedScore locale={locale} score={score} /> : null}
              <VersionIntro />
              <VersionFacts
                labels={{ prep: t.recipe.prep, cook: t.recipe.cook, total: t.recipe.total }}
              />
              <div className="actions recipe-actions">
                <StartCookingButton />
                <ChangeWithAiButton />
                <PrintButton label={t.recipe.print} />
              </div>
            </div>
            <div className="media">
              {recipe.image ? (
                <Pic src={recipe.image} alt={c.title} sizes="(max-width: 860px) 100vw, 560px" priority />
              ) : (
                <RecipeArt id={recipe.id} hue={recipe.hue} category={recipe.category} title={c.title} />
              )}
              <PhotoActions
                id={recipe.id}
                title={c.title}
                labels={{ save: t.recipe.save, saved: t.recipe.saved, share: t.recipe.share, copied: t.recipe.linkCopied }}
              />
            </div>
          </div>

          <div id="mine" className="mine-anchor">
            <MineBanner />
          </div>

          <VersionedInteractive
            stepLabels={Array.from({ length: 60 }, (_, i) => t.recipe.step(i + 1))}
            shop={{ href: `${recipesPath}/${c.slug}`, listHref: sectionPath(locale, "shopping") }}
            labels={{
              servings: t.recipe.servings,
              ingredients: t.recipe.ingredients,
              steps: t.recipe.steps,
              metric: t.recipe.metric,
              us: t.recipe.us,
              cookMode: t.recipe.cookMode,
              cookModeOn: t.recipe.cookModeOn,
            }}
          >
            <VersionTips title={t.recipe.tips} />
            <VersionNutrition
              labels={{
                title: t.recipe.nutrition,
                perServing: t.recipe.perServing,
                kcal: t.recipe.kcal,
                protein: t.recipe.protein,
                carbs: t.recipe.carbs,
                fat: t.recipe.fat,
              }}
            />
          </VersionedInteractive>

          {business?.products.length ? (
            <section className="from-business no-print">
              <div className="section-head">
                <h2>
                  <small className="ad-mark">{b.ad}</small> {b.from(business.name)}
                </h2>
                <Link href={`${sectionPath(locale, "cooks")}/${business.username}`}>{b.seeAll(business.name)} →</Link>
              </div>
              <ProductShelf
                locale={locale}
                business={business}
                products={productsFor(business.products, localizeIngredients(recipe, locale).flatMap((i) => (i.kind === "item" ? i.name : [])))}
              />
            </section>
          ) : null}

          <DrinkPairings
            recipeId={recipe.id}
            locale={locale}
            versionKey={versionKey}
            stored={c.drinks ?? savedDrinks}
            storedByAi={!c.drinks && Boolean(savedDrinks)}
            aiEnabled={aiEnabled}
          />

          {cooked ? <Cooked locale={locale} recipeId={recipe.id} title={c.title} minutes={totalMinutes(recipe)} entries={cooked} /> : null}
        </article>
        <CookDock />
      </RecipeVersionProvider>

      {related.length ? (
        <section className="section wrap related">
          <div className="section-head">
            <h2>{t.recipe.more}</h2>
          </div>
          <div className="grid rail">
            {related.map((s) => (
              <RecipeCard key={s.id} {...cardData(locale, s)} sizes="(max-width: 760px) 240px, 350px" />
            ))}
          </div>
        </section>
      ) : null}
      {lists.length ? (
        <section className="section wrap related">
          <div className="section-head">
            <h2>{exploreDict(locale).moreLists}</h2>
          </div>
          <ul className="country-row">
            {lists.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="chip">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Shell>
  );
}
