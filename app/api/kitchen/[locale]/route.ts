import { NextResponse } from "next/server";
import { isLocale, locales } from "@/lib/i18n";
import { getKitchenData } from "@/lib/kitchen/data";

/**
 * Every dish with what it needs, for the tools that work it out in the browser (the fridge, the week and the match).
 * One file per language, built like a page and served from the cache, so using the tools costs no database traffic.
 */
export const dynamic = "force-static";
export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return NextResponse.json({ error: "Unknown language." }, { status: 404 });
  return NextResponse.json(await getKitchenData(locale), { headers: { "X-Robots-Tag": "noindex" } });
}
