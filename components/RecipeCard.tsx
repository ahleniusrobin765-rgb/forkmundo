import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { RecipeSummary } from "@/lib/recipes";
import { RecipeArt } from "./RecipeArt";

export function recipeHref(locale: Locale, recipesSegment: string, slug: string) {
  return `/${locale}/${recipesSegment}/${slug}`;
}

export function RecipeCard({
  recipe,
  href,
  categoryLabel,
  timeLabel,
  badge,
}: {
  recipe: RecipeSummary;
  href: string;
  categoryLabel: string;
  timeLabel: string;
  badge?: string;
}) {
  return (
    <Link href={href} className="card">
      <div className="card-media">
        {recipe.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={recipe.image} alt={recipe.title} loading="lazy" />
        ) : (
          <RecipeArt id={recipe.id} hue={recipe.hue} category={recipe.category} title={recipe.title} />
        )}
        {badge ? <span className="card-badge">{badge}</span> : null}
      </div>
      <h3>{recipe.title}</h3>
      <div className="card-meta">
        <span className="cat">{categoryLabel}</span>
        <span>{timeLabel}</span>
      </div>
    </Link>
  );
}
