import Link from "next/link";
import { categories, getDict, languageNames, locales, sectionPath, type Locale, type SectionKey } from "@/lib/i18n";
import { businessDict } from "@/lib/i18n-business";
import { categoryHref, exploreDict } from "@/lib/i18n-explore";
import { storesDict } from "@/lib/i18n-stores";
import { pathText } from "@/lib/path";
import { toolLinks, toolsDict } from "@/lib/tools";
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
            <Link href={sectionPath(locale, "explore")} aria-current={current === "explore" ? "page" : undefined}>
              {exploreDict(locale).nav}
            </Link>
            <Link
              href={sectionPath(locale, "blog")}
              className="hide-sm"
              aria-current={current === "blog" ? "page" : undefined}
            >
              {t.nav.blog}
            </Link>
            <Link href={sectionPath(locale, "saved")} aria-current={current === "saved" ? "page" : undefined}>
              <span className="nav-saved-text">{t.nav.saved}</span>
              <svg className="nav-saved-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1Z" />
              </svg>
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
              <summary aria-label={`${t.footer.language}: ${locale}`}>{locale}</summary>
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
          <nav aria-label={exploreDict(locale).categoriesTitle}>
            {categories.map((c) => (
              <Link key={c} href={categoryHref(locale, c)} prefetch={false}>
                {exploreDict(locale).categories[c].title}
              </Link>
            ))}
          </nav>
          <nav aria-label={toolsDict(locale).title}>
            {toolLinks(locale).map((l) => (
              <Link key={l.key} href={l.href} prefetch={false}>
                {l.name}
              </Link>
            ))}
            <Link href={sectionPath(locale, "learn")} prefetch={false}>
              {pathText(locale).name}
            </Link>
          </nav>
          <nav aria-label="Footer">
            <Link href={sectionPath(locale, "recipes")}>{t.nav.recipes}</Link>
            <Link href={sectionPath(locale, "explore")}>{exploreDict(locale).nav}</Link>
            <Link href={sectionPath(locale, "cooks")}>{t.cooks.title}</Link>
            <Link href={sectionPath(locale, "business")} prefetch={false}>{businessDict(locale).cooks.joinBusiness}</Link>
            <Link href={sectionPath(locale, "blog")}>{t.nav.blog}</Link>
            <Link href={sectionPath(locale, "shopping")}>{t.shopping.title}</Link>
            <Link href={sectionPath(locale, "stores")} prefetch={false}>{storesDict(locale).title}</Link>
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
