"use client";

/**
 * "What to drink with it": four drinks that suit the dish, at least two of them without alcohol.
 * Hand-written pairings (house recipes) are rendered on the server. For other recipes the pairings
 * are written by the AI once per recipe and language and saved; later visitors get the saved ones in the
 * page itself. When none is saved yet the section asks first: /api/drinks is only called once the visitor
 * presses "Suggest drinks to go with it".
 */
import { useEffect, useRef, useState } from "react";
import { readPairing, type DrinkPairing } from "@/lib/drinks";
import type { Locale } from "@/lib/i18n";
import { kitchenDict } from "@/lib/i18n-kitchen";
import { DrinkGlass, Sparkle, drinkColors } from "./KitchenIcons";

const FILTER_KEY = "fm:drinks";

type State =
  | { kind: "ready"; pairing: DrinkPairing; ai: boolean }
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "off" };

export function DrinkPairings({
  recipeId,
  locale,
  versionKey,
  stored,
  storedByAi = false,
  aiEnabled,
}: {
  recipeId: string;
  locale: Locale;
  versionKey: string;
  stored: DrinkPairing | null;
  /** True when `stored` was written by the AI for an earlier visitor (shows the AI note). */
  storedByAi?: boolean;
  aiEnabled: boolean;
}) {
  const t = kitchenDict(locale).drinks;
  const [state, setState] = useState<State>(
    stored ? { kind: "ready", pairing: stored, ai: storedByAi } : aiEnabled ? { kind: "idle" } : { kind: "off" },
  );
  const [zeroOnly, setZeroOnly] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setZeroOnly(window.localStorage.getItem(FILTER_KEY) === "zero");
  }, []);

  const load = async () => {
    // The pressed button goes away, so keep keyboard and screen reader users in the section.
    heading.current?.focus({ preventScroll: true });
    setState({ kind: "loading" });
    try {
      const qs = new URLSearchParams({ id: recipeId, locale, v: versionKey });
      const res = await fetch(`/api/drinks?${qs}`);
      if (res.status === 503) {
        setState({ kind: "off" });
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { pairing?: unknown; ai?: boolean };
      const pairing = res.ok ? readPairing(data.pairing) : null;
      setState(pairing ? { kind: "ready", pairing, ai: data.ai !== false } : { kind: "error" });
    } catch {
      setState({ kind: "error" });
    }
  };

  if (state.kind === "off") return null;

  const choose = (zero: boolean) => {
    setZeroOnly(zero);
    window.localStorage.setItem(FILTER_KEY, zero ? "zero" : "all");
  };

  const pairing = state.kind === "ready" ? state.pairing : null;
  const hasBoth = Boolean(pairing && pairing.drinks.some((d) => d.alcoholFree) && pairing.drinks.some((d) => !d.alcoholFree));
  const drinks = pairing ? pairing.drinks.filter((d) => !(hasBoth && zeroOnly) || d.alcoholFree) : [];

  return (
    <section className="pairings" aria-labelledby="pairings-title" aria-busy={state.kind === "loading"}>
      <div className="pairings-head">
        <div>
          <h2 id="pairings-title" ref={heading} tabIndex={-1}>{t.title}</h2>
          {pairing?.intro ? <p className="pairings-intro">{pairing.intro}</p> : null}
          {state.kind === "idle" ? <p className="pairings-intro">{t.askHint}</p> : null}
          {state.kind === "loading" ? (
            <p className="pairings-intro is-loading" role="status">
              {t.loading}
            </p>
          ) : null}
        </div>
        {hasBoth ? (
          <div className="toggle no-print" role="group" aria-label={t.show}>
            <button type="button" aria-pressed={!zeroOnly} onClick={() => choose(false)}>
              {t.all}
            </button>
            <button type="button" aria-pressed={zeroOnly} onClick={() => choose(true)}>
              {t.alcoholFree}
            </button>
          </div>
        ) : null}
      </div>

      {state.kind === "idle" ? (
        <button type="button" className="btn ai-btn" onClick={() => void load()}>
          <Sparkle size={17} className="ai-btn-icon" />
          {t.ask}
        </button>
      ) : pairing ? (
        <ul className="drink-grid">
          {drinks.map((d) => (
            <li
              key={`${d.kind}-${d.name}`}
              className="drink"
              style={{ "--drink-tint": drinkColors[d.kind].tint } as React.CSSProperties}
            >
              <span className="drink-glass">
                <DrinkGlass kind={d.kind} />
              </span>
              <span className="drink-kind">
                {t.kinds[d.kind]}
                {d.alcoholFree ? <span className="drink-zero">{t.zeroBadge}</span> : null}
              </span>
              <h3>{d.name}</h3>
              {d.style ? <p className="drink-style">{d.style}</p> : null}
              <p className="drink-why">{d.why}</p>
            </li>
          ))}
        </ul>
      ) : state.kind === "error" ? (
        <p className="pairings-error">
          {t.error}{" "}
          <button type="button" className="linklike" onClick={() => void load()}>
            {t.retry}
          </button>
        </p>
      ) : (
        <ul className="drink-grid" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="drink is-skeleton">
              <span className="drink-glass" />
              <span className="sk sk-short" />
              <span className="sk sk-title" />
              <span className="sk" />
              <span className="sk sk-mid" />
            </li>
          ))}
        </ul>
      )}

      {state.kind === "ready" && state.ai ? (
        <p className="pairings-note">
          <Sparkle size={13} /> {t.aiNote}
        </p>
      ) : null}
    </section>
  );
}
