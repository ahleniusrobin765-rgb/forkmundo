"use client";

/**
 * The visitor's own AI version of a recipe ("Change with AI").
 *
 * The recipe page renders the original on the server. Inside RecipeVersionProvider, the parts that
 * an AI change can touch (title, times, ingredients, steps, tips, nutrition) are small client
 * components that show either the original or the visitor's version. The version is kept in this
 * browser's local storage only, per recipe and language, and is dropped when the recipe itself changes.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AdaptPreset, AdaptedRecipe, RecipeVersion } from "@/lib/adapt";
import type { Locale } from "@/lib/i18n";
import { kitchenDict, type KitchenDict } from "@/lib/i18n-kitchen";
import { Sparkle } from "./KitchenIcons";
import { RecipeChanger } from "./RecipeChanger";
import { CookMode } from "./CookMode";
import { COOK_EVENT, RecipeInteractive } from "./RecipeInteractive";
import { cookDict } from "@/lib/i18n-cook";
import { renderStepTokens } from "@/lib/units";
import { AddToListButton, setLiveIngredients, type ShopRecipeSource } from "./ShopBits";

export type MyVersion = {
  /** The recipe's version key when this was written; a different key means the recipe has changed since. */
  v: string;
  recipe: AdaptedRecipe;
  /** Quick changes applied so far, for the badge. */
  presets: AdaptPreset[];
  at: number;
};

type Focus = "start" | "ingredients";

type VersionContext = {
  recipeId: string;
  locale: Locale;
  versionKey: string;
  t: KitchenDict;
  aiEnabled: boolean;
  /** True when visitors can show what they have cooked (components/cooked). */
  cookedOn: boolean;
  hiddenPresets: AdaptPreset[];
  original: RecipeVersion;
  mine: MyVersion | null;
  showMine: boolean;
  /** The version on screen. */
  current: RecipeVersion;
  /** Changes whenever the version on screen changes, so interactive parts can start over. */
  stamp: string;
  setShowMine: (show: boolean) => void;
  saveMine: (recipe: AdaptedRecipe, presets: AdaptPreset[]) => void;
  discardMine: () => void;
  openChanger: (focus?: Focus) => void;
};

const Ctx = createContext<VersionContext | null>(null);

export function useRecipeVersion(): VersionContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useRecipeVersion must be used inside RecipeVersionProvider");
  return ctx;
}

const storageKey = (id: string, locale: Locale) => `fm:mine:${id}:${locale}`;

function readStored(id: string, locale: Locale, versionKey: string): MyVersion | null {
  try {
    const raw = window.localStorage.getItem(storageKey(id, locale));
    if (!raw) return null;
    const v = JSON.parse(raw) as MyVersion;
    if (v?.v !== versionKey || !v.recipe?.ingredients?.length || !v.recipe?.steps?.length) {
      window.localStorage.removeItem(storageKey(id, locale));
      return null;
    }
    return v;
  } catch {
    return null;
  }
}

export function RecipeVersionProvider({
  recipeId,
  locale,
  versionKey,
  original,
  hiddenPresets,
  aiEnabled,
  cookedOn,
  children,
}: {
  recipeId: string;
  locale: Locale;
  versionKey: string;
  original: RecipeVersion;
  hiddenPresets: AdaptPreset[];
  aiEnabled: boolean;
  cookedOn: boolean;
  children: React.ReactNode;
}) {
  const t = kitchenDict(locale);
  const [mine, setMine] = useState<MyVersion | null>(null);
  const [showMine, setShowMineState] = useState(false);
  const [changer, setChanger] = useState<{ open: boolean; focus: Focus; n: number }>({ open: false, focus: "start", n: 0 });

  useEffect(() => {
    const stored = readStored(recipeId, locale, versionKey);
    if (stored) {
      setMine(stored);
      setShowMineState(true);
    }
  }, [recipeId, locale, versionKey]);

  const saveMine = useCallback(
    (recipe: AdaptedRecipe, presets: AdaptPreset[]) => {
      const next: MyVersion = { v: versionKey, recipe, presets, at: Date.now() };
      setMine(next);
      setShowMineState(true);
      try {
        window.localStorage.setItem(storageKey(recipeId, locale), JSON.stringify(next));
      } catch {
        /* storage full or blocked: the version still shows until the page is left */
      }
    },
    [recipeId, locale, versionKey],
  );

  const discardMine = useCallback(() => {
    setMine(null);
    setShowMineState(false);
    try {
      window.localStorage.removeItem(storageKey(recipeId, locale));
    } catch {
      /* ignore */
    }
  }, [recipeId, locale]);

  const value = useMemo<VersionContext>(() => {
    const showing = Boolean(mine && showMine);
    return {
      recipeId,
      locale,
      versionKey,
      t,
      aiEnabled,
      cookedOn,
      hiddenPresets,
      original,
      mine,
      showMine: showing,
      current: showing ? mine!.recipe : original,
      stamp: showing ? `mine-${mine!.at}` : "original",
      setShowMine: setShowMineState,
      saveMine,
      discardMine,
      openChanger: (focus = "start") => setChanger((c) => ({ open: true, focus, n: c.n + 1 })),
    };
  }, [recipeId, locale, versionKey, t, aiEnabled, cookedOn, hiddenPresets, original, mine, showMine, saveMine, discardMine]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {aiEnabled ? (
        <RecipeChanger
          open={changer.open}
          focus={changer.focus}
          openCount={changer.n}
          onClose={() => setChanger((c) => ({ ...c, open: false }))}
        />
      ) : null}
    </Ctx.Provider>
  );
}

// ------------------------------------------------------------------ pieces of the page

export function VersionTitle() {
  return <>{useRecipeVersion().current.title}</>;
}

/** "✦ Your version" above the title while the visitor's version is on screen. */
export function MinePill() {
  const { showMine, t } = useRecipeVersion();
  if (!showMine) return null;
  return (
    <p className="mine-pill">
      <Sparkle size={14} /> {t.mineBadge}
    </p>
  );
}

export function VersionFacts({ labels }: { labels: { prep: string; cook: string; total: string } }) {
  const { current, t } = useRecipeVersion();
  const total = current.prepMinutes + current.cookMinutes + current.restMinutes;
  return (
    <dl className="facts">
      <div>
        <dt>{labels.prep}</dt>
        <dd>{t.minutes(current.prepMinutes)}</dd>
      </div>
      <div>
        <dt>{labels.cook}</dt>
        <dd>{t.minutes(current.cookMinutes)}</dd>
      </div>
      <div>
        <dt>{labels.total}</dt>
        <dd>{t.minutes(total)}</dd>
      </div>
    </dl>
  );
}

/** The "Change with AI" button under the title. On phones it is the star in CookDock instead. */
export function ChangeWithAiButton() {
  const { aiEnabled, openChanger, t } = useRecipeVersion();
  if (!aiEnabled) return null;
  return (
    <button type="button" className="btn ai-btn no-print" onClick={() => openChanger("start")}>
      <Sparkle size={17} className="ai-btn-icon" />
      {t.changeButton}
    </button>
  );
}

/** Bar at the bottom of the screen on phones: "Change with AI" and "Start cooking", always within reach. */
export function CookDock() {
  const { aiEnabled, openChanger, t } = useRecipeVersion();
  return (
    <div className="cook-dock no-print">
      {aiEnabled ? (
        <button type="button" className="cook-dock-ai" aria-label={t.changeButton} title={t.changeButton} onClick={() => openChanger("start")}>
          <Sparkle size={22} />
        </button>
      ) : null}
      <StartCookingButton />
    </div>
  );
}

export function VersionIntro() {
  return <p className="lead">{useRecipeVersion().current.intro}</p>;
}

/** Banner above the recipe while the visitor has their own version. */
export function MineBanner() {
  const { mine, showMine, setShowMine, discardMine, openChanger, t, aiEnabled } = useRecipeVersion();
  if (!mine) return null;
  const r = mine.recipe;
  return (
    <section className={`mine-banner no-print${showMine ? "" : " is-muted"}`} aria-label={t.mineBadge}>
      <div className="mine-banner-head">
        <span className="mine-badge">
          <Sparkle size={15} /> {t.mineBadge}
        </span>
        <div className="toggle mine-toggle" role="group" aria-label={t.mineBadge}>
          <button type="button" aria-pressed={!showMine} onClick={() => setShowMine(false)}>
            {t.original}
          </button>
          <button type="button" aria-pressed={showMine} onClick={() => setShowMine(true)}>
            {t.mine}
          </button>
        </div>
      </div>
      {r.summary ? <p className="mine-summary">{r.summary}</p> : null}
      {r.changes.length ? (
        <details className="mine-changes">
          <summary>{t.whatChanged(r.changes.length)}</summary>
          <ul>
            {r.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <div className="mine-actions">
        {aiEnabled ? (
          <button
            type="button"
            className="btn ghost small"
            onClick={() => {
              setShowMine(true);
              openChanger("start");
            }}
          >
            <Sparkle size={14} /> {t.changeAgain}
          </button>
        ) : null}
        <button type="button" className="linklike" onClick={discardMine}>
          {t.discard}
        </button>
        <small>{t.mineNote}</small>
      </div>
    </section>
  );
}

/** Ingredients and steps (RecipeInteractive) for the version on screen. */
export function VersionedInteractive({
  labels,
  stepLabels,
  shop,
  children,
}: {
  labels: React.ComponentProps<typeof RecipeInteractive>["labels"];
  /** "Step 1", "Step 2", … for at least as many steps as any version can have. */
  stepLabels: string[];
  /** Recipe address and shopping-list address, for "Add to shopping list". */
  shop?: { href: string; listHref: string };
  /** Shown under the steps: tips and nutrition. */
  children?: React.ReactNode;
}) {
  const { current, locale, stamp, aiEnabled, openChanger, t, showMine, recipeId } = useRecipeVersion();
  const onState = useCallback((servings: number, ticked: number[]) => setLiveIngredients(recipeId, servings, ticked), [recipeId]);
  const source = useShopSource(shop?.href ?? "");
  return (
    <RecipeInteractive
      key={stamp}
      locale={locale}
      baseServings={current.servings}
      ingredients={current.ingredients}
      steps={current.steps.map((s) => s.text)}
      changedSteps={showMine ? current.steps.map((s) => s.changed) : undefined}
      changedLabel={t.changedTag}
      stepLabels={current.steps.map((_, i) => stepLabels[i] ?? String(i + 1))}
      labels={labels}
      onState={onState}
      cook={(p) => <CookMode {...p} />}
      after={children}
      panelFooter={
        <>
          {shop ? <AddToListButton source={source} listHref={shop.listHref} /> : null}
          {aiEnabled ? (
            <button type="button" className="swap-hint no-print" onClick={() => openChanger("ingredients")}>
              <Sparkle size={15} />
              <span>{t.swapHint}</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </>
      }
    />
  );
}

/** "Start cooking" in the row of buttons under the title: opens cook mode. */
export function StartCookingButton() {
  const { locale } = useRecipeVersion();
  return (
    <button
      type="button"
      className="btn cook-start no-print"
      onClick={() => {
        // Beside the panel on wide screens; on phones the sheet covers the page, which stays where it was.
        if (window.matchMedia("(min-width: 761px)").matches)
          document.getElementById("recipe")?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.dispatchEvent(new Event(COOK_EVENT));
      }}
    >
      <PanIcon /> {cookDict(locale).start}
    </button>
  );
}

function PanIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3 11h13a0 0 0 0 1 0 0v1a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-1Z" />
      <path d="M16 12h5M7 7.5c0-1 1-1.2 1-2.2M11 7.5c0-1 1-1.2 1-2.2" />
    </svg>
  );
}

/** The version on screen, as the shopping list needs it. */
function useShopSource(href: string): ShopRecipeSource {
  const { current, locale, recipeId, showMine } = useRecipeVersion();
  return useMemo(
    () => ({
      recipeId,
      locale,
      title: current.title,
      href,
      servings: current.servings,
      ingredients: current.ingredients.map((i) =>
        i.kind === "item" ? { kind: "item" as const, qty: i.qty, unit: i.unit, name: i.name } : { kind: "group" as const, name: i.name },
      ),
      mine: showMine,
    }),
    [current, locale, recipeId, showMine, href],
  );
}

export function VersionTips({ title }: { title: string }) {
  const { current, locale } = useRecipeVersion();
  if (!current.tips.length) return null;
  return (
    <section className="tips">
      <h2>{title}</h2>
      <ul>
        {current.tips.map((tip) => (
          <li key={tip}>{renderStepTokens(tip, locale, "metric")}</li>
        ))}
      </ul>
    </section>
  );
}

export function VersionNutrition({
  labels,
}: {
  labels: { title: string; perServing: string; kcal: string; protein: string; carbs: string; fat: string };
}) {
  const { current } = useRecipeVersion();
  const n = current.nutrition;
  return (
    <section className="nutrition">
      <h2>{labels.title}</h2>
      <small>{labels.perServing}</small>
      <dl>
        <div>
          <dt>{labels.kcal}</dt>
          <dd>{n.kcal}</dd>
        </div>
        <div>
          <dt>{labels.protein}</dt>
          <dd>{n.protein} g</dd>
        </div>
        <div>
          <dt>{labels.carbs}</dt>
          <dd>{n.carbs} g</dd>
        </div>
        <div>
          <dt>{labels.fat}</dt>
          <dd>{n.fat} g</dd>
        </div>
      </dl>
    </section>
  );
}
