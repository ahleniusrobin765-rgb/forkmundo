import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, locales, sections, type Locale, type SectionKey } from "@/lib/i18n";

/** Short addresses for links people send each other, so that each opens the page in their own language. */
const SHORT: Record<string, SectionKey> = { "/match": "match", "/week": "week" };

function preferredLocale(req: NextRequest): Locale {
  const header = req.headers.get("accept-language") || "";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { lang } of ranked) {
    if ((locales as readonly string[]).includes(lang)) return lang as Locale;
  }
  return defaultLocale;
}

/**
 * Only paths WITHOUT a locale prefix are redirected (e.g. "/" → "/es"), using the browser's language.
 * Localized pages are never redirected, so crawlers and visitors can reach every language.
 * No cookies are set.
 */
export function middleware(req: NextRequest) {
  const first = req.nextUrl.pathname.split("/")[1] || "";
  if (isLocale(first)) return NextResponse.next();
  const url = req.nextUrl.clone();
  const locale = preferredLocale(req);
  const path = req.nextUrl.pathname;
  const short = SHORT[path];
  url.pathname = `/${locale}${short ? `/${sections[short][locale]}` : path === "/" ? "" : path}`;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language");
  return res;
}

export const config = {
  matcher: ["/((?!_next|_vercel|api|sitemap.xml|robots.txt|icon.svg|favicon.ico|images|.*\\..*).*)"],
};
