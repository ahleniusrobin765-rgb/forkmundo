import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { StudioApp } from "@/components/studio/StudioApp";
import { isLocale, locales, type Locale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };

const alternates = Object.fromEntries(locales.map((l) => [l, `/${l}/studio`])) as Record<Locale, string>;

export default async function StudioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <Shell locale={locale} alternates={alternates} current="studio">
      <div className="wrap studio">
        <header className="page-head">
          <h1>Studio</h1>
          <p>Write recipes and blog posts, translate them and publish them on Forkmundo.</p>
        </header>
        <StudioApp locale={locale} />
      </div>
    </Shell>
  );
}
