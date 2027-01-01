"use client";

import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { cookDict } from "@/lib/i18n-cook";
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

/** Window event that opens cook mode, e.g. from "Start cooking" under the title. */
export const COOK_EVENT = "fm:cook";

export type CookProps = {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  servings: number;
  lines: ({ kind: "group"; name: string } | { kind: "item"; amount: string; rest: string })[];
  steps: string[];
};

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
  cook,
  after,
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
  /** Cook mode, opened by the button above the steps (and by the "fm:cook" window event). */
  cook?: (p: CookProps) => React.ReactNode;
  /** Shown under the steps. */
  after?: React.ReactNode;
}) {
  const [servings, setServings] = useState(baseServings);
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [done, setDone] = useState<Set<number>>(new Set());
  const [cookOpen, setCookOpen] = useState(false);

  useEffect(() => {
    if (!cook) return;
    const openCook = () => setCookOpen(true);
    window.addEventListener(COOK_EVENT, openCook);
    return () => window.removeEventListener(COOK_EVENT, openCook);
  }, [cook]);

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

  const toggle = (set: Set<number>, i: number) => {
    const n = new Set(set);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    return n;
  };

  return (
    <div id="recipe" className="recipe-body">
      <aside className="panel" aria-labelledby="ing-title">
        <div className="panel-head">
          <h2 id="ing-title">{labels.ingredients}</h2>
          <div className="stepper" role="group" aria-label={labels.servings}>
            <button type="button" onClick={() => setServings((s) => Math.max(1, s - 1))} disabled={servings <= 1} aria-label="−1">
              −
            </button>
            <output aria-live="polite">
              {cookDict(locale).servings(servings)}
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
          {cook ? (
            <button type="button" className="btn small no-print cook-start" aria-pressed={cookOpen} onClick={() => setCookOpen(true)}>
              {labels.cookMode} →
            </button>
          ) : null}
        </div>
        <ol className="steps">
          {renderedSteps.map((s, i) => (
            <li
              key={i}
              id={`step-${i + 1}`}
              className={[done.has(i) ? "done" : "", changedSteps?.[i] ? "is-changed" : ""].join(" ").trim() || undefined}
            >
              <button type="button" aria-label={stepLabels[i]} aria-pressed={done.has(i)} onClick={() => setDone((d) => toggle(d, i))}>
                {done.has(i) ? "✓" : i + 1}
              </button>
              {/* The number is the button; a tap on the text does the same. */}
              <p onClick={() => setDone((d) => toggle(d, i))}>
                {changedSteps?.[i] && changedLabel ? <span className="changed-tag">{changedLabel}</span> : null}
                {s}
              </p>
            </li>
          ))}
        </ol>
        {after}
      </section>
      {cook
        ? cook({
            open: cookOpen,
            onClose: () => setCookOpen(false),
            onOpen: () => setCookOpen(true),
            servings,
            lines: lines.map((l) => (l.kind === "group" ? { kind: "group" as const, name: l.name } : { kind: "item" as const, amount: l.amount, rest: l.rest })),
            steps: renderedSteps,
          })
        : null}
    </div>
  );
}
