import { ImageResponse } from "next/og";
import { isLocale, locales } from "@/lib/i18n";
import { CARD, cardFont, cardNames, shareCard } from "@/lib/share-cards";

/** The share image of a tool or an evening, one file per language. */
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => locales.flatMap((locale) => cardNames.map((card) => ({ locale, card })));

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; card: string }> }) {
  const { locale, card } = await params;
  if (!isLocale(locale) || !cardNames.includes(card)) return new Response("Not found", { status: 404 });
  return new ImageResponse(await shareCard(card, locale), { ...CARD, fonts: [{ name: "Serif", data: await cardFont(), weight: 700 }] });
}
