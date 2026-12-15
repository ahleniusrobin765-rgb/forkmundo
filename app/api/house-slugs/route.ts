import { NextResponse } from "next/server";
import { locales } from "@/lib/i18n";
import { getHouseRecipeKeys } from "@/lib/recipes";

export const dynamic = "force-static";

/** Ids and slugs taken by the house recipes, so the studio can warn before a clash. */
export function GET() {
  return NextResponse.json(getHouseRecipeKeys(), { headers: { "Cache-Control": "public, max-age=300" } });
}

export type HouseKeys = { ids: string[]; slugs: Record<(typeof locales)[number], string[]> };
