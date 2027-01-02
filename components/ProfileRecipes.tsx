"use client";

import { useState } from "react";
import { businessDict } from "@/lib/i18n-business";
import type { Locale } from "@/lib/i18n";
import { RecipeCard } from "./RecipeCard";
import type { CardData } from "./SavedList";

const PAGE = 24;
/** With fewer recipes than this there is nothing to sort through. */
const FILTER_FROM = 9;
const MAX_COUNTRIES = 10;

type Card = CardData & { country: string | null };

/** Most common first. */
function tally(values: (string | null)[]): [string, number][] {
  const n = new Map<string, number>();
  for (const v of values) if (v) n.set(v, (n.get(v) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]);
}

/** A cook's recipes, a page at a time, by category and country. */
export function ProfileRecipes({ locale, cards }: { locale: Locale; cards: Card[] }) {
  const t = businessDict(locale).profile;
  const [category, setCategory] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  const inCategory = (c: Card) => !category || c.categoryLabel === category;
  const inCountry = (c: Card) => !country || c.country === country;
  const list = cards.filter((c) => inCategory(c) && inCountry(c));
  // Each row only offers what gives a result together with the other one.
  const categories = tally(cards.filter(inCountry).map((c) => c.categoryLabel));
  const countries = tally(cards.filter(inCategory).map((c) => c.country)).slice(0, MAX_COUNTRIES);
  if (country && !countries.some(([name]) => name === country)) countries.push([country, list.length]);

  const row = (label: string, values: [string, number][], active: string | null, pick: (v: string | null) => void) =>
    values.length > 1 || active ? (
      <div className="chips pf-chips" role="group" aria-label={label}>
        <button type="button" className="chip" aria-pressed={active === null} onClick={() => pick(null)}>
          {t.all}
        </button>
        {values.map(([name, n]) => (
          <button key={name} type="button" className="chip" aria-pressed={active === name} onClick={() => pick(active === name ? null : name)}>
            {name} <small>{n}</small>
          </button>
        ))}
      </div>
    ) : null;

  const reset = (set: (v: string | null) => void) => (v: string | null) => {
    set(v);
    setShown(PAGE);
  };

  return (
    <>
      {cards.length >= FILTER_FROM ? (
        <div className="pf-filters">
          {row(t.filter, categories, category, reset(setCategory))}
          {row(t.countryFilter, countries, country, reset(setCountry))}
        </div>
      ) : null}
      <div className="grid">
        {list.slice(0, shown).map(({ country: _, ...c }) => (
          <RecipeCard key={c.recipe.id} {...c} />
        ))}
      </div>
      {list.length > shown ? (
        <p className="pf-more">
          <button type="button" className="btn ghost" onClick={() => setShown(shown + PAGE)}>
            {t.more(Math.min(PAGE, list.length - shown))}
          </button>
        </p>
      ) : null}
    </>
  );
}
