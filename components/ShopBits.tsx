"use client";

/**
 * Small shopping-list pieces used outside the list page: the "Add to shopping list" button on recipes,
 * the basket in the header, and the toast that confirms (with Undo) what just happened.
 */
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n";
import { shopDict } from "@/lib/i18n-shop";
import { addRecipe, leftToBuy, readShop, removeRecipe, serverShop, subscribeShop, writeShop, type ShopState } from "@/lib/shop";

export function useShop(): ShopState {
  return useSyncExternalStore(subscribeShop, readShop, serverShop);
}

/* ---------- Toast ---------- */

export type ToastData = { text: string; href?: string; linkLabel?: string; undo?: () => void; undoLabel?: string };
const TOAST_EVENT = "fm:toast";

export function showToast(t: ToastData) {
  window.dispatchEvent(new CustomEvent<ToastData>(TOAST_EVENT, { detail: t }));
}

export function Toaster() {
  const [toast, setToast] = useState<(ToastData & { n: number }) | null>(null);
  useEffect(() => {
    let n = 0;
    const on = (e: Event) => setToast({ ...(e as CustomEvent<ToastData>).detail, n: ++n });
    window.addEventListener(TOAST_EVENT, on);
    return () => window.removeEventListener(TOAST_EVENT, on);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  return (
    <div className="toast-zone no-print" role="status" aria-live="polite">
      {toast ? (
        <div className="toast" key={toast.n}>
          <span>{toast.text}</span>
          {toast.undo ? (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
            >
              {toast.undoLabel}
            </button>
          ) : null}
          {toast.href ? <Link href={toast.href}>{toast.linkLabel} →</Link> : null}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- Header basket ---------- */

export function BasketIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9h18l-1.6 9.2a2 2 0 0 1-2 1.8H6.6a2 2 0 0 1-2-1.8L3 9Z" />
      <path d="m8 9 3-5M16 9l-3-5" />
      <path d="M9 13v3M12 13v3M15 13v3" />
    </svg>
  );
}

export function ShopNavLink({ locale, href, current }: { locale: Locale; href: string; current: boolean }) {
  const t = shopDict(locale);
  const shop = useShop();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const n = ready ? leftToBuy(shop) : 0;
  return (
    <Link href={href} className="basket-link" aria-current={current ? "page" : undefined} aria-label={n ? `${t.title} (${n})` : t.title} title={t.title}>
      <BasketIcon />
      {n ? <span className="badge">{n > 99 ? "99+" : n}</span> : null}
    </Link>
  );
}

/* ---------- On the recipe page ---------- */

/** What the ingredient list on screen shows right now (servings and ticked lines), per recipe. */
const live = new Map<string, { servings: number; ticked: number[] }>();
export function setLiveIngredients(recipeId: string, servings: number, ticked: number[]) {
  live.set(recipeId, { servings, ticked });
}

export type ShopRecipeSource = {
  recipeId: string;
  locale: Locale;
  title: string;
  href: string;
  servings: number;
  ingredients: { kind: "item" | "group"; qty?: number | null; unit?: import("@/lib/recipes").Unit | null; name: string }[];
  mine: boolean;
};

export function AddToListButton({ source, listHref, variant = "row" }: { source: ShopRecipeSource; listHref: string; variant?: "row" | "panel" }) {
  const t = shopDict(source.locale);
  const shop = useShop();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const inList = ready && shop.recipes.some((r) => r.id === source.recipeId);

  const add = () => {
    const now = live.get(source.recipeId);
    const ticked = new Set(now?.ticked ?? []);
    const ingredients = source.ingredients
      .map((ing, i) => ({ ing, i }))
      .filter(({ ing, i }) => ing.kind === "item" && !ticked.has(i))
      .map(({ ing }) => ({ qty: ing.qty ?? null, unit: ing.unit ?? null, name: ing.name }));
    addRecipe({
      id: source.recipeId,
      locale: source.locale,
      title: source.title,
      href: source.href,
      baseServings: source.servings,
      servings: now?.servings ?? source.servings,
      ingredients,
      mine: source.mine,
    });
    showToast({ text: t.addedToast(source.title), href: listHref, linkLabel: t.openList });
  };

  const remove = () => {
    const before = readShop();
    removeRecipe(source.recipeId);
    showToast({ text: t.removedToast(source.title), undo: () => writeShop(before), undoLabel: t.undo });
  };

  if (variant === "panel") {
    return (
      <div className="shop-panel no-print">
        <button type="button" className={`btn small${inList ? " ghost" : ""}`} aria-pressed={inList} onClick={inList ? remove : add}>
          <BasketIcon size={17} />
          {inList ? t.inList : t.add}
        </button>
        {inList ? (
          <Link href={listHref} className="shop-panel-link">
            {t.openList} →
          </Link>
        ) : (
          <small>{t.panelHint}</small>
        )}
      </div>
    );
  }
  return (
    <button type="button" className="btn ghost no-print" aria-pressed={inList} onClick={inList ? remove : add}>
      <BasketIcon size={18} />
      {inList ? t.inList : t.add}
    </button>
  );
}
