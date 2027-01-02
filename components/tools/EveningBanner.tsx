import Link from "next/link";
import { dishNames, eveningHref, getEvenings } from "@/lib/evening-pages";
import { art } from "@/lib/evening-art";
import type { Locale } from "@/lib/i18n";
import { eveningsDict } from "@/lib/i18n-evenings";
import { skyStyle } from "@/lib/sky";
import "./cards.css";

/** From a country's recipes to its dinner party menu, where there is one. */
export async function EveningBanner({ locale, country }: { locale: Locale; country: string }) {
  const evening = (await getEvenings(locale)).find((e) => e.evening.id === country)?.evening;
  if (!evening) return null;
  const t = eveningsDict(locale);
  const own = t.evenings[evening.id];
  const { city } = art[evening.city];
  return (
    <Link href={eveningHref(locale, evening)} className="evening-banner" style={skyStyle(evening.look.sky)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={city.src} width={city.width} height={city.height} alt="" loading="lazy" decoding="async" />
      <small>{t.kind(own.from)}</small>
      <strong>{own.title}</strong>
      <span>{dishNames(evening, locale).join(", ")}</span>
    </Link>
  );
}
