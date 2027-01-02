"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pic } from "@/components/Pic";
import type { PathChapter, PathData, PathDish } from "@/lib/path";
import { cook, isWorthAsking, nothing, readProgress, weeksInARow, writeProgress, type Progress } from "@/lib/path/progress";

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, k) => String(values[k] ?? all));

type Stage = { at: "ask"; picked: number | null } | { at: "how" } | { at: "result"; bad: number | null; finished: boolean };
type Open = { dish: PathDish; chapter: PathChapter; stage: Stage };

/** The path itself: plates along a road, and a small lesson behind each of them. */
export function Road({ data, minutes }: { data: PathData; minutes: Record<number, string> }) {
  const { chapters, ui } = data;
  const all = chapters.flatMap((c) => c.dishes);
  const [progress, setProgress] = useState<Progress>(nothing);
  const [now, setNow] = useState(0);
  const [open, setOpen] = useState<Open | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const load = () => {
      const p = readProgress();
      setProgress(p);
      setNow(Date.now());
      setAsking(isWorthAsking(p, Date.now()));
    };
    load();
    // Coming back from the recipe may bring the page back as it was left.
    const shown = () => document.visibilityState === "visible" && load();
    window.addEventListener("pageshow", load);
    document.addEventListener("visibilitychange", shown);
    return () => {
      window.removeEventListener("pageshow", load);
      document.removeEventListener("visibilitychange", shown);
    };
  }, []);

  const change = (p: Progress) => {
    setProgress(p);
    writeProgress(p);
  };

  const isDone = (c: PathChapter, p = progress) => c.dishes.every((d) => p.cooked[d.key]) || c.dishes.some((d) => d.exam && p.cooked[d.key]);
  /** The first dish left in the first chapter that is not finished. */
  const nextIn = (p: Progress) => chapters.find((c) => !isDone(c, p))?.dishes.find((d) => !p.cooked[d.key]) ?? null;
  const next = nextIn(progress);
  const count = all.filter((d) => progress.cooked[d.key]).length;
  const weeks = weeksInARow(progress.times, now);

  const show = (key: string, stage: Stage) => {
    const chapter = chapters.find((c) => c.dishes.some((d) => d.key === key));
    const dish = chapter?.dishes.find((d) => d.key === key);
    if (!chapter || !dish) return;
    setOpen({ dish, chapter, stage });
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  const go = (stage: Stage) => setOpen((o) => o && { ...o, stage });
  const close = () => dialog.current?.close();

  const stageName = open?.stage.at;
  useEffect(() => {
    if (!open) return;
    dialog.current?.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
    // Only when another view is shown, not when an answer is picked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageName, open?.dish.key]);

  const finish = (level: 1 | 2, bad: number | null) => {
    if (!open) return;
    const after = cook(progress, open.dish.key, level, Date.now());
    const finished = !isDone(open.chapter) && isDone(open.chapter, after);
    change(after);
    setAsking(null);
    setNow(Date.now());
    go({ at: "result", bad, finished });
    // How many get past the first chapter decides whether there will be more of them.
    track("path_cooked", { dish: open.dish.key, chapter: open.chapter.id, result: level === 2 ? "right" : "not_right" });
  };

  const asked = asking && !progress.cooked[asking] ? all.find((d) => d.key === asking) : null;

  return (
    <div className="path">
      <div className="path-status">
        <p>
          <PlateIcon /> {count || !next ? fill(ui.progress, { n: count, total: all.length }) : ui.start}
        </p>
        {weeks > 1 ? (
          <p>
            <FlameIcon /> {fill(ui.weeks, { n: weeks })}
          </p>
        ) : null}
        {count ? (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(ui.resetSure)) change(nothing);
            }}
          >
            {ui.reset}
          </button>
        ) : null}
      </div>

      {asked ? (
        <div className="path-asked">
          <strong>{fill(ui.ask, { dish: asked.name })}</strong>
          <button type="button" className="btn small" onClick={() => show(asked.key, { at: "how" })}>
            {ui.yes}
          </button>
          <button
            type="button"
            className="btn ghost small"
            onClick={() => {
              setAsking(null);
              change({ ...progress, opened: null });
            }}
          >
            {ui.notYet}
          </button>
        </div>
      ) : null}

      <div className="path-chapters">
        {chapters.map((c, i) => (
          <section key={c.id} className={`path-chapter${isDone(c) ? " is-done" : ""}`} aria-labelledby={`chapter-${c.id}`}>
            <header>
              <small>{fill(ui.chapter, { n: i + 1 })}</small>
              <h2 id={`chapter-${c.id}`}>{c.name}</h2>
              <p>{c.goal}</p>
            </header>
            <ol className="path-walk">
              {c.dishes.map((d) => {
                const level = progress.cooked[d.key]?.level;
                return (
                  <li key={d.key}>
                    <button
                      type="button"
                      className={`path-stop${d.exam ? " is-exam" : ""}${level === 2 ? " is-gold" : level ? " is-cooked" : d === next ? " is-next" : ""}`}
                      onClick={() => show(d.key, { at: "ask", picked: null })}
                    >
                      <span className="path-plate">
                        {d.image ? <Pic src={d.image} alt="" sizes="96px" /> : null}
                        {level ? <CheckIcon /> : null}
                      </span>
                      <span className="path-name">{d.name}</span>
                      {level ? <span className="visually-hidden">, {level === 2 ? ui.perfect : ui.cooked}</span> : null}
                      {d === next ? <em>{ui.next}</em> : d.exam ? <em>{ui.exam}</em> : null}
                    </button>
                  </li>
                );
              })}
            </ol>
            <Link href={c.guide.href} className="path-guide" prefetch={false}>
              {c.guide.title} →
            </Link>
          </section>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="path-lesson"
        aria-labelledby="lesson-title"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {open ? (
          <div className="path-lesson-in">
            <div className="path-lesson-pic">{open.dish.image ? <Pic src={open.dish.image} alt="" sizes="(max-width: 620px) 100vw, 480px" /> : null}</div>
            <button type="button" className="path-close" aria-label={ui.close} onClick={close}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                <path d="M5 5l14 14M19 5 5 19" />
              </svg>
            </button>
            <div className="path-lesson-body">{body(open)}</div>
          </div>
        ) : null}
      </dialog>
    </div>
  );

  function body({ dish, chapter, stage }: Open) {
    const title = (text: string) => (
      <h3 id="lesson-title" ref={heading} tabIndex={-1}>
        {text}
      </h3>
    );

    if (stage.at === "how") {
      return (
        <>
          <p className="path-meta">{dish.name}</p>
          {title(ui.how)}
          <div className="path-options">
            <button type="button" onClick={() => finish(2, null)}>
              {ui.nailed}
            </button>
            {chapter.bad.map(([what], i) => (
              <button key={what} type="button" onClick={() => finish(1, i)}>
                {what}
              </button>
            ))}
          </div>
        </>
      );
    }

    if (stage.at === "result") {
      const after = nextIn(progress);
      return (
        <>
          {title(!after && stage.finished ? ui.allDone : stage.finished ? fill(ui.chapterDone, { chapter: chapter.name }) : stage.bad === null ? ui.nailed : chapter.bad[stage.bad][0])}
          {stage.bad === null ? <p>{ui.gold}</p> : <p className="path-why">{chapter.bad[stage.bad][1]}</p>}
          {stage.bad === null ? null : <p>{ui.counts}</p>}
          {stage.finished ? <p>{after ? ui.chapterDoneText : ui.allDoneText}</p> : null}
          {after ? (
            <p>
              <strong>{ui.nextDish}</strong> {after.name}
            </p>
          ) : null}
          <button type="button" className="btn" onClick={close}>
            {ui.onward}
          </button>
        </>
      );
    }

    const { ask, signs } = dish;
    const ready = !ask || stage.picked !== null;
    // The right answer is first in the texts, but not always first on the page.
    const turn = (dish.key.length + dish.name.length) % 3;
    return (
      <>
        <p className="path-meta">
          {chapter.name} · {minutes[dish.time]}
        </p>
        {title(dish.name)}
        <p>
          <strong>{ui.train}</strong> {dish.train}
        </p>
        {ask ? (
          <>
            <p id="lesson-question" className="path-question">
              {ask.question}
            </p>
            <div className="path-options" role="group" aria-labelledby="lesson-question">
              {[0, 1, 2].map((n) => {
                const i = (n + turn) % 3;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={stage.picked !== null}
                    className={stage.picked === null ? undefined : i === 0 ? "is-right" : i === stage.picked ? "is-wrong" : undefined}
                    onClick={() => go({ at: "ask", picked: i })}
                  >
                    {ask.answers[i]}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              {stage.picked === null ? null : (
                <p className="path-why">
                  <strong>{stage.picked === 0 ? ui.right : ui.wrong}</strong> {ask.why}
                </p>
              )}
            </div>
          </>
        ) : null}
        {signs ? (
          <>
            <p>{ui.examText}</p>
            <p>
              <strong>{ui.signs}</strong>
            </p>
            <ul>
              {signs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        ) : null}
        <div className="path-go">
          <Link href={dish.href} className={`btn${ready ? "" : " ghost"}`} prefetch={false} onClick={() => change({ ...progress, opened: { key: dish.key, at: Date.now() } })}>
            {ui.open}
          </Link>
          <button type="button" className="btn ghost" onClick={() => go({ at: "how" })}>
            {ui.have}
          </button>
        </div>
      </>
    );
  }
}

const CheckIcon = () => (
  <svg className="path-check" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#1b2620" />
    <path d="m6.8 12.6 3.4 3.4 7-7.2" fill="none" stroke="#fff6e3" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlateIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#d92414" strokeWidth="2.4" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="5" />
  </svg>
);

const FlameIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path fill="#d92414" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3-1-6 2-10z" />
    <path fill="#f0b13a" d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" />
  </svg>
);
