"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pic } from "@/components/Pic";
import { BasketIcon, showToast } from "@/components/ShopBits";
import type { EveningCourse, EveningData, EveningStep } from "@/lib/evening-pages";
import { getDict, type Locale } from "@/lib/i18n";
import type { EveningUi } from "@/lib/i18n-evenings";
import { readKitchen } from "@/lib/kitchen/cook";
import { bagGroups, bagOf, type BagGroup, type BagLine } from "@/lib/kitchen/week";
import { addRecipe, formatParts, readShop, writeShop, type ShopIngredient } from "@/lib/shop";
import { skyStyle } from "@/lib/sky";
import type { UnitSystem } from "@/lib/units";
import "./tools.css";
import "./poster.css";
import "./evenings.css";

const STORE = "fm:evening";
const MAX_PEOPLE = 12;
const DAY = 24 * 60;
/** What is ticked off is forgotten after this long: the next time it is a new evening. */
const FORGET = 4 * 86_400_000;
/** A pause is worth mentioning from this many minutes. */
const PAUSE = 18;

type State = {
  /** Minutes after midnight when the first course is on the table. */
  time: number;
  people: number;
  /** Steps that are done. */
  done: number[];
  /** Things the visitor has at home, crossed off the list. */
  have: string[];
  /** Things most kitchens have but this one is out of. */
  low: string[];
  /** What was put on the shopping list, to see whether something has changed since. */
  listed: string;
};

/** The time and the number of guests are kept from one menu to the next, the rest belongs to this one. */
function readStored(id: string): Partial<State> {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? "null") as (Partial<State> & { id?: string; when?: number }) | null;
    if (!raw) return {};
    const out: Partial<State> = {};
    if (Number.isInteger(raw.time) && raw.time! >= 0 && raw.time! < DAY) out.time = raw.time;
    if (Number.isInteger(raw.people) && raw.people! >= 1 && raw.people! <= MAX_PEOPLE) out.people = raw.people;
    if (raw.id !== id || Date.now() - Number(raw.when) > FORGET) return out;
    const strings = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
    return { ...out, done: Array.isArray(raw.done) ? raw.done.filter(Number.isInteger) : [], have: strings(raw.have), low: strings(raw.low), listed: String(raw.listed ?? "") };
  } catch {
    return {};
  }
}

/** 1170 → "19:30", or "7:30 pm". */
function clock(minutes: number, h12: boolean): string {
  const m = ((minutes % DAY) + DAY) % DAY;
  const [h, min] = [Math.floor(m / 60), String(m % 60).padStart(2, "0")];
  return h12 ? `${h % 12 || 12}:${min} ${h < 12 ? "am" : "pm"}` : `${h}:${min}`;
}

/** Minutes between two times of the day, the shorter way round. */
const apart = (from: number, to: number) => ((to - from + DAY * 1.5) % DAY) - DAY / 2;

const fillIn = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
const flip = <T,>(list: T[], item: T): T[] => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

type Row = { key: string; course: number; at: number } & ({ step: EveningStep; n: number; serve?: undefined } | { serve: EveningCourse; step?: undefined });

export type EveningLook = { sky: [string, string, string]; window: string; city: string; pattern: string };

export function Evening({
  locale,
  data,
  ui,
  shop,
  look,
  head,
  mood,
}: {
  locale: Locale;
  data: EveningData;
  ui: EveningUi;
  shop: { openList: string; undo: string; groups: Record<BagGroup, string>; href: string };
  look: EveningLook;
  head: React.ReactNode;
  mood: React.ReactNode;
}) {
  const duration = getDict(locale).recipe.minutes;
  const [state, setState] = useState<State>({ time: data.dinner, people: 4, done: [], have: [], low: [], listed: "" });
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [h12, setH12] = useState(false);
  /** Minutes from the first course, or null before the page knows what time it is. */
  const [now, setNow] = useState<number | null>(null);
  /** The line that says what time it is, and whether it is on the screen. */
  const [nowLine, setNowLine] = useState<HTMLLIElement | null>(null);
  const [nowSeen, setNowSeen] = useState(false);
  const touched = useRef(false);

  const change = (next: (s: State) => State) => {
    touched.current = true;
    setState(next);
  };

  useEffect(() => {
    const us = localStorage.getItem("fm:units") === "us";
    if (locale === "en" && us) setSystem("us");
    setH12(locale === "en" && (us || /^en-(US|CA|AU|PH|IN)$/i.test(navigator.language)));
    const stored = readStored(data.id);
    setState((s) => ({ ...s, ...stored }));
  }, [locale, data.id]);

  useEffect(() => {
    if (!touched.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ id: data.id, when: Date.now(), ...state }));
    } catch {
      // Private browsing: everything works, it is just not remembered.
    }
  }, [state, data.id]);

  useEffect(() => {
    const look = () => {
      const d = new Date();
      setNow(apart(state.time, d.getHours() * 60 + d.getMinutes()));
    };
    look();
    const timer = setInterval(look, 20_000);
    return () => clearInterval(timer);
  }, [state.time]);

  useEffect(() => {
    if (!nowLine) return;
    const eye = new IntersectionObserver(([e]) => setNowSeen(e.isIntersecting));
    eye.observe(nowLine);
    return () => eye.disconnect();
  }, [nowLine]);

  /* ---------- The plan ---------- */
  const before = data.steps.flatMap((step, n) => (step.at === null ? [{ step, n }] : []));
  const rows = useMemo(
    () =>
      [
        ...data.steps.flatMap((step, n): Row[] => (step.at === null ? [] : [{ key: `s${n}`, course: step.course, at: step.at, step, n }])),
        ...data.courses.map((serve, course): Row => ({ key: `c${course}`, course, at: serve.serve, serve })),
      ].sort((a, b) => a.at - b.at),
    [data],
  );
  const from = rows[0].at;
  const to = data.courses[2].serve;
  const live = now !== null && now >= from - 10 && now <= to + 30;
  /** The line is drawn above the first thing that has not begun yet. */
  const nextRow = live ? rows.findIndex((r) => r.at > now!) : -1;
  const at = (minutes: number) => clock(state.time + minutes, h12);

  const move = (by: number) => change((s) => ({ ...s, time: (s.time + by + DAY) % DAY }));

  /* ---------- The shopping list ---------- */
  const dishes = useMemo(() => readKitchen(data.kitchen).dishes, [data]);
  const { people } = state;
  const bag = useMemo(
    // What is baked in one piece is bought for the whole piece.
    () => bagOf(dishes.map((d, i) => (data.courses[i]?.whole ? { ...d, servings: people / Math.ceil(people / d.servings) } : d)), people),
    [dishes, data, people],
  );
  const coursesOf = (l: BagLine) => [...new Set(l.days.map((d) => data.courseOf[d]))].sort();
  const buying = [...bag.lines.filter((l) => !state.have.includes(l.key)), ...bag.home.filter((l) => state.low.includes(l.key))];
  const signature = JSON.stringify([people, state.have, state.low]);
  const listed = state.listed === signature;

  const addToList = () => {
    const was = readShop();
    data.courses.forEach((c, course) =>
      addRecipe({
        id: c.id,
        locale,
        title: c.title,
        href: c.href,
        baseServings: people,
        servings: people,
        ingredients: buying.flatMap((l): ShopIngredient[] => {
          // Nobody buys 15 spoons of oil: what is usually at home goes on the list without an amount.
          const plain = state.low.includes(l.key);
          return l.days.flatMap((d, i): ShopIngredient[] => {
            if (data.courseOf[d] !== course) return [];
            const parts = plain ? [] : l.perDay[i];
            return parts.length ? parts.map((p) => ({ qty: Math.round(p.qty * 100) / 100, unit: p.unit, name: l.name })) : [{ qty: null, unit: null, name: l.name }];
          });
        }),
      }),
    );
    change((s) => ({ ...s, listed: signature }));
    showToast({
      text: ui.added,
      href: shop.href,
      linkLabel: shop.openList,
      undo: () => {
        writeShop(was);
        change((s) => ({ ...s, listed: "" }));
      },
      undoLabel: shop.undo,
    });
  };

  const send = async () => {
    const url = location.origin + location.pathname;
    const text = fillIn(ui.sendText, { title: data.title, dishes: data.courses.map((c) => c.name).join(", "), time: at(0) });
    if (navigator.share) {
      await navigator.share({ title: data.title, text, url }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(`${text} ${url}`).then(
      () => showToast({ text: ui.copied }),
      () => {},
    );
  };

  const beat = (step: EveningStep, n: number, when: string | null) => {
    const done = state.done.includes(n);
    const about = (
      <>
        <strong>{step.text}</strong>
        <small>
          <i className="course-dot" aria-hidden="true" />
          {data.courses[step.course].name}
          <span>{fillIn(ui.work, { n: step.work })}</span>
          {step.alone ? <span>{fillIn(ui.alone, { n: step.alone })}</span> : null}
        </small>
      </>
    );
    return (
      <>
        {when ? (
          <time>
            <Time value={when} />
          </time>
        ) : null}
        {step.words.length ? (
          <details>
            <summary>{about}</summary>
            <div className="beat-words">
              {step.words.map((w) => (
                <p key={w}>{w}</p>
              ))}
              {step.href ? (
                <Link href={step.href} prefetch={false}>
                  {ui.open}
                </Link>
              ) : null}
            </div>
          </details>
        ) : (
          <div className="beat-plain">{about}</div>
        )}
        <button type="button" className="beat-check no-print" aria-pressed={done} aria-label={`${ui.done}: ${step.text}`} onClick={() => change((s) => ({ ...s, done: flip(s.done, n) }))}>
          <CheckIcon />
        </button>
      </>
    );
  };

  return (
    <div className="evening" style={skyStyle(look.sky, look.pattern)}>
      <svg width="0" height="0" className="evening-shape" aria-hidden="true" focusable="false">
        <clipPath id="evening-window" clipPathUnits="objectBoundingBox">
          <path d={look.window} />
        </clipPath>
      </svg>
      <header className="evening-hero">
        <div className="evening-stars" aria-hidden="true" />
        <div className="wrap evening-top">
          {head}
          <ol className="evening-menu">
            {data.courses.map((c, i) => (
              <li key={c.id}>
                <Link href={c.href} prefetch={false}>
                  <Window shape={look.window} image={c.image} alt={c.title} sizes="(max-width: 860px) 200px, 400px" priority />
                  <small>{ui.courses[i]}</small>
                  <strong>{c.name}</strong>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={look.city} alt="" width={2400} height={400} className="evening-city" decoding="async" />
      </header>
      <div className="evening-band" aria-hidden="true" />

      <section className="wrap evening-plan" aria-labelledby="plan-title">
        <div className="evening-set">
          <div className="evening-set-head">
            <h2 id="plan-title">{ui.plan}</h2>
            <p className="no-print">{ui.planText}</p>
          </div>
          <div className="evening-dial" role="group" aria-label={ui.dinnerAt}>
            <span>{ui.dinnerAt}</span>
            <div>
              <button type="button" className="no-print" onClick={() => move(-15)} aria-label={ui.earlier}>
                −
              </button>
              <output aria-live="polite">
                <Time value={at(0)} />
              </output>
              <button type="button" className="no-print" onClick={() => move(15)} aria-label={ui.later}>
                +
              </button>
            </div>
          </div>
          <div className="evening-dial" role="group" aria-label={ui.guests}>
            <span>{ui.guests}</span>
            <div>
              <button type="button" className="no-print" disabled={people <= 1} onClick={() => change((s) => ({ ...s, people: s.people - 1 }))} aria-label={ui.fewer}>
                −
              </button>
              <output aria-live="polite">{people}</output>
              <button type="button" className="no-print" disabled={people >= MAX_PEOPLE} onClick={() => change((s) => ({ ...s, people: s.people + 1 }))} aria-label={ui.more}>
                +
              </button>
            </div>
          </div>
          <Glance data={data} rows={rows} ui={ui} time={state.time} h12={h12} now={live ? now : null} />
        </div>

        <div className="evening-grid">
          <div className="evening-sky">
            {before.length ? (
              <>
                <h3>{ui.dayBefore}</h3>
                <ol className="beats">
                  {before.map(({ step, n }) => (
                    <li key={n} className="beat early" data-course={step.course} data-done={state.done.includes(n) || undefined}>
                      {beat(step, n, null)}
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            <h3>{ui.onTheDay}</h3>
            <ol className="beats">
              {rows.map((r, i) => {
                const previous = rows
                  .slice(0, i)
                  .reverse()
                  .find((x) => x.step);
                const pause = r.step && previous?.step ? r.at - previous.at - previous.step.work : 0;
                return [
                  // Nobody is told about a pause when they are busy eating.
                  pause >= PAUSE && !rows[i - 1].serve ? (
                    <li key={`${r.key}-pause`} className="beat-pause">
                      {fillIn(ui.free, { n: duration(pause) })}
                    </li>
                  ) : null,
                  i === nextRow ? (
                    <li key="now" className="beat-now no-print" ref={setNowLine}>
                      <span>
                        {ui.now} {at(now!)}
                      </span>
                    </li>
                  ) : null,
                  r.step ? (
                    <li key={r.key} id={r.key} className="beat" data-course={r.course} data-done={state.done.includes(r.n) || undefined}>
                      {beat(r.step, r.n, at(r.at))}
                    </li>
                  ) : (
                    <li key={r.key} id={r.key} className="beat-serve" data-course={r.course}>
                      <time>
                        <Time value={at(r.at)} />
                      </time>
                      <p>
                        <small>{ui.served[r.course]}</small>
                        <strong>{r.serve.name}</strong>
                      </p>
                      <Window shape={look.window} image={r.serve.image} alt="" sizes="200px" />
                    </li>
                  ),
                ];
              })}
            </ol>
            <svg width="44" height="44" viewBox="0 0 44 44" className="evening-moon no-print" aria-hidden="true" focusable="false">
              <path d="M29 4.5A19 19 0 1 0 40 29 16 16 0 0 1 29 4.5Z" />
            </svg>
            {nowLine && !nowSeen ? (
              <button type="button" className="tool-go no-print" onClick={() => nowLine.scrollIntoView({ block: "center", behavior: "smooth" })}>
                {ui.toNow}
              </button>
            ) : (
              <a href="#list" className="tool-go evening-to-list no-print">
                <BasketIcon size={19} />
                {ui.toList}
              </a>
            )}
          </div>

          <section className="evening-list" id="list" aria-labelledby="list-title">
            <header>
              <h2 id="list-title">{ui.list}</h2>
              <p>{fillIn(ui.listFor, { people })}</p>
              <ul className="evening-key" aria-hidden="true">
                {data.courses.map((c, i) => (
                  <li key={c.id} data-course={i}>
                    <i className="course-dot" />
                    {c.name}
                  </li>
                ))}
              </ul>
            </header>
            {bagGroups.map((g) => {
              const lines = bag.lines.filter((l) => l.group === g);
              return lines.length ? (
                <div key={g}>
                  <h3>{shop.groups[g]}</h3>
                  <ul>
                    {lines.map((l) => (
                      <li key={l.key}>
                        <button type="button" aria-pressed={state.have.includes(l.key)} onClick={() => change((s) => ({ ...s, have: flip(s.have, l.key) }))}>
                          <span>{l.name}</span>
                          <b>{formatParts(l.parts, locale, system)}</b>
                          <span className="evening-dots" aria-hidden="true">
                            {coursesOf(l).map((c) => (
                              <i key={c} className="course-dot" data-course={c} />
                            ))}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;
            })}
            <p className="evening-hint no-print">{ui.haveIt}</p>
            <div className="evening-home">
              <h3>{ui.home}</h3>
              <p className="no-print">{ui.homeText}</p>
              <ul>
                {bag.home.map((l) => (
                  <li key={l.key}>
                    <button type="button" aria-pressed={state.low.includes(l.key)} onClick={() => change((s) => ({ ...s, low: flip(s.low, l.key) }))}>
                      {l.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="evening-go no-print">
              {listed ? (
                <Link href={shop.href} className="btn">
                  <BasketIcon size={18} />
                  {shop.openList}
                </Link>
              ) : (
                <button type="button" className="btn" onClick={addToList}>
                  <BasketIcon size={18} />
                  {ui.add}
                </button>
              )}
              <div>
                <button type="button" onClick={send}>
                  {ui.send}
                </button>
                <button type="button" onClick={() => window.print()}>
                  {ui.print}
                </button>
              </div>
            </div>
          </section>
        </div>
      </section>
      {mood}
    </div>
  );
}

/** The pm of 7:30 pm in small letters, so that the hours stand under each other. */
function Time({ value }: { value: string }) {
  const [digits, half] = value.split(" ");
  return (
    <>
      {digits}
      {half ? <small> {half}</small> : null}
    </>
  );
}

/** A photo in the shape of a window from the country. */
function Window({ shape, image, alt, sizes, priority }: { shape: string; image: string; alt: string; sizes: string; priority?: boolean }) {
  return (
    <span className="evening-window">
      <Pic src={image} alt={alt} sizes={sizes} priority={priority} />
      <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={shape} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

/** The three courses above each other, like a score: solid where the cook is busy, pale where the food looks after itself. */
function Glance({ data, rows, ui, time, h12, now }: { data: EveningData; rows: Row[]; ui: EveningUi; time: number; h12: boolean; now: number | null }) {
  const from = rows[0].at - 8;
  const to = data.courses[2].serve + 14;
  const x = (at: number) => `${(((at - from) / (to - from)) * 100).toFixed(2)}%`;
  const wide = (minutes: number) => `${((minutes / (to - from)) * 100).toFixed(2)}%`;
  const hours: number[] = [];
  for (let at = from + ((60 - ((time + from) % 60)) % 60); at < to; at += 60) hours.push(at);
  return (
    <div className="glance" aria-hidden="true">
      <div className="glance-hours">
        {hours.map((at) => (
          <span key={at} style={{ left: x(at) }}>
            {clock(time + at, h12).replace(":00", h12 ? "" : ":00")}
          </span>
        ))}
      </div>
      <div className="glance-lanes">
        {hours.map((at) => (
          <i key={at} className="glance-line" style={{ left: x(at) }} />
        ))}
        {data.courses.map((c, course) => (
          <div key={c.id} className="glance-lane" data-course={course}>
            <span>{c.name}</span>
            {rows.map((r) =>
              r.course !== course ? null : r.step ? (
                <i key={r.key}>
                  {r.step.alone ? <i className="glance-alone" style={{ left: x(r.at + r.step.work), width: wide(Math.min(r.step.alone, to - r.at)) }} /> : null}
                  <i className="glance-work" style={{ left: x(r.at), width: wide(r.step.work) }} />
                </i>
              ) : (
                <i key={r.key} className="glance-serve" style={{ left: x(r.at) }} />
              ),
            )}
          </div>
        ))}
        {now !== null ? <i className="glance-now" style={{ left: x(Math.min(to, Math.max(from, now))) }} /> : null}
      </div>
      <p>
        <span>
          <i className="glance-work" /> {ui.you}
        </span>
        <span>
          <i className="glance-alone" /> {ui.itself}
        </span>
        <span>
          <i className="glance-serve" /> {ui.onTable}
        </span>
      </p>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false">
      <circle cx="13" cy="13" r="11.5" />
      <path d="m8 13.3 3.5 3.5 6.7-7" />
    </svg>
  );
}
