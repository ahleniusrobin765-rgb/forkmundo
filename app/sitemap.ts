import type { MetadataRoute } from "next";
import { defaultLocale } from "@/lib/i18n";
import { getAllRecipes } from "@/lib/recipes";
import { absolute, alternateLocales, homeAlternates, recipeAlternates, sectionAlternates, type Alternates } from "@/lib/routes";

function entries(alt: Alternates, lastModified?: string, priority = 0.6): MetadataRoute.Sitemap {
  const present = alternateLocales(alt);
  const languages: Record<string, string> = {};
  for (const l of present) languages[l] = absolute(alt[l]!);
  languages["x-default"] = absolute(alt[defaultLocale] ?? alt[present[0]]!);
  return present.map((l) => ({
    url: absolute(alt[l]!),
    lastModified,
    priority,
    alternates: present.length > 1 ? { languages } : undefined,
  }));
}

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const recipes = await getAllRecipes();
  const newest = recipes[0]?.published;
  return [
    ...entries(homeAlternates(), newest, 1),
    ...entries(sectionAlternates("recipes"), newest, 0.9),
    ...recipes.flatMap((r) => entries(recipeAlternates(r), r.published, 0.8)),
    ...entries(sectionAlternates("about"), undefined, 0.3),
    ...entries(sectionAlternates("privacy"), undefined, 0.1),
  ];
}
