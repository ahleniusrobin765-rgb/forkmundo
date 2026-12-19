import Link from "next/link";
import { getDict, languageNames, locales, sectionPath, type Locale, type SectionKey } from "@/lib/i18n";
import { LogoMark } from "./Logo";
import { SearchForm } from "./SearchForm";
import { ShopNavLink, Toaster } from "./ShopBits";

export type Alternates = Partial<Record<Locale, string>>;

export function Shell({
  locale,
  alternates,
  current,
  children,
}: {
  locale: Locale;
  alternates: Alternates;
  current?: SectionKey | "home" | "studio";
  children: React.ReactNode;
}) {
  const t = getDict(locale);
  const year = new Date().getFullYear();
  return (
    <>
      <a href="#main" className="skip">
        {t.skipToContent}
      </a>
      <header className="site-header">
        <div className="wrap">
          <Link href={`/${locale}`} className="logo" aria-label="Forkmundo">
            <LogoMark />
            <span>Forkmundo</span>
          </Link>
          <nav className="nav" aria-label="Main">
            {current === "search" ? null : <SearchForm locale={locale} variant="header" />}
            <Link href={sectionPath(locale, "recipes")} aria-current={current === "recipes" ? "page" : undefined}>
              {t.nav.recipes}
            </Link>
            <Link href={sectionPath(locale, "blog")} aria-current={current === "blog" ? "page" : undefined}>
              {t.nav.blog}
            </Link>
            <Link href={sectionPath(locale, "saved")} aria-current={current === "saved" ? "page" : undefined}>
              {t.nav.saved}
            </Link>
            <Link
              href={sectionPath(locale, "about")}
              className="hide-sm"
              aria-current={current === "about" ? "page" : undefined}
            >
              {t.nav.about}
            </Link>
            <Link
              href={`/${locale}/studio`}
              className="hide-sm"
              rel="nofollow"
              aria-current={current === "studio" ? "page" : undefined}
            >
              {t.nav.studio}
            </Link>
            <ShopNavLink locale={locale} href={sectionPath(locale, "shopping")} current={current === "shopping"} />
            <details className="lang">
              <summary aria-label={t.footer.language}>{locale}</summary>
              <ul>
                {locales.map((l) => (
                  <li key={l}>
                    <a href={alternates[l] ?? `/${l}`} hrefLang={l} lang={l} aria-current={l === locale ? "true" : undefined}>
                      {languageNames[l]}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <Toaster />
      <footer className="site-footer">
        <div className="wrap">
          <div>
            <Link href={`/${locale}`} className="logo">
              <LogoMark />
              Forkmundo
            </Link>
            <p>{t.footer.made}</p>
          </div>
          <nav aria-label="Footer">
            <Link href={sectionPath(locale, "recipes")}>{t.nav.recipes}</Link>
            <Link href={sectionPath(locale, "cooks")}>{t.cooks.title}</Link>
            <Link href={sectionPath(locale, "blog")}>{t.nav.blog}</Link>
            <Link href={sectionPath(locale, "shopping")}>{t.shopping.title}</Link>
            <Link href={`/${locale}/studio`} rel="nofollow">
              {t.nav.studio}
            </Link>
            <Link href={sectionPath(locale, "about")}>{t.footer.about}</Link>
            <Link href={sectionPath(locale, "privacy")}>{t.footer.privacy}</Link>
          </nav>
          <nav aria-label={t.footer.language}>
            {locales.map((l) => (
              <a key={l} href={alternates[l] ?? `/${l}`} hrefLang={l} lang={l}>
                {languageNames[l]}
              </a>
            ))}
          </nav>
          <small>© {year} Forkmundo</small>
        </div>
      </footer>
    </>
  );
}
