"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LOGO_PATH } from "@/components/Logo";
import { Pic } from "@/components/Pic";
import { showToast } from "@/components/ShopBits";
import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import { matchDict } from "@/lib/i18n-match";
import { readKitchen, type Dish, type Kitchen, type KitchenData } from "@/lib/kitchen/cook";
import { ANY, DECK, NO_ANSWERS, codeOf, deckData, pickDeck, readMatch, writeMatch, type Answers, type DeckWish } from "@/lib/kitchen/match";
import { FoodPic } from "./FoodPic";
import { useKitchenData } from "./useKitchen";
import "./tools.css";
import "./match.css";

const STORE = "fm:match";
/** An unfinished game is there when you come back from sending the link, but not the next evening. */
const KEEP_HOURS = 12;

type Game = {
  deck: KitchenData;
  /** What one or two people have said so far. */
  answers: Answers[];
  /** Whose turn it is. */
  who: 0 | 1;
  /** share: the first one is done. hand: the phone changes hands. */
  stage: "swipe" | "share" | "hand" | "result";
  /** The second one came by a link and not by getting the phone. */
  invited: boolean;
};

const newGame = (deck: KitchenData): Game => ({ deck, answers: [NO_ANSWERS], who: 0, stage: "swipe", invited: false });

function readStored(): Game | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? "null") as (Game & { at: number }) | null;
    if (!raw || Date.now() - raw.at > KEEP_HOURS * 3_600_000) return null;
    const fine = readKitchen(raw.deck).dishes.length === DECK && raw.answers.every((a) => a.length === DECK) && ["swipe", "share", "hand", "result"].includes(raw.stage);
    return fine && raw.answers[raw.who] ? { deck: raw.deck, answers: raw.answers, who: raw.who, stage: raw.stage, invited: Boolean(raw.invited) } : null;
  } catch {
    return null;
  }
}

/** Falls over the page at a match: what, where from, how big, when. */
const RAIN: [string, number, number, number][] = [
  ["lemon", 6, 60, 0],
  ["prawns", 20, 58, 0.5],
  ["avocado", 34, 56, 0.15],
  ["garlic", 48, 52, 0.7],
  ["broccoli", 62, 58, 0.3],
  ["eggs", 76, 50, 0.9],
  ["aubergine", 88, 64, 0.1],
  ["lime", 12, 46, 1.1],
  ["carrot", 41, 58, 1.25],
  ["mushroom", 69, 52, 1.05],
  ["onion", 94, 52, 0.65],
  ["basil", 28, 50, 1.5],
  ["corn", 55, 54, 1.6],
  ["cheese", 82, 56, 1.4],
];

/** Lie on the table around the cards. */
const AROUND: [string, string][] = [
  ["tomato", "a"],
  ["lemon", "b"],
  ["chilli", "c"],
  ["garlic", "d"],
  ["aubergine", "e"],
  ["lime", "f"],
];

export function Match({ locale, start }: { locale: Locale; start: KitchenData }) {
  const t = matchDict(locale);
  const recipesPath = sectionPath(locale, "recipes");
  const time = getDict(locale).recipe.minutes;

  const [game, setGame] = useState<Game>(() => newGame(start));
  const [wish, setWish] = useState<DeckWish>(ANY);
  const [matched, setMatched] = useState<Dish | null>(null);
  const [notice, setNotice] = useState("");
  /** A link waits for the dishes to arrive. */
  const [loading, setLoading] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touched = useRef(false);

  const deck = useMemo(() => readKitchen(game.deck).dishes, [game.deck]);
  const mine = game.answers[game.who] ?? NO_ANSWERS;
  const at = mine.indexOf(null);

  /* All dishes, for a link that someone sent and for other decks. */
  const [wanted, setWanted] = useState(false);
  const data = useKitchenData(locale, wanted);
  const waiting = useRef<((kitchen: Kitchen, data: KitchenData) => void) | null>(null);
  useEffect(() => {
    if (!data || !waiting.current) return;
    const fn = waiting.current;
    waiting.current = null;
    fn(readKitchen(data), data);
  }, [data]);
  const withKitchen = useCallback(
    (fn: (kitchen: Kitchen, data: KitchenData) => void) => {
      if (data) return fn(readKitchen(data), data);
      waiting.current = fn;
      setWanted(true);
    },
    [data],
  );

  const change = useCallback((next: (now: Game) => Game) => {
    touched.current = true;
    setGame(next);
  }, []);

  const shuffle = (w: DeckWish = wish) => {
    setLoading(true);
    withKitchen((kitchen, d) => {
      const other = pickDeck(kitchen.dishes, w, String(Math.random()), new Set(deck.map((x) => x.id)));
      setLoading(false);
      setNotice(other ? "" : t.tooFew);
      if (!other) return;
      setWish(w);
      change(() => newGame(deckData(d, other.map((x) => x.id))));
      scene.current?.scrollIntoView({ block: "start" });
    });
  };

  useEffect(() => {
    const open = () => {
      const link = readMatch(location.hash.slice(1));
      if (!link) return false;
      history.replaceState(history.state, "", location.pathname + location.search);
      setLoading(true);
      setMatched(null);
      withKitchen((kitchen, d) => {
        const byCode = new Map(kitchen.dishes.map((x) => [codeOf(x.id), x.id]));
        const ids = link.codes.flatMap((c) => byCode.get(c) ?? []);
        setLoading(false);
        if (ids.length !== DECK) {
          const other = pickDeck(kitchen.dishes, ANY, String(Math.random()));
          setNotice(t.expired);
          if (other) change(() => newGame(deckData(d, other.map((x) => x.id))));
          return;
        }
        const both = link.answers.length === 2;
        change(() => ({ deck: deckData(d, ids), answers: both ? link.answers : [link.answers[0], NO_ANSWERS], who: 1, stage: both ? "result" : "swipe", invited: true }));
      });
      return true;
    };
    if (!open()) {
      const stored = readStored();
      if (stored) setGame(stored);
    }
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
    // Only when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!touched.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ ...game, at: Date.now() }));
    } catch {
      // Private browsing: the game works, it is just not remembered.
    }
  }, [game]);

  useEffect(() => {
    if (matched) dialog.current?.showModal();
  }, [matched]);

  const vote = useCallback(
    (yes: boolean) => {
      if (at < 0 || game.stage !== "swipe") return;
      navigator.vibrate?.(8);
      if (yes && game.who === 1 && game.answers[0][at]) setMatched(deck[at]);
      change((now) => {
        const answers = now.answers.map((a, i) => (i === now.who ? a.map((x, j) => (j === at ? yes : x)) : a));
        return { ...now, answers, stage: at === DECK - 1 ? (now.who === 0 ? "share" : "result") : now.stage };
      });
    },
    [at, change, deck, game],
  );
  const undo = () =>
    change((now) => {
      const last = at < 0 ? DECK - 1 : at - 1;
      return { ...now, stage: "swipe", answers: now.answers.map((a, i) => (i === now.who ? a.map((x, j) => (j === last ? null : x)) : a)) };
    });

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (matched || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest?.("input, textarea, [role=combobox]")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const box = scene.current?.getBoundingClientRect();
        if (!box || box.bottom < 200) return;
        e.preventDefault();
        vote(e.key === "ArrowRight");
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [vote, matched]);

  /* ---------- Dragging ---------- */
  const drag = useRef<{ x: number; y: number; time: number } | null>(null);
  const grab = (e: React.PointerEvent<HTMLLIElement>) => {
    if (e.button) return;
    drag.current = { x: e.clientX, y: e.clientY, time: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("held");
  };
  const pull = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    const s = e.currentTarget.style;
    s.transform = `translate(${dx}px, ${dy * 0.35}px) rotate(${dx * 0.055}deg)`;
    s.setProperty("--yes", String(Math.min(1, Math.max(0, (dx - 15) / 75))));
    s.setProperty("--no", String(Math.min(1, Math.max(0, (-dx - 15) / 75))));
  };
  const drop = (e: React.PointerEvent<HTMLLIElement>) => {
    const from = drag.current;
    if (!from) return;
    drag.current = null;
    const el = e.currentTarget;
    const dx = e.clientX - from.x;
    const fast = Math.abs(dx) / Math.max(1, e.timeStamp - from.time) > 0.55;
    el.classList.remove("held");
    el.style.transform = "";
    el.style.removeProperty("--yes");
    el.style.removeProperty("--no");
    if (e.type === "pointerup" && (Math.abs(dx) > 95 || (fast && Math.abs(dx) > 28))) vote(dx > 0);
  };

  const send = async (answers: Answers[], message: string) => {
    // The short address opens the page in the receiver's own language.
    const url = `${location.origin}/match#${writeMatch(deck.map((d) => d.id), answers)}`;
    if (navigator.share) {
      await navigator.share({ text: message, url }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(url).then(
      () => showToast({ text: t.share.copied }),
      () => {},
    );
  };

  const first = game.answers[0];
  const liked = deck.filter((_, i) => first[i]);
  const matches = game.answers.length === 2 ? deck.filter((_, i) => first[i] && game.answers[1][i]) : [];
  const halfway = game.answers.length === 2 ? deck.filter((_, i) => first[i] || game.answers[1][i]) : [];
  const over = at < 0 || at === DECK;

  const small = (d: Dish) => (
    <li key={d.id}>
      <Link href={`${recipesPath}/${d.slug}`} className="match-dish">
        <span>{d.image ? <Pic src={d.image} alt="" sizes="96px" /> : <FoodPic id="jar" />}</span>
        <span>
          <strong>{d.title}</strong>
          <small>
            {d.place?.name} · {time(d.minutes)}
          </small>
        </span>
      </Link>
    </li>
  );

  return (
    <section className="match" ref={scene}>
      {AROUND.map(([id, where]) => (
        <span key={id} className={`match-around ${where}`} aria-hidden="true">
          <FoodPic id={id} />
        </span>
      ))}
      <div className="wrap match-grid">
        <header className="match-head">
          <h1>{t.title}</h1>
          {!loading && game.invited && game.stage === "swipe" ? <p className="match-notice">{t.second}</p> : <p>{t.intro}</p>}
        </header>

        <div className="match-table">
          {notice ? (
            <p className="match-notice" role="status">
              {notice}
            </p>
          ) : null}

          {loading ? (
            <div className="match-deck">
              <div className="match-card wait" role="status">
                {t.loading}
              </div>
            </div>
          ) : game.stage === "swipe" ? (
            <>
              <ol className="match-deck">
                {deck.map((d, i) => {
                  const pos = i - at;
                  if (pos < -1 || pos > 3) return null;
                  const state = pos < 0 ? `gone ${mine[i] ? "yes" : "no"}` : `at-${pos}`;
                  return (
                    <li
                      key={d.id}
                      className={`match-card ${state}`}
                      aria-hidden={pos !== 0 || undefined}
                      {...(pos === 0 ? { onPointerDown: grab, onPointerMove: pull, onPointerUp: drop, onPointerCancel: drop } : {})}
                    >
                      <span className="match-pic">
                        {d.image ? <Pic src={d.image} alt={pos === 0 ? d.title : ""} sizes="(max-width: 700px) 270px, 420px" priority={i < 2} /> : <FoodPic id="jar" />}
                      </span>
                      <span className="match-stamp yes" aria-hidden="true">
                        {t.stampYes}
                      </span>
                      <span className="match-stamp no" aria-hidden="true">
                        {t.stampNo}
                      </span>
                      <small>
                        {d.place?.name} · {time(d.minutes)}
                      </small>
                      <strong>{d.title}</strong>
                    </li>
                  );
                })}
              </ol>
              <div className="match-buttons">
                <button type="button" className="match-no" onClick={() => vote(false)} aria-label={deck[at] ? t.noTo(deck[at].title) : t.no}>
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true" focusable="false">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
                <button type="button" className="match-undo" onClick={undo} disabled={at <= 0}>
                  {t.undo}
                </button>
                <button type="button" className="match-yes" onClick={() => vote(true)} aria-label={deck[at] ? t.yesTo(deck[at].title) : t.yes}>
                  <Fork />
                </button>
              </div>
              <div className="match-steps" role="img" aria-label={t.progress(Math.min(at + 1, DECK), DECK)}>
                {mine.map((a, i) => (
                  <i key={i} className={a === null ? (i === at ? "now" : undefined) : a ? "yes" : "no"} />
                ))}
              </div>
            </>
          ) : (
            <div className="match-panel" key={game.stage}>
              {game.stage === "share" ? (
                liked.length ? (
                  <>
                    <div className="match-fan" aria-hidden="true">
                      {liked.slice(0, 5).map((d) => (
                        <span key={d.id}>{d.image ? <Pic src={d.image} alt="" sizes="96px" /> : <FoodPic id="jar" />}</span>
                      ))}
                    </div>
                    <h2>{t.share.title(liked.length)}</h2>
                    <p>{t.share.text}</p>
                    <button type="button" className="btn" onClick={() => send([first], t.share.message)}>
                      {t.share.send}
                    </button>
                    <button type="button" className="match-plain" onClick={() => change((now) => ({ ...now, stage: "hand" }))}>
                      {t.share.pass}
                    </button>
                    <button type="button" className="match-plain" onClick={undo}>
                      {t.undo}
                    </button>
                  </>
                ) : (
                  <>
                    <h2>{t.share.none}</h2>
                    <button type="button" className="btn" onClick={() => shuffle()}>
                      {t.shuffle}
                    </button>
                  </>
                )
              ) : game.stage === "hand" ? (
                <>
                  <div className="match-hand" aria-hidden="true">
                    <Fork />
                    <Fork />
                  </div>
                  <h2>{t.hand.title}</h2>
                  <p>{t.hand.text}</p>
                  <button type="button" className="btn" onClick={() => change((now) => ({ ...now, answers: [now.answers[0], NO_ANSWERS], who: 1, stage: "swipe", invited: false }))}>
                    {t.hand.start}
                  </button>
                </>
              ) : (
                <>
                  <h2>{matches.length ? t.result.title(matches.length) : t.result.none}</h2>
                  <p>{matches.length ? t.result.text : halfway.length ? t.result.noneText : t.result.noneAtAll}</p>
                  <ul className="match-list">{(matches.length ? matches : halfway.slice(0, 5)).map(small)}</ul>
                  {game.invited ? (
                    <button type="button" className="btn" onClick={() => send(game.answers, matches.length ? t.result.message : t.result.none)}>
                      {t.result.back}
                    </button>
                  ) : null}
                  <button type="button" className={game.invited ? "match-plain" : "btn"} onClick={() => shuffle()}>
                    {t.result.again}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="match-wishes" role="group" aria-label={t.wishLabel}>
          {(["vegetarian", "quick"] as const).map((w) => (
            <button key={w} type="button" className="chip" aria-pressed={wish[w]} onClick={() => shuffle({ ...wish, [w]: !wish[w] })}>
              {t.wishes[w]}
            </button>
          ))}
          <button type="button" className="chip" onClick={() => shuffle()}>
            {t.shuffle}
          </button>
        </div>
      </div>

      <dialog className="match-made" ref={dialog} aria-labelledby="match-made" onClose={() => setMatched(null)}>
        {matched ? (
          <>
            <div className="match-rain" aria-hidden="true">
              {RAIN.map(([id, left, size, delay]) => (
                <span key={id} style={{ left: `${left}%`, width: size, height: size, animationDelay: `${delay}s` }}>
                  <FoodPic id={id} />
                </span>
              ))}
            </div>
            <div className="match-clink" aria-hidden="true">
              <Fork />
              <Fork />
            </div>
            <h2 id="match-made">{t.match.title}</h2>
            <div className="match-plate">{matched.image ? <Pic src={matched.image} alt="" sizes="(max-width: 700px) 270px, 320px" /> : <FoodPic id="jar" />}</div>
            <p>
              {t.match.text} <strong>{matched.title}</strong>
            </p>
            <Link href={`${recipesPath}/${matched.slug}`} className="btn">
              {t.match.cook}
            </Link>
            <button type="button" className="match-plain" onClick={() => dialog.current?.close()}>
              {over ? t.match.see : t.match.more}
            </button>
          </>
        ) : null}
      </dialog>
    </section>
  );
}

/** The fork from the logo. */
function Fork() {
  return (
    <svg viewBox="170 100 910 1060" className="fork" aria-hidden="true" focusable="false">
      <path d={LOGO_PATH} />
    </svg>
  );
}
