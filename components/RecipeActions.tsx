"use client";

import { useEffect, useState } from "react";

export const SAVED_KEY = "fm:saved";

export function readSaved(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function RecipeActions({
  id,
  labels,
}: {
  id: string;
  labels: { jump: string; save: string; saved: string; print: string };
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSaved().includes(id));
  }, [id]);

  const toggle = () => {
    const list = readSaved();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    setSaved(next.includes(id));
  };

  return (
    <div className="actions">
      <a href="#recipe" className="btn">
        ↓ {labels.jump}
      </a>
      <button type="button" className="btn ghost" aria-pressed={saved} onClick={toggle}>
        {saved ? "♥" : "♡"} {saved ? labels.saved : labels.save}
      </button>
      <button type="button" className="btn ghost" onClick={() => window.print()}>
        {labels.print}
      </button>
    </div>
  );
}
