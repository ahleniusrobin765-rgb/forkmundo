import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import { SearchIcon } from "./SearchIcon";
import { SuggestInput } from "./SuggestInput";

/** A plain GET form to the search page, so it also works before JavaScript has loaded. Suggests recipes and lists while typing. */
export function SearchForm({ locale, variant = "large" }: { locale: Locale; variant?: "large" | "header" }) {
  const t = getDict(locale);
  return (
    <form role="search" action={sectionPath(locale, "search")} method="get" className={`search-form ${variant}`}>
      <SuggestInput locale={locale} placeholder={variant === "header" ? t.search.button : t.search.placeholder} />
      <button type="submit" aria-label={t.search.button} title={t.search.button}>
        <SearchIcon />
        {variant === "large" ? <span>{t.search.button}</span> : null}
      </button>
    </form>
  );
}
