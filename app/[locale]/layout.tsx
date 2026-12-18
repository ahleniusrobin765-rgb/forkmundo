import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SITE_NAME, SITE_URL, getDict, htmlLang, isLocale, locales } from "@/lib/i18n";
import "../globals.css";

/**
 * No dynamicParams = false here: child segments inherit it, and the recipe/cook route must render
 * studio recipes published after the build. Unknown locales get notFound() below instead.
 */

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${SITE_NAME}: ${t.tagline}`, template: `%s | ${SITE_NAME}` },
    description: t.metaDescription,
    applicationName: SITE_NAME,
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#b3241a",
  width: "device-width",
  initialScale: 1,
};

const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={htmlLang[locale]}>
      <body>
        {children}
        <Analytics />
        {plausibleDomain ? (
          <Script defer data-domain={plausibleDomain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}
