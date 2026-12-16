import { NextResponse } from "next/server";
import { isLocale } from "@/lib/i18n";
import { MAX_QUERY_LENGTH, search, type SearchKind } from "@/lib/search";

/**
 * GET /api/search?locale=en&q=chicken[&kind=recipe][&limit=20]
 * Searches the listed recipes (house + editors' studio recipes) in one language.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const locale = params.get("locale") ?? "";
  if (!isLocale(locale)) return NextResponse.json({ error: "Unknown locale" }, { status: 400 });
  const q = (params.get("q") ?? "").slice(0, MAX_QUERY_LENGTH);
  const kindParam = params.get("kind");
  const kind: SearchKind | undefined = kindParam === "recipe" || kindParam === "post" ? kindParam : undefined;
  const limit = Math.min(Math.max(Number(params.get("limit")) || 48, 1), 100);
  const { total, hits, partial } = await search(locale, q, { kind, limit });
  return NextResponse.json(
    { query: q, total, partial, results: hits },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300", "X-Robots-Tag": "noindex" } },
  );
}
