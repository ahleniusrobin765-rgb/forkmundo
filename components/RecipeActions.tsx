"use client";

import { useEffect, useState } from "react";
import { reportActivity } from "@/lib/activity-kinds";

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
  children,
}: {
  id: string;
  labels: { jump: string; save: string; saved: string; print: string };
  /** Extra buttons at the end of the row. */
  children?: React.ReactNode;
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
    if (next.includes(id)) reportActivity(id, "save");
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
      {children}
    </div>
  );
}
