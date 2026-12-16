import { getDict, sectionPath, type Locale } from "@/lib/i18n";

export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

/** A plain GET form to the search page, so it also works before JavaScript has loaded. */
export function SearchForm({
  locale,
  variant = "large",
  defaultValue,
}: {
  locale: Locale;
  variant?: "large" | "header";
  defaultValue?: string;
}) {
  const t = getDict(locale);
  return (
    <form role="search" action={sectionPath(locale, "search")} method="get" className={`search-form ${variant}`}>
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={variant === "header" ? t.search.button : t.search.placeholder}
        aria-label={t.search.title}
        maxLength={100}
        autoComplete="off"
        enterKeyHint="search"
      />
      <button type="submit" aria-label={t.search.button} title={t.search.button}>
        <SearchIcon />
        {variant === "large" ? <span>{t.search.button}</span> : null}
      </button>
    </form>
  );
}
