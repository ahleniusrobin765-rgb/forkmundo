"use client";

/** "I cooked it". The form is loaded the first time it is opened, from here or from cook mode's last page. */
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { SHOW_EVENT, readMine } from "@/lib/cooked-mine";
import type { Locale } from "@/lib/i18n";

const CookedForm = dynamic(() => import("./CookedForm").then((m) => m.CookedForm), { ssr: false });

export function CookedButton({ recipeId, locale, title, label, change }: { recipeId: string; locale: Locale; title: string; label: string; change: string }) {
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [minutes, setMinutes] = useState<number | null>(null);

  useEffect(() => setSent(recipeId in readMine().sent), [recipeId]);

  const show = (measured: number | null) => {
    setMinutes(measured);
    setUsed(true);
    setOpen(true);
  };
  useEffect(() => {
    const onShow = (e: Event) => show((e as CustomEvent<{ minutes: number | null }>).detail?.minutes ?? null);
    window.addEventListener(SHOW_EVENT, onShow);
    return () => window.removeEventListener(SHOW_EVENT, onShow);
  }, []);

  return (
    <>
      <button type="button" className="btn ghost cooked-btn" onClick={() => show(null)}>
        {sent ? change : label}
      </button>
      {used ? (
        <CookedForm recipeId={recipeId} locale={locale} title={title} open={open} measured={minutes} onClose={() => setOpen(false)} onSent={setSent} />
      ) : null}
    </>
  );
}
