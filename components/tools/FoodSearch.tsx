"use client";

import { useEffect, useMemo, useState } from "react";
import { SearchIcon } from "@/components/SearchIcon";
import { asName, isIn, keyOf, type Find, type Ticked } from "@/lib/fridge";
import { fridgeDict } from "@/lib/i18n-fridge";
import { fridgeDoorDict } from "@/lib/i18n-fridge-door";
import type { Locale } from "@/lib/i18n";
import type { Kitchen } from "@/lib/kitchen/cook";
import { foods } from "@/lib/kitchen/foods";
import { placeOf } from "@/lib/kitchen/places";
import type { Reader } from "@/lib/kitchen/words";
import { FoodPic } from "./FoodPic";

type Choice = Find & { staple: boolean };

const plain = (s: string) =>
  s
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/**
 * Type a food to tick it, also what is not on the shelves. A whole list works too ("chicken, eggs
 * and two onions"), which is what the microphone on a phone's keyboard writes.
 */
export function FoodSearch({
  locale,
  kitchen,
  ticked,
  reader,
  onStart,
  put,
}: {
  locale: Locale;
  kitchen: Kitchen | null;
  ticked: Ticked;
  reader: Reader | null;
  /** Somebody is going to type. */
  onStart: () => void;
  put: (add: Find[], take?: Find[]) => void;
}) {
  const t = fridgeDict(locale);
  const door = fridgeDoorDict(locale);
  // A fixed id: there is one fridge per page, and useId differs between server and browser inside next/dynamic.
  const id = "food-search";
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  /** Enter was pressed before the words of the language were here. */
  const [early, setEarly] = useState(false);

  /** The food list first, then everything else the recipes use, then the rest of the register. */
  const all = useMemo(() => {
    const list: (Choice & { words: string })[] = foods.map((f, i) => ({ food: i, id: "", name: f.name[locale], staple: false, words: plain(f.name[locale]) }));
    const seen = new Set(list.map((c) => c.words));
    for (const item of kitchen?.items ?? []) {
      const words = plain(item.name);
      if (!item.id || seen.has(words)) continue;
      seen.add(words);
      const choice = { food: item.food, id: item.food >= 0 ? "" : item.id, name: asName(item.name), staple: item.staple, words };
      if (item.food >= 0 || item.staple || !list.some((c) => c.id === item.id)) list.push(choice);
    }
    for (const { id, name } of kitchen?.unused ?? []) list.push({ food: -1, id, name: asName(name), staple: false, words: plain(name) });
    return list;
  }, [kitchen, locale]);

  /** What the text says when it is read as a list. The last mention counts: "eggs, no, no eggs". */
  const said = useMemo(() => {
    const finds = new Map<string, Find>();
    for (const h of reader?.(text) ?? []) {
      if (h.kind !== "ticked") continue;
      if (h.no) finds.delete(keyOf(h));
      else finds.set(keyOf(h), { food: h.food, id: h.id, name: h.food >= 0 ? foods[h.food].name[locale] : asName(text.slice(h.from, h.to)) });
    }
    return [...finds.values()];
  }, [reader, text, locale]);

  const query = plain(text.trim());
  const found = useMemo((): Choice[] => {
    if (!query) return [];
    const rank = (w: string) => (w.startsWith(query) ? 0 : w.split(/[\s-]/).some((p) => p.startsWith(query)) ? 1 : w.includes(query) ? 2 : 9);
    const named = all
      .map((c) => ({ c, r: rank(c.words) }))
      .filter((x) => x.r < 9)
      .sort((a, b) => a.r - b.r || a.c.words.length - b.c.words.length)
      .map((x) => x.c);
    // "Scallions" are spring onions.
    const meant = said.filter((f) => !named.some((c) => keyOf(c) === keyOf(f))).map((f) => ({ ...f, staple: false }));
    return [...(said.length > 1 ? [] : meant), ...named, ...(said.length > 1 ? meant : [])].slice(0, 6);
  }, [all, query, said]);

  const whole = said.length > 1;
  const count = found.length + (whole ? 1 : 0);
  // Before the words are here, nobody knows what we do not know.
  const shown = open && Boolean(query) && (count > 0 || Boolean(reader));

  const clear = () => {
    setText("");
    setAt(0);
    setOpen(false);
  };
  const choose = (c: Choice) => {
    if (c.staple) return;
    put([c]);
    clear();
  };
  const pick = (i: number) => {
    if (whole && i === 0) {
      put(said);
      clear();
    } else {
      const c = found[whole ? i - 1 : i];
      if (c) choose(c);
    }
  };
  useEffect(() => {
    if (!early || !reader) return;
    setEarly(false);
    pick(0);
  });

  const option = (i: number) => ({
    id: `${id}-${i}`,
    role: "option",
    "aria-selected": i === at,
    onPointerDown: (e: React.PointerEvent) => e.preventDefault(),
    onClick: () => pick(i),
  });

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
        aria-expanded={shown}
        aria-controls={`${id}-list`}
        aria-activedescendant={shown && at < count ? `${id}-${at}` : undefined}
        aria-autocomplete="list"
        onChange={(e) => {
          setText(e.target.value);
          setAt(0);
          setOpen(true);
          setEarly(false);
        }}
        onFocus={() => {
          onStart();
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setAt((i) => Math.max(0, Math.min(count - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (count) pick(at);
            else setEarly(!reader);
          } else if (e.key === "Escape") setOpen(false);
        }}
      />
      {shown ? (
        <ul className="food-found" id={`${id}-list`} role="listbox" aria-label={t.search}>
          {whole ? (
            <li className="whole" {...option(0)}>
              <strong>{door.tickAll(said.length)}</strong>
              <span>{said.map((f) => f.name).join(", ")}</span>
            </li>
          ) : null}
          {found.map((c, n) => (
            <li key={`${keyOf(c)}:${c.name}`} {...option(whole ? n + 1 : n)} aria-disabled={c.staple || undefined}>
              <FoodPic id={c.food >= 0 ? foods[c.food].id : placeOf(c.id).pic} />
              <span>{c.name}</span>
              {c.staple ? <small>{t.countedOn}</small> : isIn(ticked, c) ? <small>✓</small> : null}
            </li>
          ))}
          {count ? null : <li className="none">{t.noFood(text.trim())}</li>}
        </ul>
      ) : null}
    </div>
  );
}
