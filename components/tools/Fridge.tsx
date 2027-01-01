"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pic } from "@/components/Pic";
import { SearchIcon } from "@/components/SearchIcon";
import { fridgeDict } from "@/lib/i18n-fridge";
import { isCountry } from "@/lib/countries";
import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import { cookWith, readKitchen, viewOf, type DishView, type Kitchen, type KitchenData } from "@/lib/kitchen/cook";
import { foodIndex, foods, shelves, startFoods } from "@/lib/kitchen/foods";
import { FoodPic } from "./FoodPic";
import { WorldMap, type MapDish } from "./WorldMap";
import "./tools.css";
import "./fridge.css";

const STORE = "fm:fridge";
/** What is ticked: numbers in the food list, and things without a drawing (register id → name). */
type Ticked = { foods: number[]; extras: { id: string; name: string }[] };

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

const plain = (s: string) =>
  s
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function Fridge({ locale, start }: { locale: Locale; start: DishView[] }) {
  const t = fridgeDict(locale);
  const [ticked, setTicked] = useState<Ticked>(START);
  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const scene = useRef<HTMLElement>(null);
  const results = useRef<HTMLElement>(null);
  const touched = useRef(false);

  useEffect(() => {
    let gone = false;
    const load = () =>
      fetch(`/api/kitchen/${locale}`)
        .then((r) => (r.ok ? (r.json() as Promise<KitchenData>) : Promise.reject(new Error(String(r.status)))))
        .then((data) => !gone && setKitchen(readKitchen(data)))
        .catch(() => setTimeout(() => !gone && load(), 4000));
    load();
    return () => {
      gone = true;
    };
  }, [locale]);

  const change = useCallback((next: Ticked | ((now: Ticked) => Ticked)) => {
    touched.current = true;
    setActive(null);
    setTicked(next);
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const ids = readHash();
      if (!ids.length) return false;
      change({ foods: ids, extras: [] });
      scene.current?.scrollIntoView({ block: "start" });
      // The same idea can be picked twice.
      history.replaceState(history.state, "", location.pathname + location.search);
      return true;
    };
    if (!fromHash()) {
      const stored = readStored();
      if (stored) setTicked(stored);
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
  const toggle = (i: number) => change((now) => ({ ...now, foods: now.foods.includes(i) ? now.foods.filter((x) => x !== i) : [...now.foods, i] }));
  const picked = dishes.find((d) => d.id === active) ?? null;

  const shelf = (id: (typeof shelves)[number]["id"]) => {
    const s = shelves.find((x) => x.id === id)!;
    return (
      <section className={`shelf shelf-${id}`} key={id}>
        <h2>{t.shelves[id]}</h2>
        <ul className="shelf-row" data-shelf={id}>
          {id === "cupboard"
            ? ticked.extras.map((e) => (
                <li key={e.id}>
                  <button type="button" className="food" aria-pressed="true" onClick={() => change((now) => ({ ...now, extras: now.extras.filter((x) => x.id !== e.id) }))}>
                    <FoodPic id="jar" />
                    <span>{e.name}</span>
                  </button>
                </li>
              ))
            : null}
          {s.foods.map((f) => {
            const i = foodIndex.get(f.id)!;
            return (
              <li key={f.id}>
                <button type="button" className="food" aria-pressed={isOn.has(i)} onClick={() => toggle(i)} data-food={f.id}>
                  <FoodPic id={f.id} />
                  <span>{f.name[locale]}</span>
                </button>
              </li>
            );
          })}
        </ul>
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

          <div className="fridge">
            <div className="fridge-top">
              <span className="fridge-badge" aria-hidden="true">
                Forkmundo
              </span>
              <FoodSearch locale={locale} kitchen={kitchen} ticked={ticked} change={change} />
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

          <div className="cupboard">{shelf("cupboard")}</div>

          <div className="kitchen-tools">
            <p className="kitchen-note">
              <strong>{t.note.title}</strong> {t.note.text}
            </p>
          </div>
        </div>
        {count && dishes.length ? (
          <a
            href="#dishes"
            className="kitchen-go"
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
  return (
    <section className="dish-group">
      <h2>
        {title} <small>{dishes.length}</small>
      </h2>
      <ul className={`dish-row${all ? " all" : ""}`}>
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

type Choice = { key: string; name: string; food: number; staple: boolean };

/** Type a food to tick it, also the ones that have no drawing on the shelves. */
function FoodSearch({
  locale,
  kitchen,
  ticked,
  change,
}: {
  locale: Locale;
  kitchen: Kitchen | null;
  ticked: Ticked;
  change: (next: (now: Ticked) => Ticked) => void;
}) {
  const t = fridgeDict(locale);
  // A fixed id: there is one fridge per page, and useId differs between server and browser inside next/dynamic.
  const id = "food-search";
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);

  /** The food list first, then everything else the recipes use. */
  const all = useMemo(() => {
    const list: (Choice & { words: string })[] = foods.map((f, i) => ({ key: f.id, name: f.name[locale], food: i, staple: false, words: plain(f.name[locale]) }));
    const seen = new Set(list.map((c) => c.words));
    for (const item of kitchen?.items ?? []) {
      const words = plain(item.name);
      if (!item.id || seen.has(words)) continue;
      seen.add(words);
      const name = item.name.charAt(0).toLocaleUpperCase() + item.name.slice(1);
      if (item.food >= 0) list.push({ key: `${item.id}:${words}`, name, food: item.food, staple: false, words });
      else if (item.staple || !list.some((c) => c.key === item.id)) list.push({ key: item.id, name, food: -1, staple: item.staple, words });
    }
    return list;
  }, [kitchen, locale]);

  const query = plain(text.trim());
  const found = useMemo(() => {
    if (!query) return [];
    const rank = (w: string) => (w.startsWith(query) ? 0 : w.split(/[\s-]/).some((p) => p.startsWith(query)) ? 1 : w.includes(query) ? 2 : 9);
    return all
      .map((c) => ({ c, r: rank(c.words) }))
      .filter((x) => x.r < 9)
      .sort((a, b) => a.r - b.r || a.c.words.length - b.c.words.length)
      .slice(0, 6)
      .map((x) => x.c);
  }, [all, query]);

  const choose = (c: Choice) => {
    if (c.staple) return;
    change((now) =>
      c.food >= 0
        ? { ...now, foods: now.foods.includes(c.food) ? now.foods : [...now.foods, c.food] }
        : { ...now, extras: now.extras.some((e) => e.id === c.key) ? now.extras : [{ id: c.key, name: c.name }, ...now.extras] },
    );
    setText("");
    setAt(0);
    setOpen(false);
    // Show where it ended up.
    requestAnimationFrame(() => {
      const row = document.querySelector<HTMLElement>(c.food >= 0 ? `[data-food="${foods[c.food].id}"]` : '[data-shelf="cupboard"] .food');
      const list = row?.closest<HTMLElement>(".shelf-row");
      if (row && list) list.scrollTo({ left: row.offsetLeft - list.clientWidth / 2 + row.offsetWidth / 2, behavior: "smooth" });
    });
  };
  const has = (c: Choice) => (c.food >= 0 ? ticked.foods.includes(c.food) : ticked.extras.some((e) => e.id === c.key));

  return (
    <div className="food-search">
      <label htmlFor={id} className="visually-hidden">
        {t.search}
      </label>
      <SearchIcon />
      <input
        id={id}
        type="text"
        value={text}
        placeholder={t.search}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
        role="combobox"
        aria-expanded={open && Boolean(query)}
        aria-controls={`${id}-list`}
        aria-activedescendant={open && found[at] ? `${id}-${at}` : undefined}
        aria-autocomplete="list"
        onChange={(e) => {
          setText(e.target.value);
          setAt(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setAt((i) => Math.max(0, Math.min(found.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (found[at]) choose(found[at]);
          } else if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && query ? (
        <ul className="food-found" id={`${id}-list`} role="listbox" aria-label={t.search}>
          {found.map((c, i) => (
            <li
              key={c.key}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === at}
              aria-disabled={c.staple || undefined}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(c)}
            >
              <FoodPic id={c.food >= 0 ? foods[c.food].id : "jar"} />
              <span>{c.name}</span>
              {c.staple ? <small>{t.countedOn}</small> : has(c) ? <small>✓</small> : null}
            </li>
          ))}
          {found.length ? null : <li className="none">{t.noFood(text.trim())}</li>}
        </ul>
      ) : null}
    </div>
  );
}
