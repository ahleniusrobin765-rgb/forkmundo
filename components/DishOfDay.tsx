import Link from "next/link";
import type { DishOfDay as Dish } from "@/lib/dish-of-day";
import { getDict, type Locale } from "@/lib/i18n";
import { recipeHrefFor } from "@/lib/routes";
import { Pic } from "./Pic";
import { RecipeArt } from "./RecipeArt";

/** The first thing on the home page: today's dish with a large photo and a few words about it. */
export function DishOfDay({ dish, locale }: { dish: Dish; locale: Locale }) {
  const t = getDict(locale);
  const { recipe, country } = dish;
  const href = recipeHrefFor(locale, recipe);
  return (
    <section className="wrap dish" aria-labelledby="dish-title">
      <Link href={href} className="dish-photo" tabIndex={-1} aria-hidden="true">
        {recipe.image ? (
          <Pic src={recipe.image} alt="" sizes="(max-width: 860px) 100vw, 640px" priority />
        ) : (
          <RecipeArt id={recipe.id} hue={recipe.hue} category={recipe.category} title={recipe.title} />
        )}
      </Link>
      <div className="dish-text">
        <p className="dish-kicker">{t.home.dish}</p>
        <h2 id="dish-title">
          <Link href={href}>{recipe.title}</Link>
        </h2>
        <ul className="dish-facts">
          {country ? (
            <li>
              <Link href={country.href}>{country.name}</Link>
            </li>
          ) : null}
          <li>{t.recipe.minutes(recipe.totalMinutes)}</li>
          {dish.kcal ? <li>{dish.kcal} kcal</li> : null}
        </ul>
        <p className="dish-intro">{dish.intro}</p>
        <Link href={href} className="btn">
          {t.home.dishCta} →
        </Link>
      </div>
    </section>
  );
}
