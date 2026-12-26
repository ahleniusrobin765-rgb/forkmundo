"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { getDict, type Locale } from "@/lib/i18n";
import type { SearchHit, SearchPageLink } from "@/lib/search";
import { PostCard } from "./PostCard";
import { RecipeCard } from "./RecipeCard";
import { SearchIcon } from "./SearchIcon";

type State =
  | { status: "idle" }
  | { status: "loading"; query: string }
  | { status: "done"; query: string; total: number; partial: boolean; pages: SearchPageLink[]; results: SearchHit[] }
  | { status: "error"; query: string };

/** Search box with results as you type. The query lives in ?q= so results can be shared and survive reload. */
export function SearchPage({
  locale,
  browse,
}: {
  locale: Locale;
  browse: { href: string; label: string }[];
}) {
  const t = getDict(locale);
  const [q, setQ] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const input = useRef<HTMLInputElement>(null);
  const seq = useRef(0);

  const run = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      const id = ++seq.current;
      if (!trimmed) {
        setState({ status: "idle" });
        return;
      }
      setState((s) => (s.status === "done" ? s : { status: "loading", query: trimmed }));
      try {
        const res = await fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(trimmed)}`);
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { total: number; partial?: boolean; pages?: SearchPageLink[]; results: SearchHit[] };
        if (id === seq.current)
          setState({
            status: "done",
            query: trimmed,
            total: data.total,
            partial: Boolean(data.partial),
            pages: data.pages ?? [],
            results: data.results,
          });
      } catch {
        if (id === seq.current) setState({ status: "error", query: trimmed });
      }
    },
    [locale],
  );

  // Read ?q= on load and on back/forward.
  useEffect(() => {
    const fromUrl = () => {
      const value = new URLSearchParams(window.location.search).get("q") ?? "";
      setQ(value);
      run(value);
    };
    fromUrl();
    if (!new URLSearchParams(window.location.search).get("q")) input.current?.focus();
    window.addEventListener("popstate", fromUrl);
    return () => window.removeEventListener("popstate", fromUrl);
  }, [run]);

  // Search as you type, a moment after the last key.
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onChange = (value: string) => {
    setQ(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const url = value.trim() ? `?q=${encodeURIComponent(value.trim())}` : window.location.pathname;
      history.replaceState(null, "", url);
      run(value);
    }, 200);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearTimeout(timer.current);
    const value = q.trim();
    history.replaceState(null, "", value ? `?q=${encodeURIComponent(value)}` : window.location.pathname);
    run(value);
    input.current?.blur();
  };

  return (
    <>
      <form role="search" className="search-form large" onSubmit={onSubmit}>
        <input
          ref={input}
          type="search"
          name="q"
          value={q}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.search.placeholder}
          aria-label={t.search.title}
          maxLength={100}
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" aria-label={t.search.button}>
          <SearchIcon />
          <span>{t.search.button}</span>
        </button>
      </form>

      {state.status === "done" && state.pages.length ? (
        <nav className="chips search-pages" aria-label={t.search.suggestions}>
          {state.pages.map((p) => (
            <Link key={p.href} href={p.href} className="chip">
              {p.label}
            </Link>
          ))}
        </nav>
      ) : null}

      <div className="search-status" role="status" aria-live="polite">
        {state.status === "loading" ? t.search.loading : null}
        {state.status === "done" && state.total > 0
          ? state.partial
            ? t.search.partial(state.query)
            : t.search.results(state.total, state.query)
          : null}
        {state.status === "error" ? t.search.error : null}
      </div>

      {state.status === "done" && state.total === 0 ? <p className="empty">{t.search.empty(state.query)}</p> : null}

      {state.status === "done" && state.results.some((h) => h.kind === "recipe") ? (
        <div className="grid">
          {state.results
            .filter((h) => h.kind === "recipe")
            .map((hit) =>
              hit.card ? (
                <RecipeCard key={hit.id} {...hit.card} />
              ) : (
                <Link key={hit.id} href={hit.href} className="card search-text-hit">
                  <h3>{hit.title}</h3>
                  <p>{hit.description}</p>
                </Link>
              ),
            )}
        </div>
      ) : null}

      {state.status === "done" && state.results.some((h) => h.kind === "post") ? (
        <section className="search-posts">
          <h2>{t.nav.blog}</h2>
          <div className="grid post-grid">
            {state.results
              .filter((h) => h.kind === "post" && h.postCard)
              .map((hit) => (
                <PostCard key={hit.id} {...hit.postCard!} />
              ))}
          </div>
        </section>
      ) : null}

      {state.status === "idle" || (state.status === "done" && state.total === 0) ? (
        <section className="search-browse">
          <h2>{t.search.browse}</h2>
          <div className="chips">
            {browse.map((b) => (
              <Link key={b.href} href={b.href} className="chip">
                {b.label}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
