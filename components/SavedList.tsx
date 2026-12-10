"use client";

import { useEffect, useState } from "react";
import type { RecipeSummary } from "@/lib/recipes";
import { RecipeCard } from "./RecipeCard";
import { readSaved } from "./RecipeActions";

export type CardData = { recipe: RecipeSummary; href: string; categoryLabel: string; timeLabel: string };

export function SavedList({ cards, empty }: { cards: CardData[]; empty: string }) {
  const [ids, setIds] = useState<string[] | null>(null);
  useEffect(() => setIds(readSaved()), []);
  if (ids === null) return null;
  const list = ids.map((id) => cards.find((c) => c.recipe.id === id)).filter((c): c is CardData => Boolean(c));
  if (!list.length) return <p className="empty">{empty}</p>;
  return (
    <div className="grid">
      {list.map((c) => (
        <RecipeCard key={c.recipe.id} {...c} />
      ))}
    </div>
  );
}
