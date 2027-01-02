"use client";

/**
 * The fridge door with its two magnets. What is said to the microphone is written on a note, and what the camera takes
 * hangs there as a photo with the foods pointed out. Both tick the shelves as they go, so the map lights up meanwhile.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { asName, isIn, keyOf, type Find, type Ticked } from "@/lib/fridge";
import { fridgeDoorDict, type FridgeDoorDict } from "@/lib/i18n-fridge-door";
import type { Locale } from "@/lib/i18n";
import type { Kitchen } from "@/lib/kitchen/cook";
import { foodIndex, foods } from "@/lib/kitchen/foods";
import type { Heard, Reader } from "@/lib/kitchen/words";
import { canListen, listen, type Listener, type ListenState } from "@/lib/listen";
import { FridgePhoto } from "./FridgePhoto";
import { usePhotos } from "./usePhotos";
import "./door.css";

/** The shelves as they are right now. */
export type Shelves = {
  /** Foods of the visitor's own. What the example shows does not count. */
  has: (f: Find) => boolean;
  put: (add: Find[], take?: Find[]) => void;
};

/** An iPhone that did not hear anything hears again after a minute or two. Until then the keyboard opens at once. */
const DEAF_FOR = 120_000;

const hasTouchKeyboard = () => matchMedia("(pointer: coarse)").matches;

export function FridgeDoor({
  locale,
  kitchen,
  ticked,
  shelves,
  reader,
  needReader,
  children,
}: {
  locale: Locale;
  kitchen: Kitchen | null;
  ticked: Ticked;
  shelves: Shelves;
  reader: Reader | null;
  needReader: () => void;
  /** The search field. The note takes its place. */
  children: React.ReactNode;
}) {
  const t = fridgeDoorDict(locale);
  const magnets = useRef<HTMLDivElement>(null);
  const prints = useRef<HTMLUListElement>(null);
  const mic = useRef<HTMLButtonElement>(null);
  const camera = useRef<HTMLButtonElement>(null);
  const file = useRef<HTMLInputElement>(null);

  /** On a small screen: what is going on belongs at the top, or right under the map when that stays there. */
  const show = (what: React.RefObject<HTMLElement | null>) => {
    if (!matchMedia("(max-width: 1060px)").matches) return;
    requestAnimationFrame(() => what.current?.scrollIntoView({ block: "start" }));
  };

  /* ---------- The note ---------- */
  const [note, setNote] = useState<string | null>(null);
  const [state, setState] = useState<ListenState>("off");
  const listener = useRef<Listener | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const deafAt = useRef(-DEAF_FOR);

  const heard = useMemo(() => (note && reader ? reader(note) : []), [note, reader]);
  const count = useFollow(heard, note, locale, shelves);
  const listening = state === "asking" || state === "listening" || state === "silent";

  const write = () => {
    needReader();
    listener.current?.drop();
    // The keyboard only opens when the field gets the cursor before the tap is over.
    flushSync(() => {
      setNote((now) => now ?? "");
      setState("unable");
    });
    field.current?.focus();
  };

  const talk = () => {
    const phone = hasTouchKeyboard();
    if (!canListen() || performance.now() - deafAt.current < DEAF_FOR || (phone && state === "silent")) return write();
    if (listening) {
      listener.current?.stop();
      // The last words may still come.
      setState("off");
      return;
    }
    needReader();
    const before = note?.trim().replace(/[.,;]+$/, "") ?? "";
    let words = false;
    let trouble = false;
    setNote(before);
    listener.current = listen({
      locale,
      onText: (said) => {
        words = true;
        setNote(before ? `${before}, ${said}` : said);
      },
      onState: (next) => {
        trouble ||= next === "silent" || next === "denied" || next === "unable";
        const inVain = trouble && !words && next !== "asking" && next !== "listening" && next !== "silent";
        setState(inVain && phone && next === "off" ? "unable" : next);
        if (!inVain) return;
        if (phone) deafAt.current = performance.now();
        else field.current?.focus();
      },
    });
    show(magnets);
  };

  const close = () => {
    listener.current?.drop();
    setNote(null);
    setState("off");
  };
  useEffect(() => () => listener.current?.drop(), []);

  /* ---------- Photos ---------- */
  const names = useMemo(() => {
    const shortest = new Map(kitchen?.unused.map((i) => [i.id, i.name]));
    for (const i of kitchen?.items ?? []) {
      if (i.id && i.food < 0 && !i.staple && i.name.length < (shortest.get(i.id)?.length ?? Infinity)) shortest.set(i.id, i.name);
    }
    return shortest;
  }, [kitchen]);
  /** Null for what is not on the shelves when the recipes are not here yet. */
  const findOf = useCallback(
    (id: string): Find | null => {
      const food = foodIndex.get(id);
      if (food !== undefined) return { food, id: "", name: foods[food].name[locale] };
      const name = names.get(id);
      return name ? { food: -1, id, name: asName(name) } : null;
    },
    [names, locale],
  );
  const photos = usePhotos(findOf, shelves.put);

  return (
    <>
      <div className="door-magnets" ref={magnets}>
        <button type="button" className={`magnet mic ${state}`} aria-pressed={listening} onClick={talk} ref={mic}>
          <span className="magnet-dot">
            <MicIcon />
          </span>
          <span>
            <b>{t.say[0]}</b> <b>{t.say[1]}</b>
          </span>
        </button>
        <button
          type="button"
          ref={camera}
          className="magnet camera"
          onClick={() => {
            const input = file.current!;
            // A newer Android shows only its gallery for plain images. This way it offers the camera too.
            input.accept = /Android/.test(navigator.userAgent) ? "image/*;capture=camera" : "image/*";
            input.click();
          }}
        >
          <span className="magnet-dot">
            <CameraIcon />
          </span>
          <span>
            <b>{t.show[0]}</b> <b>{t.show[1]}</b>
          </span>
        </button>
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const photo = e.target.files?.[0];
            e.target.value = "";
            if (!photo) return;
            close();
            photos.add(photo);
            // The new one hangs first.
            requestAnimationFrame(() => prints.current?.scrollTo({ left: 0, behavior: "instant" }));
            show(prints);
          }}
        />
      </div>

      {note !== null ? (
        <Note
          t={t}
          text={note}
          heard={heard}
          count={count}
          state={state}
          field={field}
          onWrite={write}
          onText={setNote}
          onFocus={() => listener.current?.drop()}
          onDone={() => {
            close();
            show(magnets);
            mic.current?.focus({ preventScroll: true });
          }}
        />
      ) : null}

      {photos.shots.length ? (
        <ul className="door-photos" ref={prints}>
          {photos.shots.map((shot) => (
            <li key={shot.key}>
              <FridgePhoto
                shot={shot}
                foods={shot.spotted.flatMap(({ id, x, y }) => {
                  const find = findOf(id);
                  return find ? [{ ...find, x, y, on: isIn(ticked, find) }] : [];
                })}
                t={t}
                locale={locale}
                onToggle={(f) => (f.on ? shelves.put([], [f]) : shelves.put([f]))}
                onAgain={() => photos.again(shot.key)}
                onRemove={() => {
                  photos.remove(shot.key);
                  camera.current?.focus({ preventScroll: true });
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {note === null ? children : null}
    </>
  );
}

/**
 * Keeps the shelves in step with the note: what it says goes in, comes out again when the words change, and "no milk"
 * takes the milk out. Something that the visitor has taken out by hand stays out. Returns how many foods it has found.
 */
function useFollow(heard: Heard[], note: string | null, locale: Locale, { has, put }: Shelves): number {
  const { want, not } = useMemo(() => {
    const want = new Map<string, Find>();
    const not = new Map<string, Find>();
    for (const h of heard) {
      if (h.kind !== "ticked") continue;
      const key = keyOf(h);
      // The last mention counts.
      (h.no ? want : not).delete(key);
      (h.no ? not : want).set(key, { food: h.food, id: h.id, name: h.food >= 0 ? foods[h.food].name[locale] : asName(note!.slice(h.from, h.to)) });
    }
    return { want, not };
  }, [heard, note, locale]);

  /** What the note has put in and taken out. Null: the visitor had done that already. */
  const inside = useRef(new Map<string, Find | null>());
  const outside = useRef(new Map<string, Find | null>());
  const open = note !== null;

  useEffect(() => {
    if (!open) {
      inside.current.clear();
      outside.current.clear();
      return;
    }
    const add: Find[] = [];
    const take: Find[] = [];
    for (const [key, ours] of inside.current) {
      if (want.has(key)) continue;
      inside.current.delete(key);
      if (ours && has(ours)) take.push(ours);
    }
    for (const [key, ours] of outside.current) {
      if (not.has(key)) continue;
      outside.current.delete(key);
      if (!ours || has(ours)) continue;
      add.push(ours);
      // "No eggs" became "eggs": they are the visitor's again, not the note's.
      if (want.has(key)) inside.current.set(key, null);
    }
    for (const [key, find] of want) {
      if (inside.current.has(key)) continue;
      const missing = !has(find);
      inside.current.set(key, missing ? find : null);
      if (missing) add.push(find);
    }
    for (const [key, find] of not) {
      if (outside.current.has(key)) continue;
      const theirs = has(find) && !take.some((f) => keyOf(f) === key);
      outside.current.set(key, theirs ? find : null);
      if (theirs) take.push(find);
    }
    if (add.length || take.length) put(add, take);
  }, [want, not, open, has, put]);

  return want.size;
}

function Note({
  t,
  text,
  heard,
  count,
  state,
  field,
  onWrite,
  onText,
  onFocus,
  onDone,
}: {
  t: FridgeDoorDict;
  text: string;
  heard: Heard[];
  count: number;
  state: ListenState;
  field: React.RefObject<HTMLTextAreaElement | null>;
  onWrite: () => void;
  onText: (text: string) => void;
  onFocus: () => void;
  onDone: () => void;
}) {
  const [touch, setTouch] = useState(false);
  useLayoutEffect(() => setTouch(hasTouchKeyboard()), []);
  const instead = touch ? t.note.dictate : t.note.write;
  const message =
    state === "asking"
      ? t.note.asking
      : count
        ? <strong>{t.found(count)}</strong>
        : state === "listening"
          ? t.note.listening
          : state === "off"
            ? t.note.more
            : state === "unable" && touch
              ? instead
              : `${t.note[state]} ${instead}`;

  return (
    <div
      className={`door-note ${state}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") onDone();
      }}
    >
      <div className="note-text">
        {/* The marks behind the words. */}
        <div className="note-ink" aria-hidden="true">
          {marked(text, heard)}
          {"\u200b"}
        </div>
        <textarea
          ref={field}
          value={text}
          rows={2}
          aria-label={t.note.field}
          placeholder={t.note.example}
          spellCheck={false}
          onChange={(e) => onText(e.target.value)}
          onFocus={onFocus}
        />
      </div>
      <div className="note-foot">
        <p role="status">{message}</p>
        {touch && !text && (state === "silent" || state === "denied" || state === "unable") ? (
          <button type="button" className="note-keyboard" onClick={onWrite}>
            {t.note.keyboard}
          </button>
        ) : null}
        <button type="button" className="note-done" onClick={onDone}>
          {t.note.done}
        </button>
      </div>
    </div>
  );
}

function marked(text: string, heard: Heard[]): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const h of heard) {
    out.push(
      text.slice(at, h.from),
      <mark key={h.from} className={h.no ? "no" : h.kind}>
        {text.slice(h.from, h.to)}
      </mark>,
    );
    at = h.to;
  }
  out.push(text.slice(at));
  return out;
}

const icon = {
  viewBox: "0 0 24 24",
  width: 26,
  height: 26,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function MicIcon() {
  return (
    <svg {...icon}>
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg {...icon}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2L9 5h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}
