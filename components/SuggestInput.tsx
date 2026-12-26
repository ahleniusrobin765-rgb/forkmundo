"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import type { SearchHit, SearchPageLink } from "@/lib/search";
import { Pic } from "./Pic";
import { SearchIcon } from "./SearchIcon";

const MIN_LETTERS = 2;
const MAX_HITS = 6;

type Suggestions = { query: string; total: number; partial: boolean; pages: SearchPageLink[]; hits: SearchHit[] };

/**
 * The text field of SearchForm, with matching lists and recipes under it while typing.
 * Arrow keys move through them, Enter opens the marked one and Escape closes them.
 * The field keeps its own value, so what was typed before JavaScript loaded is not lost.
 */
export function SuggestInput({ locale, placeholder }: { locale: Locale; placeholder: string }) {
  const t = getDict(locale);
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const request = useRef<AbortController | null>(null);
  const [found, setFound] = useState<Suggestions | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const stop = useCallback(() => {
    clearTimeout(timer.current);
    request.current?.abort();
  }, []);

  const suggest = useCallback(
    (value: string) => {
      stop();
      setActive(-1);
      const query = value.trim();
      if (query.length < MIN_LETTERS) {
        setFound(null);
        setOpen(false);
        return;
      }
      timer.current = setTimeout(async () => {
        const controller = new AbortController();
        request.current = controller;
        try {
          const res = await fetch(`/api/search?locale=${locale}&limit=${MAX_HITS}&q=${encodeURIComponent(query)}`, {
            signal: controller.signal,
          });
          if (!res.ok) throw new Error(String(res.status));
          const data = (await res.json()) as { total: number; partial: boolean; pages?: SearchPageLink[]; results: SearchHit[] };
          if (controller.signal.aborted) return;
          setFound({ query, total: data.total, partial: data.partial, pages: data.pages ?? [], hits: data.results });
          setActive(-1);
          setOpen(true);
        } catch {
          // No suggestions is fine: the search itself still works with Enter.
          if (!controller.signal.aborted) setOpen(false);
        }
      }, 150);
    },
    [locale, stop],
  );

  useEffect(() => {
    const el = input.current;
    if (el && el === document.activeElement && el.value) suggest(el.value);
    return stop;
  }, [suggest, stop]);

  const close = () => {
    stop();
    setOpen(false);
    setActive(-1);
  };

  const searchHref = found ? `${sectionPath(locale, "search")}?q=${encodeURIComponent(found.query)}` : "";
  const showAll = found !== null && !found.partial && found.total > found.hits.length;
  const count = found ? found.pages.length + found.hits.length + (showAll ? 1 : 0) : 0;
  const optionId = (i: number) => `${listId}-${i}`;
  const option = (i: number) => ({
    id: optionId(i),
    role: "option",
    "aria-selected": i === active,
    tabIndex: -1,
    prefetch: false,
    onClick: close,
  });

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && count) {
      e.preventDefault();
      // One step past either end is the field itself (-1).
      const from = open ? active : -1;
      const next = e.key === "ArrowDown" ? (from + 1 >= count ? -1 : from + 1) : from < 0 ? count - 1 : from - 1;
      setOpen(true);
      setActive(next);
      if (next >= 0) document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && open && active >= 0) {
      e.preventDefault();
      document.getElementById(optionId(active))?.click();
    }
  };

  return (
    <>
      <input
        ref={input}
        type="search"
        name="q"
        placeholder={placeholder}
        aria-label={t.search.title}
        maxLength={100}
        autoComplete="off"
        enterKeyHint="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && count > 0}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        onChange={(e) => suggest(e.target.value)}
        onFocus={() => found && setOpen(true)}
        onBlur={close}
        onKeyDown={onKeyDown}
      />
      {open && found ? (
        // Keeps the focus in the field, so that a press on a suggestion does not close the list first.
        <div className="suggest" onMouseDown={(e) => e.preventDefault()}>
          {count ? (
            <div id={listId} role="listbox" aria-label={t.search.suggestions}>
              {found.pages.map((p, i) => (
                <Link key={p.href} href={p.href} {...option(i)}>
                  <span className="suggest-pic">
                    <SearchIcon />
                  </span>
                  <span className="suggest-text">{p.label}</span>
                </Link>
              ))}
              {found.hits.map((hit, i) => {
                const image = hit.card?.recipe.image ?? hit.postCard?.post.image;
                return (
                  <Link key={hit.href} href={hit.href} {...option(found.pages.length + i)}>
                    <span className="suggest-pic">{image ? <Pic src={image} alt="" sizes="44px" /> : null}</span>
                    <span className="suggest-text">
                      {hit.title}
                      <small>{hit.card ? `${hit.card.categoryLabel} · ${hit.card.timeLabel}` : t.nav.blog}</small>
                    </span>
                  </Link>
                );
              })}
              {showAll ? (
                <Link href={searchHref} className="suggest-all" {...option(count - 1)}>
                  {t.search.seeAll(found.total, found.query)}
                </Link>
              ) : null}
            </div>
          ) : (
            <p className="suggest-empty" role="status">
              {t.search.empty(found.query)}
            </p>
          )}
        </div>
      ) : null}
    </>
  );
}
