import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CookAvatar, CookBanner, CookLinks } from "@/components/CookProfileBits";
import { JsonLd } from "@/components/JsonLd";
import { RecipeActions } from "@/components/RecipeActions";
import { RecipeArt } from "@/components/RecipeArt";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeInteractive } from "@/components/RecipeInteractive";
import { Shell } from "@/components/Shell";
import { SITE_NAME, SITE_URL, getDict, isLocale, locales, sectionPath, sections, type Locale } from "@/lib/i18n";
import {
  getAllRecipes,
  getCook,
  getRecipeBySlug,
  getRecipesByAuthor,
  summarize,
  localizeIngredients,
  relatedRecipes,
  totalMinutes,
  type Recipe,
} from "@/lib/recipes";
import { absolute, cardData, pageMetadata, recipeAlternates, type Alternates } from "@/lib/routes";
import { ingredientLine, renderStepTokens } from "@/lib/units";

/** Recipes published in the studio after the build are rendered on first visit. */
export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  const recipes = await getAllRecipes();
  return locales.flatMap((locale) =>
    recipes
      .filter((r) => r.locales[locale])
      .map((r) => ({ locale, section: sections.recipes[locale], slug: r.locales[locale]!.slug })),
  );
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

const cookAlternates = (username: string): Alternates =>
  Object.fromEntries(locales.map((l) => [l, `${sectionPath(l, "cooks")}/${username}`])) as Alternates;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = await load(params);
  if (!r) {
    const k = await loadCook(params);
    if (!k) return {};
    const t = getDict(k.locale);
    return pageMetadata({
      locale: k.locale,
      alternates: cookAlternates(k.cook.username),
      title: t.cooks.recipesBy(k.cook.displayName),
      description: k.cook.bio || t.cooks.recipesBy(k.cook.displayName),
      indexable: k.cook.role === "editor",
    });
  }
  const c = r.recipe.locales[r.locale]!;
  return pageMetadata({
    locale: r.locale,
    alternates: recipeAlternates(r.recipe),
    title: c.title,
    description: c.description,
    type: "article",
    indexable: r.recipe.listed !== false,
  });
}

async function CookPage({ locale, username }: { locale: Locale; username: string }) {
  const cook = await getCook(username);
  if (!cook) notFound();
  const t = getDict(locale);
  const recipes = await getRecipesByAuthor(cook.username, locale);
  const url = absolute(`${sectionPath(locale, "cooks")}/${cook.username}`);
  const year = cook.joined ? cook.joined.slice(0, 4) : null;
  return (
    <Shell locale={locale} alternates={cookAlternates(cook.username)} current="cooks">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url,
          ...(cook.joined ? { dateCreated: cook.joined } : {}),
          mainEntity: {
            "@type": "Person",
            name: cook.displayName,
            alternateName: cook.username,
            url,
            ...(cook.bio ? { description: cook.bio } : {}),
            ...(cook.avatar ? { image: cook.avatar } : {}),
            ...(cook.links.length ? { sameAs: cook.links.map((l) => l.url) } : {}),
          },
        }}
      />
      <div className="wrap cook-profile">
        <CookBanner username={cook.username} src={cook.banner} alt="" />
        <header className="cook-head">
          <CookAvatar name={cook.displayName} username={cook.username} src={cook.avatar} size={132} className="cook-head-avatar" />
          <div className="cook-head-text">
            <h1>{cook.displayName}</h1>
            <p className="cook-handle">
              @{cook.username}
              {cook.role === "editor" ? <span className="cook-badge">{t.cooks.editor}</span> : null}
            </p>
            {cook.bio ? <p className="cook-bio">{cook.bio}</p> : null}
            <CookLinks links={cook.links} />
          </div>
          <div className="cook-stats">
            <strong>{recipes.length}</strong>
            <span>{t.nav.recipes}</span>
            {year ? <small>{t.cooks.since(year)}</small> : null}
          </div>
        </header>
        <section className="section">
          <div className="section-head">
            <h2>{t.cooks.recipesBy(cook.displayName)}</h2>
          </div>
          {recipes.length ? (
            <div className="grid">
              {recipes.map((r) => {
                const s = summarize(r, locale);
                return <RecipeCard key={s.id} {...cardData(locale, s)} />;
              })}
            </div>
          ) : (
            <p className="empty">{t.cooks.noRecipes}</p>
          )}
        </section>
      </div>
    </Shell>
  );
}

const iso = (min: number) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ""}${min % 60 ? `${min % 60}M` : ""}` || "PT0M";

const dietSchema = { vegetarian: "VegetarianDiet", vegan: "VeganDiet", glutenFree: "GlutenFreeDiet" } as const;

function recipeJsonLd(recipe: Recipe, locale: (typeof locales)[number]) {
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
      inLanguage: locale,
      ...(recipe.image ? { image: [absolute(recipe.image)] } : {}),
      author: recipe.author
        ? {
            "@type": "Person",
            name: recipe.author.displayName,
            url: absolute(`${sectionPath(locale, "cooks")}/${recipe.author.username}`),
          }
        : { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      datePublished: recipe.published,
      prepTime: iso(recipe.prepMinutes),
      cookTime: iso(recipe.cookMinutes),
      totalTime: iso(totalMinutes(recipe)),
      recipeYield: [String(recipe.servings), `${recipe.servings} ${t.recipe.servings.toLowerCase()}`],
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
        servingSize: "1",
      },
      recipeIngredient: localizeIngredients(recipe, locale)
        .filter((i) => i.kind === "item")
        .map((i) => (i.kind === "item" ? ingredientLine(i.qty, i.unit, i.name, locale) : "")),
      recipeInstructions: c.steps.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        text: renderStepTokens(s, locale, "metric"),
        url: `${url}#recipe`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.recipe.breadcrumbHome, item: absolute(`/${locale}`) },
        { "@type": "ListItem", position: 2, name: t.nav.recipes, item: absolute(sectionPath(locale, "recipes")) },
        { "@type": "ListItem", position: 3, name: c.title, item: url },
      ],
    },
  ];
}

export default async function RecipePage({ params }: { params: Params }) {
  const r = await load(params);
  if (!r) {
    const { locale, section, slug } = await params;
    if (isLocale(locale) && section === sections.cooks[locale]) return <CookPage locale={locale} username={slug} />;
    notFound();
  }
  const { locale, recipe } = r;
  const t = getDict(locale);
  const c = recipe.locales[locale]!;
  const related = await relatedRecipes(recipe, locale);
  const recipesPath = sectionPath(locale, "recipes");

  return (
    <Shell locale={locale} alternates={recipeAlternates(recipe)} current="recipes">
      <JsonLd data={recipeJsonLd(recipe, locale)} />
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
                <Link href={`${recipesPath}#${recipe.category}`}>{t.categories[recipe.category]}</Link>
              </li>
            </ol>
            <h1>{c.title}</h1>
            {recipe.author ? (
              <p className="byline">
                {t.recipe.by}{" "}
                <Link href={`${sectionPath(locale, "cooks")}/${recipe.author.username}`}>{recipe.author.displayName}</Link>
              </p>
            ) : null}
            <p className="lead">{c.intro}</p>
            <dl className="facts">
              <div>
                <dt>{t.recipe.prep}</dt>
                <dd>{t.recipe.minutes(recipe.prepMinutes)}</dd>
              </div>
              <div>
                <dt>{t.recipe.cook}</dt>
                <dd>{t.recipe.minutes(recipe.cookMinutes)}</dd>
              </div>
              <div>
                <dt>{t.recipe.total}</dt>
                <dd>{t.recipe.minutes(totalMinutes(recipe))}</dd>
              </div>
              <div>
                <dt>{t.recipe.servings}</dt>
                <dd>{recipe.servings}</dd>
              </div>
            </dl>
            <RecipeActions
              id={recipe.id}
              labels={{ jump: t.recipe.jump, save: t.recipe.save, saved: t.recipe.saved, print: t.recipe.print }}
            />
          </div>
          <div className="media">
            {recipe.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={recipe.image} alt={c.title} />
            ) : (
              <RecipeArt id={recipe.id} hue={recipe.hue} category={recipe.category} title={c.title} />
            )}
          </div>
        </div>

        <RecipeInteractive
          locale={locale}
          baseServings={recipe.servings}
          ingredients={localizeIngredients(recipe, locale)}
          steps={c.steps}
          stepLabels={c.steps.map((_, i) => t.recipe.step(i + 1))}
          labels={{
            servings: t.recipe.servings,
            ingredients: t.recipe.ingredients,
            steps: t.recipe.steps,
            metric: t.recipe.metric,
            us: t.recipe.us,
            cookMode: t.recipe.cookMode,
            cookModeOn: t.recipe.cookModeOn,
          }}
        />

        <div className="recipe-body" style={{ marginTop: 0 }}>
          <div />
          <div>
            {c.tips.length ? (
              <section className="tips">
                <h2>{t.recipe.tips}</h2>
                <ul>
                  {c.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className="nutrition">
              <h2>{t.recipe.nutrition}</h2>
              <small>{t.recipe.perServing}</small>
              <dl>
                <div>
                  <dt>{t.recipe.kcal}</dt>
                  <dd>{recipe.nutrition.kcal}</dd>
                </div>
                <div>
                  <dt>{t.recipe.protein}</dt>
                  <dd>{recipe.nutrition.protein} g</dd>
                </div>
                <div>
                  <dt>{t.recipe.carbs}</dt>
                  <dd>{recipe.nutrition.carbs} g</dd>
                </div>
                <div>
                  <dt>{t.recipe.fat}</dt>
                  <dd>{recipe.nutrition.fat} g</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </article>

      {related.length ? (
        <section className="section wrap related">
          <div className="section-head">
            <h2>{t.recipe.more}</h2>
          </div>
          <div className="grid">
            {related.map((s) => (
              <RecipeCard key={s.id} {...cardData(locale, s)} />
            ))}
          </div>
        </section>
      ) : null}
    </Shell>
  );
}
