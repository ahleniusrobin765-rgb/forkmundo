import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { RecipeActions } from "@/components/RecipeActions";
import { RecipeArt } from "@/components/RecipeArt";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeInteractive } from "@/components/RecipeInteractive";
import { Shell } from "@/components/Shell";
import { SITE_NAME, SITE_URL, getDict, isLocale, locales, sectionPath, sections } from "@/lib/i18n";
import {
  getAllRecipes,
  getRecipeBySlug,
  localizeIngredients,
  relatedRecipes,
  totalMinutes,
  type Recipe,
} from "@/lib/recipes";
import { absolute, cardData, pageMetadata, recipeAlternates } from "@/lib/routes";
import { ingredientLine, renderStepTokens } from "@/lib/units";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getAllRecipes().map((r) => ({ locale, section: sections.recipes[locale], slug: r.locales[locale].slug })),
  );
}

type Params = Promise<{ locale: string; section: string; slug: string }>;

async function load(params: Params) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || section !== sections.recipes[locale]) return null;
  const recipe = getRecipeBySlug(locale, slug);
  return recipe ? { locale, recipe } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = await load(params);
  if (!r) return {};
  const c = r.recipe.locales[r.locale];
  return pageMetadata({
    locale: r.locale,
    alternates: recipeAlternates(r.recipe),
    title: c.title,
    description: c.description,
    type: "article",
  });
}

const iso = (min: number) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ""}${min % 60 ? `${min % 60}M` : ""}` || "PT0M";

const dietSchema = { vegetarian: "VegetarianDiet", vegan: "VeganDiet", glutenFree: "GlutenFreeDiet" } as const;

function recipeJsonLd(recipe: Recipe, locale: (typeof locales)[number]) {
  const c = recipe.locales[locale];
  const t = getDict(locale);
  const url = absolute(recipeAlternates(recipe)[locale]);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Recipe",
      name: c.title,
      description: c.description,
      url,
      inLanguage: locale,
      ...(recipe.image ? { image: [absolute(recipe.image)] } : {}),
      author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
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
  if (!r) notFound();
  const { locale, recipe } = r;
  const t = getDict(locale);
  const c = recipe.locales[locale];
  const related = relatedRecipes(recipe, locale);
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
