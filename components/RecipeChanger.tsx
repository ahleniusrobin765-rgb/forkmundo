"use client";

/** The "Make this recipe yours" dialog: quick changes, ingredients to swap or leave out, and a free-text wish. */
import { useEffect, useMemo, useRef, useState } from "react";
import { adaptPresets, ADAPT_LIMITS, type AdaptPreset, type AdaptResponse, type RecipeVersion } from "@/lib/adapt";
import { browserSupabase } from "@/lib/supabase";
import { formatAmount } from "@/lib/units";
import { CloseIcon, RemoveIcon, SimmeringPot, Sparkle, SwapIcon } from "./KitchenIcons";
import { useRecipeVersion } from "./RecipeVersion";

type Phase = { kind: "form"; error?: string; logIn?: boolean } | { kind: "working" } | { kind: "declined"; message: string };
type Pick = "swap" | "remove";

/** The version as the server expects it back (no "changed" flags, no summary). */
function asBase(v: RecipeVersion) {
  return {
    title: v.title,
    intro: v.intro,
    servings: v.servings,
    prepMinutes: v.prepMinutes,
    cookMinutes: v.cookMinutes,
    restMinutes: v.restMinutes,
    nutrition: v.nutrition,
    ingredients: v.ingredients.map((i) =>
      i.kind === "group" ? { kind: "group", name: i.name } : { kind: "item", qty: i.qty, unit: i.unit, name: i.name },
    ),
    steps: v.steps.map((s) => ({ text: s.text })),
    tips: v.tips,
  };
}


export function RecipeChanger({
  open,
  focus,
  openCount,
  onClose,
}: {
  open: boolean;
  focus: "start" | "ingredients";
  openCount: number;
  onClose: () => void;
}) {
  const { recipeId, locale, t, original, mine, showMine, hiddenPresets, saveMine } = useRecipeVersion();
  const dialog = useRef<HTMLDialogElement>(null);
  const pickList = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  const [presets, setPresets] = useState<Set<AdaptPreset>>(new Set());
  const [picks, setPicks] = useState<Map<number, Pick>>(new Map());
  const [note, setNote] = useState("");
  const [fromMine, setFromMine] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "form" });
  const [tick, setTick] = useState(0);

  const base: RecipeVersion = fromMine && mine ? mine.recipe : original;
  const choices = useMemo(() => adaptPresets.filter((p) => !hiddenPresets.includes(p)), [hiddenPresets]);
  const count = presets.size + picks.size + (note.trim() ? 1 : 0);

  // Open and close the native dialog; a new opening starts from the version on screen.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      setFromMine(Boolean(mine && showMine));
      setPhase({ kind: "form" });
      d.showModal();
      document.documentElement.classList.add("has-dialog");
      if (focus === "ingredients") {
        requestAnimationFrame(() => pickList.current?.scrollIntoView({ block: "start" }));
      }
    } else if (!open && d.open) {
      d.close();
    }
    // openCount: opening again after a close counts as a new opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, openCount]);

  // Picks refer to lines of one version; switching version clears them.
  useEffect(() => setPicks(new Map()), [fromMine]);

  // Rotate the "Reading the recipe…" messages while working.
  useEffect(() => {
    if (phase.kind !== "working") return;
    setTick(0);
    const id = window.setInterval(() => setTick((n) => n + 1), 2800);
    return () => window.clearInterval(id);
  }, [phase.kind]);

  const finishClose = () => {
    abort.current?.abort();
    document.documentElement.classList.remove("has-dialog");
    onClose();
  };

  const togglePreset = (p: AdaptPreset) =>
    setPresets((s) => {
      const n = new Set(s);
      if (n.has(p)) n.delete(p);
      else n.add(p);
      return n;
    });

  const togglePick = (i: number, kind: Pick) =>
    setPicks((m) => {
      const n = new Map(m);
      if (n.get(i) === kind) n.delete(i);
      else n.set(i, kind);
      return n;
    });

  const submit = async () => {
    if (!count) {
      setPhase({ kind: "form", error: t.nothing });
      return;
    }
    const names = (kind: Pick) =>
      [...picks].flatMap(([i, k]) => {
        const line = base.ingredients[i];
        return k === kind && line?.kind === "item" ? [line.name] : [];
      });
    const controller = new AbortController();
    abort.current = controller;
    setPhase({ kind: "working" });
    try {
      // Logged-in cooks get more changes a day, so send their login along when there is one.
      const session = await browserSupabase()
        ?.auth.getSession()
        .then(({ data }) => data.session)
        .catch(() => null);
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session) headers.Authorization = `Bearer ${session.access_token}`;
      const res = await fetch("/api/recipe-ai", {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          recipeId,
          locale,
          presets: [...presets],
          swap: names("swap"),
          remove: names("remove"),
          note: note.trim(),
          base: fromMine && mine ? asBase(mine.recipe) : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as AdaptResponse | { ok?: undefined; error?: string };
      if (!res.ok || data.ok === undefined) {
        const code = ("error" in data ? data.error : undefined) as keyof typeof t.errors | undefined;
        setPhase({ kind: "form", error: (code && t.errors[code]) || t.errors.failed, logIn: code === "limitGuest" });
        return;
      }
      if (data.ok === false) {
        setPhase({ kind: "declined", message: data.message || t.errors.failed });
        return;
      }
      const applied = [...new Set([...(fromMine && mine ? mine.presets : []), ...presets])];
      saveMine(data.recipe, applied);
      setPresets(new Set());
      setPicks(new Map());
      setNote("");
      setPhase({ kind: "form" });
      finishClose();
      requestAnimationFrame(() => document.getElementById("mine")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      if ((err as Error)?.name === "AbortError") {
        setPhase({ kind: "form" });
        return;
      }
      setPhase({ kind: "form", error: t.errors.network });
    } finally {
      if (abort.current === controller) abort.current = null;
    }
  };

  const working = phase.kind === "working";
  const message = t.working[Math.min(tick, t.working.length - 1)];

  return (
    <dialog
      ref={dialog}
      className="changer"
      aria-labelledby="changer-title"
      onClose={finishClose}
      onCancel={(e) => {
        if (working) {
          e.preventDefault();
          abort.current?.abort();
        }
      }}
      onClick={(e) => {
        if (e.target === dialog.current && !working) dialog.current?.close();
      }}
    >
      <div className="changer-inner">
        <header className="changer-head">
          <span className="changer-mark" aria-hidden="true">
            <Sparkle size={22} />
          </span>
          <div>
            <h2 id="changer-title">{t.dialogTitle}</h2>
            <p>{t.dialogIntro}</p>
          </div>
          <button type="button" className="icon-btn" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
        </header>

        {working ? (
          <div className="changer-working" role="status" aria-live="polite">
            <SimmeringPot />
            <p className="changer-working-msg" key={message}>
              {message}
            </p>
            <div className="changer-progress" aria-hidden="true">
              <span />
            </div>
            <small>{t.workingNote}</small>
            <button type="button" className="btn ghost small" onClick={() => abort.current?.abort()}>
              {t.cancel}
            </button>
          </div>
        ) : phase.kind === "declined" ? (
          <div className="changer-declined" role="alert">
            <h3>{t.declinedTitle}</h3>
            <p>{phase.message}</p>
            <button type="button" className="btn" onClick={() => setPhase({ kind: "form" })}>
              {t.tryAgain}
            </button>
          </div>
        ) : (
          <form
            className="changer-form"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            {mine ? (
              <p className="changer-from">
                <Sparkle size={14} />
                <span>{fromMine ? t.changingMine : `${t.original}: ${original.title}`}</span>
                <button type="button" className="linklike" onClick={() => setFromMine((f) => !f)}>
                  {fromMine ? t.startOver : t.useMine}
                </button>
              </p>
            ) : null}

            <fieldset>
              <legend>{t.quick}</legend>
              <div className="changer-chips">
                {choices.map((p) => (
                  <button key={p} type="button" className="chip" aria-pressed={presets.has(p)} onClick={() => togglePreset(p)}>
                    {t.presets[p]}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>{t.pickTitle}</legend>
              <div className="changer-picks" ref={pickList}>
                {base.ingredients.map((ing, i) =>
                  ing.kind === "group" ? (
                    <p key={i} className="pick-group">
                      {ing.name}
                    </p>
                  ) : (
                    <div key={i} className={`pick${picks.get(i) ? ` is-${picks.get(i)}` : ""}`}>
                      <span className="pick-name">
                        {ing.qty !== null ? <b>{formatAmount(ing.qty, ing.unit, 1, locale, "metric").amount}</b> : null}{" "}
                        {ing.name}
                      </span>
                      <span className="pick-tools">
                        <button
                          type="button"
                          aria-pressed={picks.get(i) === "swap"}
                          aria-label={`${t.swap}: ${ing.name}`}
                          onClick={() => togglePick(i, "swap")}
                        >
                          <SwapIcon size={15} />
                          <span>{t.swap}</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={picks.get(i) === "remove"}
                          aria-label={`${t.remove}: ${ing.name}`}
                          onClick={() => togglePick(i, "remove")}
                        >
                          <RemoveIcon size={15} />
                          <span>{t.remove}</span>
                        </button>
                      </span>
                    </div>
                  ),
                )}
              </div>
            </fieldset>

            <label className="changer-note">
              <span>{t.noteLabel}</span>
              <textarea
                value={note}
                maxLength={ADAPT_LIMITS.note}
                rows={2}
                placeholder={t.notePlaceholder}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>

            {phase.kind === "form" && phase.error ? (
              <p className="changer-error" role="alert">
                {phase.error}
                {phase.logIn ? (
                  <>
                    {" "}
                    <a href={`/${locale}/studio`} rel="nofollow">
                      {t.logIn}
                    </a>
                  </>
                ) : null}
              </p>
            ) : null}

            <footer className="changer-foot">
              <small>{t.disclaimer}</small>
              <button type="submit" className="btn ai-submit" aria-disabled={!count}>
                <Sparkle size={17} />
                {t.submit}
                {count ? <span className="ai-count">{count}</span> : null}
              </button>
            </footer>
          </form>
        )}
      </div>
    </dialog>
  );
}
