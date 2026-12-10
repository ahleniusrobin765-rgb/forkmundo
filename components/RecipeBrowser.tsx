"use client";

import { useEffect, useState } from "react";
import type { Category } from "@/lib/i18n";
import { RecipeCard } from "./RecipeCard";
import type { CardData } from "./SavedList";

export function RecipeBrowser({
  cards,
  categories,
  allLabel,
  empty,
}: {
  cards: CardData[];
  categories: { key: Category; label: string }[];
  allLabel: string;
  empty: string;
}) {
  const [active, setActive] = useState<Category | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      setActive(categories.some((c) => c.key === h) ? (h as Category) : null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [categories]);

  const pick = (c: Category | null) => {
    setActive(c);
    history.replaceState(null, "", c ? `#${c}` : window.location.pathname);
  };

  const shown = active ? cards.filter((c) => c.recipe.category === active) : cards;
  const used = categories.filter((c) => cards.some((card) => card.recipe.category === c.key));

  return (
    <>
      <div className="chips" role="group">
        <button type="button" className="chip" aria-pressed={active === null} onClick={() => pick(null)}>
          {allLabel}
        </button>
        {used.map((c) => (
          <button key={c.key} type="button" className="chip" aria-pressed={active === c.key} onClick={() => pick(c.key)}>
            {c.label}
          </button>
        ))}
      </div>
      {shown.length ? (
        <div className="grid">
          {shown.map((c) => (
            <RecipeCard key={c.recipe.id} {...c} />
          ))}
        </div>
      ) : (
        <p className="empty">{empty}</p>
      )}
    </>
  );
}
