"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { Pic } from "@/components/Pic";
import { BasketIcon, showToast } from "@/components/ShopBits";
import { cityCode } from "@/lib/airports";
import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import { shopDict } from "@/lib/i18n-shop";
import { weekDict } from "@/lib/i18n-week";
import { pickDishes, readKitchen, type Dish, type Kitchen, type KitchenData } from "@/lib/kitchen/cook";
import { DAYS, NO_WISH, bagGroups, bagOf, dinners, isOn, planWeek, swapDay, weekDates, type BagLine, type WeekDates, type Wish } from "@/lib/kitchen/week";
import { addRecipe, formatParts, readShop, writeShop, type ShopIngredient } from "@/lib/shop";
import type { UnitSystem } from "@/lib/units";
import { FoodPic } from "./FoodPic";
import { useKitchenData } from "./useKitchen";
import { WorldMap } from "./WorldMap";
import "./tools.css";
import "./week.css";

const STORE = "fm:week";
const MAX_PEOPLE = 12;
/** So many of the dishes shown last do not come back at once. */
const REMEMBER = 20;

/** What is kept on the visitor's device. `dishes` holds the five recipes themselves, so they show at once next time. */
type Plan = {
  monday: string;
  dishes: KitchenData;
  kept: boolean[];
  people: number;
  wish: Wish;
  /** Things the visitor has at home, crossed off the receipt. */
  have: string[];
  /** Things most kitchens have but this one is out of. */
  low: string[];
  /** What was put on the shopping list, to see whether the plan has changed since. */
  listed: string;
};

function readStored(): Plan | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? "null") as Partial<Plan> | null;
    if (!raw || readKitchen(raw.dishes!).dishes.length !== DAYS) return null;
    const strings = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
    return {
      monday: String(raw.monday),
      dishes: raw.dishes!,
      kept: Array.from({ length: DAYS }, (_, i) => raw.kept?.[i] === true),
      people: Math.min(MAX_PEOPLE, Math.max(1, Math.round(Number(raw.people)) || 4)),
      wish: Object.fromEntries(Object.keys(NO_WISH).map((k) => [k, raw.wish?.[k as keyof Wish] === true])) as Wish,
      have: strings(raw.have),
      low: strings(raw.low),
      listed: String(raw.listed ?? ""),
    };
  } catch {
    return null;
  }
}

const shake = () => String(Math.random());

export function Week({ locale, start, dates }: { locale: Locale; start: KitchenData; dates: WeekDates }) {
  const t = weekDict(locale);
  const shop = shopDict(locale);
  const recipesPath = sectionPath(locale, "recipes");
  const listHref = sectionPath(locale, "shopping");
  const time = getDict(locale).recipe.minutes;

  const [plan, setPlan] = useState<Plan>({ monday: dates.monday, dishes: start, kept: Array(DAYS).fill(false), people: 4, wish: NO_WISH, have: [], low: [], listed: "" });
  const [none, setNone] = useState(false);
  const [system, setSystem] = useState<UnitSystem>("metric");
  const top = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const shown = useRef<string[]>([]);

  const { days, range } = useMemo(() => (plan.monday === dates.monday ? dates : weekDates(plan.monday, locale)), [plan.monday, dates, locale]);
  const week = useMemo(() => readKitchen(plan.dishes).dishes, [plan.dishes]);
  const bag = useMemo(() => bagOf(week, plan.people), [week, plan.people]);

  /* All dishes, for new weeks and swaps. A tap before they are here waits for them. */
  const data = useKitchenData(locale);
  const waiting = useRef<((kitchen: Kitchen, data: KitchenData) => void) | null>(null);
  const kitchen = useMemo(() => (data ? readKitchen(data) : null), [data]);
  const withKitchen = useCallback(
    (fn: (kitchen: Kitchen, data: KitchenData) => void) => {
      if (kitchen && data) fn(kitchen, data);
      else waiting.current = fn;
    },
    [kitchen, data],
  );
  useEffect(() => {
    if (!kitchen || !data || !waiting.current) return;
    waiting.current(kitchen, data);
    waiting.current = null;
  }, [kitchen, data]);

  const change = useCallback((next: (now: Plan) => Plan) => {
    touched.current = true;
    setNone(false);
    setPlan(next);
  }, []);
  const show = useCallback(
    (dishes: Dish[], from: KitchenData, more: Partial<Plan> = {}) => {
      shown.current = [...shown.current, ...dishes.map((d) => d.id)].slice(-REMEMBER);
      change((now) => ({ ...now, ...more, dishes: pickDishes(from, dishes.map((d) => d.id)) }));
    },
    [change],
  );

  /** A new week for these wishes. Days that are kept stay, as long as they fit the wishes. */
  const replan = useCallback(
    (wish: Wish, now: Plan) =>
      withKitchen((k, d) => {
        const all = dinners(k, wish);
        const old = readKitchen(now.dishes).dishes;
        const keep = old.map((dish, i) => (now.kept[i] && all.find((x) => x.id === dish.id)) || null);
        shown.current = [...shown.current, ...old.map((x) => x.id)].slice(-REMEMBER);
        const next = planWeek(all, wish, shake(), keep, new Set(shown.current));
        if (next) show(next, d, { wish, kept: keep.map(Boolean), monday: dates.monday });
        else setNone(true);
      }),
    [show, withKitchen, dates.monday],
  );

  useEffect(() => {
    if (locale === "en" && localStorage.getItem("fm:units") === "us") setSystem("us");
    const stored = readStored();
    if (stored && isOn(stored.monday, new Date())) setPlan(stored);
    else if (stored) {
      // That week is over. The visitor's wishes apply to the new one as well.
      const fresh = { ...plan, people: stored.people, wish: stored.wish };
      setPlan(fresh);
      if (Object.values(stored.wish).some(Boolean)) replan(stored.wish, fresh);
    }
    // Only when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    /** "#dish,dish,…" in the address is a whole week: from a link someone sent, or from the ready-made weeks below. */
    const fromHash = () => {
      const ids = decodeURIComponent(location.hash.slice(1)).split(",");
      if (ids.length !== DAYS) return;
      history.replaceState(history.state, "", location.pathname + location.search);
      top.current?.scrollIntoView({ block: "start" });
      withKitchen((k, d) => {
        const dishes = ids.flatMap((id) => k.dishes.find((x) => x.id === id) ?? []);
        if (dishes.length === DAYS) show(dishes, d, { kept: Array(DAYS).fill(false), wish: NO_WISH, monday: dates.monday });
      });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [show, withKitchen, dates.monday]);

  useEffect(() => {
    if (!touched.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify(plan));
    } catch {
      // Private browsing: the plan works, it is just not remembered.
    }
  }, [plan]);

  const swap = (day: number) =>
    withKitchen((k, d) => {
      const all = dinners(k, plan.wish);
      const now = week.flatMap((dish) => k.dishes.find((x) => x.id === dish.id) ?? []);
      if (now.length !== DAYS) return replan(plan.wish, plan);
      const other = swapDay(all, now, day, plan.wish, new Set([...shown.current, ...now.map((x) => x.id)]));
      if (other) show(now.map((x, i) => (i === day ? other : x)), d, { kept: plan.kept.map((x, i) => x && i !== day) });
      else setNone(true);
    });

  const flip = (list: string[], key: string) => (list.includes(key) ? list.filter((x) => x !== key) : [...list, key]);
  const toBuy = bag.lines.filter((l) => !plan.have.includes(l.key)).length + bag.home.filter((l) => plan.low.includes(l.key)).length;
  const signature = JSON.stringify([week.map((d) => d.id), plan.people, plan.have, plan.low]);
  const listed = plan.listed === signature;

  const addToList = () => {
    const before = readShop();
    const lines = [
      ...bag.lines.filter((l) => !plan.have.includes(l.key)),
      // Nobody buys 15 spoons of oil: these go on the list without an amount.
      ...bag.home.filter((l) => plan.low.includes(l.key)).map((l) => ({ ...l, perDay: l.perDay.map(() => []) })),
    ];
    week.forEach((dish, day) =>
      addRecipe({
        id: dish.id,
        locale,
        title: dish.title,
        href: `${recipesPath}/${dish.slug}`,
        baseServings: plan.people,
        servings: plan.people,
        ingredients: lines.flatMap((l): ShopIngredient[] => {
          const at = l.days.indexOf(day);
          if (at < 0) return [];
          const parts = l.perDay[at];
          return parts.length ? parts.map((p) => ({ qty: Math.round(p.qty * 100) / 100, unit: p.unit, name: l.name })) : [{ qty: null, unit: null, name: l.name }];
        }),
      }),
    );
    change((now) => ({ ...now, listed: signature }));
    showToast({
      text: t.addedToast,
      href: listHref,
      linkLabel: shop.openList,
      undo: () => {
        writeShop(before);
        change((now) => ({ ...now, listed: "" }));
      },
      undoLabel: shop.undo,
    });
  };

  const send = async () => {
    // The short address opens the page in the receiver's own language.
    const url = `${location.origin}/week#${week.map((d) => d.id).join()}`;
    if (navigator.share) {
      await navigator.share({ title: t.name, text: t.sendText, url }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(url).then(
      () => showToast({ text: t.copied }),
      () => {},
    );
  };

  const dayStyle = (i: number) => ({ "--day": `var(--day-${i + 1})`, "--code": `var(--code-${i + 1})`, "--on-day": `var(--on-day-${i + 1})` }) as React.CSSProperties;

  const dayDots = (on: number[]) => (
    <>
      <span className="bag-days" aria-hidden="true">
        {days.map((d, i) => (
          <i key={d.long} className={on.includes(i) ? "on" : undefined} style={dayStyle(i)} />
        ))}
      </span>
      <span className="visually-hidden">{on.map((i) => days[i].long).join(", ")}</span>
    </>
  );

  const bagLine = (l: BagLine) => {
    const have = plan.have.includes(l.key);
    return (
      <li key={l.key}>
        <button type="button" className="bag-line" aria-pressed={have} onClick={() => change((now) => ({ ...now, have: flip(now.have, l.key) }))}>
          <span className="bag-name">{l.name}</span>
          <span className="bag-amount">{formatParts(l.parts, locale, system)}</span>
          {dayDots(l.days)}
        </button>
      </li>
    );
  };

  return (
    <div className="week" ref={top}>
      <div className="wrap week-top">
        <header className="week-head">
          <h1>
            <small>{t.name}</small> {t.title}
          </h1>
          <p>{t.intro}</p>
          <div className="week-wishes" role="group" aria-label={t.wishLabel}>
            {(Object.keys(NO_WISH) as (keyof Wish)[]).map((w) => (
              <button key={w} type="button" className="chip" aria-pressed={plan.wish[w]} onClick={() => replan({ ...plan.wish, [w]: !plan.wish[w] }, plan)}>
                {t.wishes[w]}
              </button>
            ))}
          </div>
          {none ? (
            <p className="week-none" role="status">
              {t.noWeek}
            </p>
          ) : null}
        </header>
        <div className="week-map">
          <WorldMap label={t.map} route dishes={week.flatMap((d, i) => (d.place ? [{ id: d.id, title: d.title, image: d.image, place: d.place, color: `var(--day-${i + 1})` }] : []))} />
        </div>
      </div>

      <div className="wrap week-grid">
        <div className="week-days">
          <ol className="tickets">
            {week.map((dish, i) => (
              <li key={days[i].long} style={dayStyle(i)}>
                <div className="ticket">
                  <div className="ticket-stub">
                    <span>{days[i].short}</span>
                    <strong>{days[i].date}</strong>
                    <span>{days[i].month}</span>
                  </div>
                  <Link href={`${recipesPath}/${dish.slug}`} className="ticket-main" key={dish.id} prefetch={false}>
                    <span className="ticket-from">
                      {dish.place && cityCode(dish.place.id) ? <b aria-hidden="true">{cityCode(dish.place.id)}</b> : null}
                      {dish.place?.name}
                    </span>
                    <strong>{dish.title}</strong>
                    <small>{time(dish.minutes)}</small>
                    <span className="ticket-photo">{dish.image ? <Pic src={dish.image} alt="" sizes="(max-width: 700px) 130px, 230px" priority={i === 0} /> : <FoodPic id="jar" />}</span>
                  </Link>
                  <div className="ticket-tools no-print">
                    <button type="button" onClick={() => swap(i)} aria-label={t.swapLabel(dish.title)}>
                      <SwapIcon />
                      {t.swap}
                    </button>
                    <button
                      type="button"
                      aria-pressed={plan.kept[i]}
                      aria-label={t.keepLabel(dish.title)}
                      onClick={() => change((now) => ({ ...now, kept: now.kept.map((k, d) => (d === i ? !k : k)) }))}
                    >
                      <PinIcon />
                      {t.keep}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="tool-go week-new no-print" onClick={() => replan(plan.wish, plan)}>
            <SwapIcon />
            {t.newWeek}
          </button>
        </div>

        <section className="receipt-hang" aria-labelledby="receipt-title">
          <div className="receipt">
            <div className="receipt-head">
              <LogoMark size={38} />
              <p aria-hidden="true">Forkmundo</p>
              <h2 id="receipt-title">{t.receipt}</h2>
              <p>{range}</p>
            </div>
            <div className="receipt-people">
              <span>{t.dinnersFor}</span>
              <span className="receipt-step">
                <button type="button" className="no-print" aria-label={t.fewer} disabled={plan.people <= 1} onClick={() => change((now) => ({ ...now, people: now.people - 1 }))}>
                  −
                </button>
                <output aria-live="polite">{plan.people}</output>
                <button type="button" className="no-print" aria-label={t.more} disabled={plan.people >= MAX_PEOPLE} onClick={() => change((now) => ({ ...now, people: now.people + 1 }))}>
                  +
                </button>
              </span>
            </div>
            <div className="bag">
              {bagGroups.map((g, n) => {
                const lines = bag.lines.filter((l) => l.group === g);
                return lines.length ? (
                  <section key={g}>
                    <h3>
                      {t.groups[g]}
                      {n === 0 || !bag.lines.some((l) => l.group === bagGroups[0]) ? (
                        <span className="bag-days" aria-hidden="true">
                          {days.map((d, i) => (
                            <i key={d.long} style={dayStyle(i)}>
                              {d.short.charAt(0)}
                            </i>
                          ))}
                        </span>
                      ) : null}
                    </h3>
                    <ul>{lines.map(bagLine)}</ul>
                  </section>
                ) : null;
              })}
            </div>
            {plan.low.length && bag.home.some((l) => plan.low.includes(l.key)) ? (
              <section className="bag">
                <h3>{t.home.onList}</h3>
                <ul>
                  {bag.home
                    .filter((l) => plan.low.includes(l.key))
                    .map((l) => (
                      <li key={l.key} className="bag-line">
                        <span>{l.name}</span>
                        <span />
                        {dayDots(l.days)}
                      </li>
                    ))}
                </ul>
              </section>
            ) : null}
            <p className="receipt-hint no-print">{t.haveIt}</p>
            <dl className="receipt-sum">
              <div>
                <dt>{t.apart}</dt>
                <dd>{bag.apart}</dd>
              </div>
              <div className="total">
                <dt>{t.total}</dt>
                <dd aria-live="polite">{toBuy}</dd>
              </div>
            </dl>
            <div className="receipt-go no-print">
              {listed ? (
                <Link href={listHref} className="btn">
                  <BasketIcon size={18} />
                  {shop.openList}
                </Link>
              ) : (
                <button type="button" className="btn" onClick={addToList}>
                  <BasketIcon size={18} />
                  {t.add}
                </button>
              )}
              <div>
                <button type="button" onClick={send}>
                  {t.send}
                </button>
                <button type="button" onClick={() => window.print()}>
                  {t.print}
                </button>
              </div>
            </div>
            <Barcode text={week.map((d) => d.id).join()} />
          </div>
        </section>

        <section className="home-note">
          <h2>{t.home.title}</h2>
          <p className="no-print">{t.home.text}</p>
          <ul>
            {bag.home.map((l) => (
              <li key={l.key}>
                <button type="button" aria-pressed={plan.low.includes(l.key)} onClick={() => change((now) => ({ ...now, low: flip(now.low, l.key) }))}>
                  {l.name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function SwapIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 11a8 8 0 0 1 14-4.5L20.5 9M20.5 4v5h-5M20 13a8 8 0 0 1-14 4.5L3.5 15M3.5 20v-5h5" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg className="pin" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M9 3h6l-.8 6.2 3.8 3.3V15H6v-2.5l3.8-3.3L9 3Z" />
      <path d="M12 15v6" />
    </svg>
  );
}

/** Just for the looks, but every week has its own. */
function Barcode({ text }: { text: string }) {
  const bars: React.ReactNode[] = [];
  let x = 0;
  for (let i = 0; i < 44; i++) {
    const c = text.charCodeAt((i * 7) % text.length) + i;
    const width = 1 + (c % 3);
    bars.push(<rect key={i} x={x} width={width} height="40" />);
    x += width + 1 + ((c >> 2) % 3);
  }
  return (
    <svg className="barcode" viewBox={`0 0 ${x - 1} 40`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {bars}
    </svg>
  );
}
