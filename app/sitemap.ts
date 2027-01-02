import type { MetadataRoute } from "next";
import { defaultLocale } from "@/lib/i18n";
import { eveningAlternates } from "@/lib/evening-pages";
import { evenings } from "@/lib/evenings";
import { getBusinesses } from "@/lib/businesses";
import { getExploreSitemap } from "@/lib/explore";
import { GUIDES_UPDATED, chapters, guideAlternates } from "@/lib/path";
import { blogAlternates, getAllPosts, postAlternates } from "@/lib/posts";
import { getAllRecipes, getCooks, lastUpdated } from "@/lib/recipes";
import {
  absolute,
  alternateLocales,
  cookAlternates,
  homeAlternates,
  recipeAlternates,
  sectionAlternates,
  type Alternates,
} from "@/lib/routes";
import { tools } from "@/lib/tools";

function entries(alt: Alternates, lastModified?: string, priority = 0.6, image?: string): MetadataRoute.Sitemap {
  const present = alternateLocales(alt);
  const languages: Record<string, string> = {};
  for (const l of present) languages[l] = absolute(alt[l]!);
  languages["x-default"] = absolute(alt[defaultLocale] ?? alt[present[0]]!);
  return present.map((l) => ({
    url: absolute(alt[l]!),
    lastModified,
    priority,
    alternates: present.length > 1 ? { languages } : undefined,
    images: image ? [absolute(image)] : undefined,
  }));
}

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [recipes, posts, explore, cooks, businesses] = await Promise.all([getAllRecipes(), getAllPosts(), getExploreSitemap(), getCooks(), getBusinesses()]);
  const newest = lastUpdated(recipes);
  const menus = (await Promise.all(evenings.map(eveningAlternates))).filter((alternates) => Object.keys(alternates).length);
  const newestPost = posts.map((p) => p.updated).sort().at(-1);
  return [
    ...entries(homeAlternates(), newest, 1),
    ...entries(sectionAlternates("recipes"), newest, 0.9),
    ...entries(sectionAlternates("explore"), newest, 0.9),
    ...tools.flatMap((key) => entries(sectionAlternates(key), newest, 0.9)),
    ...entries(sectionAlternates("learn"), GUIDES_UPDATED, 0.9),
    ...chapters.flatMap((c) => entries(guideAlternates(c), GUIDES_UPDATED, 0.8)),
    ...menus.flatMap((alternates) => entries(alternates, undefined, 0.8)),
    ...explore.flatMap((e) => entries(e.alternates, e.updated, 0.7)),
    ...recipes.flatMap((r) => entries(recipeAlternates(r), r.updated ?? r.published, 0.8, r.image)),
    ...(posts.length ? entries(await blogAlternates(), newestPost, 0.7) : []),
    ...posts.flatMap((p) => entries(postAlternates(p), p.updated, 0.6, p.image)),
    // Members' profiles are kept out of search engines, as their pages say.
    ...cooks.filter((c) => c.role === "editor" && !businesses.some((b) => b.username === c.username && b.products.length)).flatMap((c) => entries(cookAlternates(c.username), undefined, 0.4)),
    ...businesses.filter((b) => b.products.length).flatMap((b) => entries(cookAlternates(b.username), undefined, 0.5)),
    ...entries(sectionAlternates("business"), undefined, 0.5),
    ...entries(sectionAlternates("about"), undefined, 0.3),
    ...entries(sectionAlternates("privacy"), undefined, 0.1),
  ];
}
