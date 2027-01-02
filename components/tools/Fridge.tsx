"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pic } from "@/components/Pic";
import { isCountry } from "@/lib/countries";
import { isIn, keyOf, restock, type Find, type Ticked } from "@/lib/fridge";
import { fridgeDict } from "@/lib/i18n-fridge";
import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import { cookWith, readKitchen, viewOf, type DishView } from "@/lib/kitchen/cook";
import { foodIndex, foods, shelves, startFoods } from "@/lib/kitchen/foods";
import { placeOf } from "@/lib/kitchen/places";
import { FoodPic } from "./FoodPic";
import { FoodSearch } from "./FoodSearch";
import { FridgeDoor, type Shelves } from "./FridgeDoor";
import { Swipe } from "./Swipe";
import { useKitchenData } from "./useKitchen";
import { useReader } from "./useReader";
import { WorldMap, type MapDish } from "./WorldMap";
import "./tools.css";
import "./fridge.css";

const STORE = "fm:fridge";

const START: Ticked = { foods: startFoods.map((id) => foodIndex.get(id)!), extras: [] };
const NONE: Ticked = { foods: [], extras: [] };

function readStored(): Ticked | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? "null") as { foods?: unknown; extras?: unknown } | null;
    if (!raw) return null;
    const known = Array.isArray(raw.foods) ? raw.foods.flatMap((id) => foodIndex.get(String(id)) ?? []) : [];
    const extras = Array.isArray(raw.extras)
      ? (raw.extras as { id?: unknown; name?: unknown }[]).filter((e) => typeof e?.id === "string" && typeof e.name === "string").slice(0, 40)
      : [];
    return { foods: known, extras: extras as Ticked["extras"] };
  } catch {
    return null;
  }
}

/** "#chicken,rice" in the address fills the fridge: that is how the ideas further down the page work. */
function readHash(): number[] {
  return decodeURIComponent(location.hash.slice(1))
    .split(",")
    .flatMap((id) => foodIndex.get(id) ?? []);
}

export function Fridge({ locale, start }: { locale: Locale; start: DishView[] }) {
  const t = fridgeDict(locale);
  const [ticked, setTicked] = useState<Ticked>(START);
  const data = useKitchenData(locale);
  const kitchen = useMemo(() => (data ? readKitchen(data) : null), [data]);
  const [active, setActive] = useState<string | null>(null);
  const scene = useRef<HTMLElement>(null);
  const results = useRef<HTMLElement>(null);
  const touched = useRef(false);

  /** What is ticked, also between two renders: speech and photos come faster than those. */
  const latest = useRef<Ticked>(START);
  /** Foods that stand first on their shelf, newest first, so that they are seen without swiping. */
  const [front, setFront] = useState<number[]>([]);

  const change = useCallback((next: Ticked | ((now: Ticked) => Ticked)) => {
    touched.current = true;
    latest.current = typeof next === "function" ? next(latest.current) : next;
    setActive(null);
    setTicked(latest.current);
  }, []);

  /** For everything that is said, photographed or searched for. */
  const shelvesNow = useMemo<Shelves>(
    () => ({
      has: (f) => latest.current !== START && isIn(latest.current, f),
      put: (add, take) => {
        // The first food of the visitor's own clears the example away.
        change((now) => restock(now === START && add.length ? NONE : now, add, take));
        if (!add.length) return;
        const drawn = add.flatMap((f) => (f.food >= 0 ? f.food : []));
        setFront((now) => [...drawn, ...now.filter((i) => !drawn.includes(i))]);
        requestAnimationFrame(() => {
          for (const row of document.querySelectorAll(".shelf-row")) {
            if (add.some((f) => row.querySelector(`[data-key="${keyOf(f)}"]`))) row.scrollTo({ left: 0, behavior: "smooth" });
          }
        });
      },
    }),
    [change],
  );

  const [words, setWords] = useState(false);
  const reader = useReader(locale, kitchen, words);
  const needReader = useCallback(() => setWords(true), []);

  useEffect(() => {
    const fromHash = () => {
      const ids = readHash();
      if (!ids.length) return false;
      change({ foods: ids, extras: [] });
      setFront(ids);
      scene.current?.scrollIntoView({ block: "start" });
      // The same idea can be picked twice.
      history.replaceState(history.state, "", location.pathname + location.search);
      return true;
    };
    if (!fromHash()) {
      const stored = readStored();
      if (stored) {
        latest.current = stored;
        setTicked(stored);
        setFront(stored.foods);
      }
    }
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [change]);

  useEffect(() => {
    if (!touched.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ foods: ticked.foods.map((i) => foods[i].id), extras: ticked.extras }));
    } catch {
      // Private browsing: the fridge works, it is just not remembered.
    }
  }, [ticked]);

  const views = useMemo(() => {
    if (!kitchen) return ticked === START ? start : null;
    const have = { foods: new Set(ticked.foods), items: new Set(ticked.extras.map((e) => e.id)) };
    return cookWith(kitchen, have).map((m) => viewOf(m, sectionPath(locale, "recipes")));
  }, [kitchen, ticked, start, locale]);
  // While the data is on its way, the last answer stays.
  const last = useRef(start);
  if (views) last.current = views;
  const dishes = last.current;

  const perPlace = useMemo(() => {
    const seen = new Map<string, MapDish>();
    for (const d of dishes) if (d.place && !seen.has(d.place.id)) seen.set(d.place.id, { ...d, place: d.place });
    return [...seen.values()];
  }, [dishes]);

  // A dish from "the Middle East" has a pin but is not a country.
  const countryCount = perPlace.filter((d) => isCountry(d.place.id)).length;
  const count = ticked.foods.length + ticked.extras.length;
  const isOn = new Set(ticked.foods);
  const toggle = (f: Find) => change((now) => (isIn(now, f) ? restock(now, [], [f]) : restock(now, [f])));
  const picked = dishes.find((d) => d.id === active) ?? null;

  const shelf = (id: (typeof shelves)[number]["id"]) => {
    const all = shelves.find((x) => x.id === id)!.foods.map((f) => foodIndex.get(f.id)!);
    const inOrder = [...front.filter((i) => all.includes(i)), ...all.filter((i) => !front.includes(i))];
    return (
      <section className={`shelf shelf-${id}`} key={id}>
        <h2>{t.shelves[id]}</h2>
        <Swipe className="shelf-row">
          {ticked.extras
            .filter((e) => placeOf(e.id).shelf === id)
            .map((e) => (
              <li key={e.id}>
                <button type="button" className="food" aria-pressed="true" onClick={() => toggle({ food: -1, ...e })} data-key={e.id}>
                  <FoodPic id={placeOf(e.id).pic} />
                  <span>{e.name}</span>
                </button>
              </li>
            ))}
          {inOrder.map((i) => (
            <li key={i}>
              <button type="button" className="food" aria-pressed={isOn.has(i)} onClick={() => toggle({ food: i, id: "", name: "" })} data-key={i}>
                <FoodPic id={foods[i].id} />
                <span>{foods[i].name[locale]}</span>
              </button>
            </li>
          ))}
        </Swipe>
      </section>
    );
  };

  return (
    <>
      <section className="kitchen" ref={scene}>
        <div className="wrap kitchen-grid">
          <header className="kitchen-head">
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
          </header>

          <div className="fridge">
            <div className="fridge-top">
              <span className="fridge-badge" aria-hidden="true">
                Forkmundo
              </span>
              <FridgeDoor locale={locale} kitchen={kitchen} ticked={ticked} shelves={shelvesNow} reader={reader} needReader={needReader}>
                <FoodSearch locale={locale} kitchen={kitchen} ticked={ticked} reader={reader} onStart={needReader} put={shelvesNow.put} />
              </FridgeDoor>
            </div>
            <div className="fridge-body">
              {shelf("meat")}
              {shelf("dairy")}
              {shelf("fresh")}
              {shelf("veg")}
            </div>
            <button type="button" className="fridge-empty" onClick={() => change(count ? NONE : START)}>
              {count ? t.empty : t.example}
            </button>
            <div className="fridge-feet" aria-hidden="true" />
          </div>

          <div className="kitchen-side">
            <div className="kitchen-map">
              <WorldMap dishes={perPlace} active={active} onPick={(id) => setActive((now) => (now === id ? null : id))} label={t.countries(countryCount)} />
              <p className="kitchen-count" aria-live="polite">
                {count && dishes.length ? (
                  <>
                    <strong>{dishes.length}</strong> {t.dishes(dishes.length)} {t.countries(countryCount)}
                  </>
                ) : (
                  <em>{count ? t.noDish : t.nothing}</em>
                )}
              </p>
              {picked ? (
                <div className="kitchen-pick">
                  <DishLine dish={picked} locale={locale} />
                  <button type="button" className="kitchen-close" onClick={() => setActive(null)} aria-label={t.close}>
                    ×
                  </button>
                </div>
              ) : null}
            </div>

            <div className="cupboard">{shelf("cupboard")}</div>

            <div className="kitchen-tools">
              <p className="kitchen-note">
                <strong>{t.note.title}</strong> {t.note.text}
              </p>
            </div>
          </div>
        </div>
        {count && dishes.length ? (
          <a
            href="#dishes"
            className="tool-go"
            onClick={(e) => {
              e.preventDefault();
              results.current?.scrollIntoView({ block: "start" });
            }}
          >
            {t.seeDishes(dishes.length)}
          </a>
        ) : null}
      </section>

      <section className="wrap fridge-results" ref={results} id="dishes">
        {t.groups.map((title, n) => {
          const group = dishes.filter((d) => d.missing.length === n);
          return group.length ? <Group key={title} title={title} dishes={group} locale={locale} /> : null;
        })}
      </section>
    </>
  );
}

/** What to buy, with a small picture of each thing that has one. */
function ToBuy({ dish, locale, labelled = false }: { dish: DishView; locale: Locale; labelled?: boolean }) {
  const t = fridgeDict(locale);
  if (!dish.missing.length) return null;
  return (
    <span className="to-buy">
      <span className={labelled ? undefined : "visually-hidden"}>{t.buy}</span>
      {dish.missing.map((m, i) => (
        <span key={m.name}>
          {m.food >= 0 ? <FoodPic id={foods[m.food].id} /> : null}
          {m.name}
          {i < dish.missing.length - 1 ? <span className="visually-hidden">, </span> : null}
        </span>
      ))}
    </span>
  );
}

function DishPhoto({ dish, sizes }: { dish: DishView; sizes: string }) {
  return <span className="dish-photo">{dish.image ? <Pic src={dish.image} alt="" sizes={sizes} /> : <FoodPic id="jar" />}</span>;
}

/** The dish behind a pin on the map. */
function DishLine({ dish, locale }: { dish: DishView; locale: Locale }) {
  const t = fridgeDict(locale);
  return (
    <Link href={dish.href} className="dish-line">
      <DishPhoto dish={dish} sizes="96px" />
      <span>
        <small>{dish.place?.name}</small>
        <strong>{dish.title}</strong>
        {dish.missing.length ? <ToBuy dish={dish} locale={locale} labelled /> : <small>{t.groups[0]}</small>}
      </span>
    </Link>
  );
}

const FIRST = 8;

function Group({ title, dishes, locale }: { title: string; dishes: DishView[]; locale: Locale }) {
  const t = fridgeDict(locale);
  const time = getDict(locale).recipe.minutes;
  const [all, setAll] = useState(false);
  // A row that is swiped keeps its eye on the dish it showed, so better ones that come in before it would be out of sight.
  const row = useRef<HTMLUListElement>(null);
  const first = dishes[0]?.id;
  useEffect(() => {
    row.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [first]);
  return (
    <section className="dish-group">
      <h2>
        {title} <small>{dishes.length}</small>
      </h2>
      <ul className={`dish-row${all ? " all" : ""}`} ref={row}>
        {dishes.map((d, i) => (
          <li key={d.id} className={i >= FIRST ? "more" : undefined}>
            <Link href={d.href} className="dish-card">
              <DishPhoto dish={d} sizes="(max-width: 700px) 62vw, 270px" />
              <strong>{d.title}</strong>
              <small>
                {d.place ? `${d.place.name} · ` : ""}
                {time(d.minutes)}
              </small>
              <ToBuy dish={d} locale={locale} />
            </Link>
          </li>
        ))}
      </ul>
      {dishes.length > FIRST && !all ? (
        <button type="button" className="btn ghost small dish-all" onClick={() => setAll(true)}>
          {t.showAll(dishes.length)}
        </button>
      ) : null}
    </section>
  );
}
