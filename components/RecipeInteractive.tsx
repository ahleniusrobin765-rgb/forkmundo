"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { LocalizedIngredient } from "@/lib/recipes";
import { formatAmount, renderStepTokens, type UnitSystem } from "@/lib/units";

type Labels = {
  servings: string;
  ingredients: string;
  steps: string;
  metric: string;
  us: string;
  cookMode: string;
  cookModeOn: string;
};

const UNIT_KEY = "fm:units";

function joinName(amount: string, joiner: string, name: string, locale: Locale) {
  if (!amount) return { amount: "", rest: name };
  if (!joiner) return { amount, rest: name };
  if (locale === "fr" && /^[aeiouyhâêéèîôûœ]/i.test(name)) return { amount, rest: `d’${name}` };
  return { amount, rest: `${joiner} ${name}` };
}

export function RecipeInteractive({
  locale,
  baseServings,
  ingredients,
  steps,
  stepLabels,
  labels,
  changedSteps,
  changedLabel,
  panelFooter,
  onState,
}: {
  locale: Locale;
  baseServings: number;
  /** `changed` marks lines rewritten by the AI in the visitor's own version. */
  ingredients: (LocalizedIngredient & { changed?: boolean })[];
  steps: string[];
  stepLabels: string[];
  labels: Labels;
  /** Steps rewritten by the AI in the visitor's own version, by index. */
  changedSteps?: boolean[];
  /** Short word shown on changed steps ("changed"). */
  changedLabel?: string;
  /** Shown under the ingredient list. */
  panelFooter?: React.ReactNode;
  /** Told the servings on screen and which ingredient lines are ticked (by index), e.g. for the shopping list. */
  onState?: (servings: number, ticked: number[]) => void;
}) {
  const [servings, setServings] = useState(baseServings);
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [done, setDone] = useState<Set<number>>(new Set());
  const [cooking, setCooking] = useState(false);
  const [current, setCurrent] = useState(0);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (locale !== "en") return;
    const saved = window.localStorage.getItem(UNIT_KEY);
    if (saved === "us" || saved === "metric") setSystem(saved);
  }, [locale]);

  const chooseSystem = (s: UnitSystem) => {
    setSystem(s);
    window.localStorage.setItem(UNIT_KEY, s);
  };

  const scale = servings / baseServings;

  useEffect(() => {
    onState?.(servings, [...checked]);
  }, [onState, servings, checked]);

  const lines = useMemo(
    () =>
      ingredients.map((ing) => {
        if (ing.kind === "group") return { kind: "group" as const, name: ing.name, changed: Boolean(ing.changed) };
        const f = formatAmount(ing.qty, ing.unit, scale, locale, system);
        return { kind: "item" as const, changed: Boolean(ing.changed), ...joinName(f.amount, f.joiner, ing.name, locale) };
      }),
    [ingredients, scale, locale, system],
  );

  const renderedSteps = useMemo(() => steps.map((s) => renderStepTokens(s, locale, system)), [steps, locale, system]);

  const releaseLock = useCallback(async () => {
    try {
      await wakeLock.current?.release();
    } catch {
      /* ignore */
    }
    wakeLock.current = null;
  }, []);

  const toggleCooking = async () => {
    if (cooking) {
      setCooking(false);
      await releaseLock();
      return;
    }
    setCooking(true);
    setCurrent(0);
    stepRefs.current[0]?.scrollIntoView({ behavior: "smooth", block: "center" });
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
      if (nav.wakeLock) wakeLock.current = await nav.wakeLock.request("screen");
    } catch {
      /* wake lock not available: cook mode still works */
    }
  };

  useEffect(() => () => void releaseLock(), [releaseLock]);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(steps.length - 1, i));
    setCurrent(next);
    stepRefs.current[next]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const toggle = (set: Set<number>, i: number) => {
    const n = new Set(set);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    return n;
  };

  return (
    <div id="recipe" className={`recipe-body${cooking ? " cooking" : ""}`}>
      <aside className="panel" aria-labelledby="ing-title">
        <div className="panel-head">
          <h2 id="ing-title">{labels.ingredients}</h2>
          <div className="stepper" role="group" aria-label={labels.servings}>
            <button type="button" onClick={() => setServings((s) => Math.max(1, s - 1))} disabled={servings <= 1} aria-label="−1">
              −
            </button>
            <output aria-live="polite">
              {servings} {labels.servings.toLowerCase()}
            </output>
            <button type="button" onClick={() => setServings((s) => Math.min(24, s + 1))} aria-label="+1">
              +
            </button>
          </div>
        </div>
        {locale === "en" ? (
          <div className="toggle" role="group" aria-label="Units">
            <button type="button" aria-pressed={system === "metric"} onClick={() => chooseSystem("metric")}>
              {labels.metric}
            </button>
            <button type="button" aria-pressed={system === "us"} onClick={() => chooseSystem("us")}>
              {labels.us}
            </button>
          </div>
        ) : null}
        <ul className="ing-list">
          {lines.map((line, i) =>
            line.kind === "group" ? (
              <li key={i} className="ing-group">
                {line.name}
              </li>
            ) : (
              <li key={i} className={line.changed ? "is-changed" : undefined}>
                <label>
                  <input type="checkbox" checked={checked.has(i)} onChange={() => setChecked((c) => toggle(c, i))} />
                  <span>
                    {line.amount ? <span className="amt">{line.amount}</span> : null}
                    {line.amount ? " " : ""}
                    {line.rest}
                  </span>
                </label>
              </li>
            ),
          )}
        </ul>
        {panelFooter}
      </aside>
      <section aria-labelledby="steps-title">
        <div className="steps-head">
          <h2 id="steps-title">{labels.steps}</h2>
          <button type="button" className="btn ghost small no-print" aria-pressed={cooking} onClick={toggleCooking}>
            {cooking ? labels.cookModeOn : labels.cookMode}
          </button>
        </div>
        <ol className="steps">
          {renderedSteps.map((s, i) => (
            <li
              key={i}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              className={
                [done.has(i) ? "done" : "", cooking && i === current ? "current" : "", changedSteps?.[i] ? "is-changed" : ""]
                  .join(" ")
                  .trim() || undefined
              }
            >
              <button
                type="button"
                aria-label={stepLabels[i]}
                onClick={() => (cooking ? go(i) : setDone((d) => toggle(d, i)))}
              >
                <p>
                  {changedSteps?.[i] && changedLabel ? <span className="changed-tag">{changedLabel}</span> : null}
                  {s}
                </p>
              </button>
            </li>
          ))}
        </ol>
        {cooking ? (
          <div className="cook-nav">
            <button type="button" className="btn ghost" onClick={() => go(current - 1)} disabled={current === 0}>
              ← {stepLabels[Math.max(0, current - 1)]}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => (current === steps.length - 1 ? toggleCooking() : go(current + 1))}
            >
              {current === steps.length - 1 ? "✓" : `${stepLabels[current + 1]} →`}
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
