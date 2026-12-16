import { NextResponse } from "next/server";
import { getAllRecipes } from "@/lib/recipes";

export const revalidate = 300;

/** Listed recipes (id + English title), so the blog editor can place recipe cards in a post. */
export async function GET() {
  const recipes = (await getAllRecipes())
    .filter((r) => r.locales.en)
    .map((r) => ({ id: r.id, title: r.locales.en!.title }))
    .sort((a, b) => a.title.localeCompare(b.title));
  return NextResponse.json({ recipes });
}
