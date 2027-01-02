"use client";

/**
 * Cook mode: a panel beside the recipe (a sheet from the bottom on phones) that walks the cook through
 * the steps one at a time, with a kitchen timer, the ingredients one tap away, the screen kept on,
 * and a chat that answers questions about the step on screen, also from a photo of the pan.
 *
 * The panel stays mounted while the page is open, so a running timer keeps going when it is closed.
 * Progress is kept in this browser per recipe and language.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reportActivity } from "@/lib/activity-kinds";
import { COOK_LIMITS, clock, findTimers, stepQuestionKind, type CookChatResponse } from "@/lib/cook";
import { SHOW_EVENT } from "@/lib/cooked-mine";
import { cookDict } from "@/lib/i18n-cook";
import { browserSupabase } from "@/lib/supabase";
import { CloseIcon, Sparkle } from "./KitchenIcons";
import { useRecipeVersion } from "./RecipeVersion";

export type CookLine = { kind: "group"; name: string } | { kind: "item"; amount: string; rest: string };

type ChatItem =
  | { role: "user"; text: string; step: number; image?: string }
  | { role: "assistant"; text: string; step: number }
  | { role: "error"; text: string; logIn?: boolean };

type Timer = {
  /** Length the timer was set to, in seconds. */
  total: number;
  /** When it rings (ms since epoch) while running; null while paused or idle. */
  endsAt: number | null;
  /** Seconds left while paused or idle. */
  left: number;
  /** Step that started it, for the "time's up" message. */
  step: number | null;
};

const IDLE: Timer = { total: 0, endsAt: null, left: 0, step: null };

type WakeLock = { release: () => Promise<void> };
type WakeNavigator = Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLock> } };

const progressKey = (id: string, locale: string) => `fm:cook:${id}:${locale}`;

/** The cook's own version, as the server expects it back. */
function asBase(v: ReturnType<typeof useRecipeVersion>["current"]) {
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

/** Shrinks a photo in the browser to a JPEG data URL small enough to send. */
async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const side = COOK_LIMITS.imageSide;
    const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const q of [0.82, 0.7, 0.55, 0.4]) {
      const data = canvas.toDataURL("image/jpeg", q);
      if (data.length <= COOK_LIMITS.image) return data;
    }
    throw new Error("too big");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** A short kitchen-timer ring made with the Web Audio API (no sound file needed). */
function ring(ctx: AudioContext) {
  const now = ctx.currentTime;
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = i % 2 ? 1046 : 880;
    gain.gain.setValueAtTime(0.0001, now + i * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.35, now + i * 0.22 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.22);
    osc.stop(now + i * 0.22 + 0.2);
  }
}

export function CookMode({
  open,
  onClose,
  onOpen,
  servings,
  lines,
  steps,
}: {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  /** Servings chosen on the page. */
  servings: number;
  /** Ingredient lines as shown on the page, already scaled. */
  lines: CookLine[];
  /** Step texts as shown on the page. */
  steps: string[];
}) {
  const { recipeId, locale, current, aiEnabled, cookedOn, showMine, stamp } = useRecipeVersion();
  const t = cookDict(locale);
  const total = steps.length;

  // ------------------------------------------------------------ progress
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [finished, setFinished] = useState(false);
  const [peek, setPeek] = useState(false);
  const loaded = useRef(false);
  /** When the cooking started (ms since epoch), and how many minutes it had taken when the last step was done. */
  const [began, setBegan] = useState<number | null>(null);
  const [took, setTook] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(progressKey(recipeId, locale)) || "null");
      if (saved?.stamp === stamp && Array.isArray(saved.done)) {
        setStep(Math.min(Math.max(0, Number(saved.step) || 0), total - 1));
        setDone(new Set(saved.done.filter((n: unknown) => typeof n === "number" && n < total)));
        if (saved.done.length && Number.isFinite(saved.began)) setBegan(saved.began);
      }
    } catch {
      /* ignore */
    }
    loaded.current = true;
  }, [recipeId, locale, stamp, total]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(progressKey(recipeId, locale), JSON.stringify({ stamp, step, done: [...done], began, at: Date.now() }));
    } catch {
      /* ignore */
    }
  }, [recipeId, locale, stamp, step, done, began]);

  const scroller = useRef<HTMLDivElement>(null);
  const chatBox = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    if (!open) return;
    reportActivity(recipeId, "cook");
    setBegan((at) => at ?? Date.now());
  }, [open, recipeId]);

  useEffect(() => {
    if (!open || peek || finished) return;
    const el = stepRefs.current[step];
    const box = scroller.current;
    if (!el || !box) return;
    box.scrollTo({ top: Math.max(0, el.offsetTop - 12), behavior: "smooth" });
  }, [step, open, peek, finished]);

  // The chat lies under the last step and is as tall as the sheet, so scrolling down to it opens it.
  const [atChat, setAtChat] = useState(false);
  const onScroll = () => {
    const box = scroller.current;
    const el = chatBox.current;
    if (box && el) setAtChat(el.getBoundingClientRect().top - box.getBoundingClientRect().top < box.clientHeight / 2);
  };
  const toChat = () => {
    const box = scroller.current;
    const el = chatBox.current;
    if (box && el) box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top, behavior: "smooth" });
  };
  const toSteps = () => {
    const el = peek || finished ? null : stepRefs.current[step];
    scroller.current?.scrollTo({ top: el ? Math.max(0, el.offsetTop - 12) : 0, behavior: "smooth" });
  };

  const markDone = () => {
    const next = new Set(done).add(step);
    setDone(next);
    const after = [...Array(total).keys()].find((i) => i > step && !next.has(i)) ?? [...Array(total).keys()].find((i) => !next.has(i));
    if (after === undefined) {
      // A few minutes is someone looking through the steps, and half a day is someone who came back to them later.
      const minutes = began ? Math.round((Date.now() - began) / 60_000) : 0;
      setTook(minutes >= 5 && minutes < 720 ? minutes : null);
      setFinished(true);
    } else setStep(after);
  };

  const back = () => {
    const prev = Math.max(0, step - 1);
    const n = new Set(done);
    n.delete(prev);
    setDone(n);
    setStep(prev);
  };

  const restart = () => {
    setDone(new Set());
    setStep(0);
    setFinished(false);
    setBegan(Date.now());
  };

  /** The form lies on the recipe page (components/cooked), under this panel. */
  const showIt = () => {
    onClose();
    window.dispatchEvent(new CustomEvent(SHOW_EVENT, { detail: { minutes: took } }));
  };

  // ------------------------------------------------------------ screen on
  const [awake, setAwake] = useState(true);
  const lock = useRef<WakeLock | null>(null);
  // Known only in the browser, so set after the first render (the server never shows the button).
  const [canWake, setCanWake] = useState(false);
  useEffect(() => setCanWake("wakeLock" in navigator), []);

  const releaseLock = useCallback(async () => {
    try {
      await lock.current?.release();
    } catch {
      /* ignore */
    }
    lock.current = null;
  }, []);

  const takeLock = useCallback(async () => {
    try {
      const nav = navigator as WakeNavigator;
      if (nav.wakeLock && !lock.current) lock.current = await nav.wakeLock.request("screen");
    } catch {
      /* not allowed right now: cook mode still works */
    }
  }, []);

  useEffect(() => {
    if (open && awake) void takeLock();
    else void releaseLock();
    const again = () => {
      if (document.visibilityState === "visible" && open && awake) {
        lock.current = null;
        void takeLock();
      }
    };
    document.addEventListener("visibilitychange", again);
    return () => document.removeEventListener("visibilitychange", again);
  }, [open, awake, takeLock, releaseLock]);

  useEffect(() => () => void releaseLock(), [releaseLock]);

  // ------------------------------------------------------------ timer
  const [timer, setTimer] = useState<Timer>(IDLE);
  const [now, setNow] = useState(() => Date.now());
  const [alarm, setAlarm] = useState<number | null>(null);
  const audio = useRef<AudioContext | null>(null);

  const unlockAudio = () => {
    try {
      audio.current ??= new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      void audio.current.resume();
    } catch {
      /* no sound on this device */
    }
  };

  const left = timer.endsAt ? Math.max(0, (timer.endsAt - now) / 1000) : timer.left;
  const running = timer.endsAt !== null;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && timer.endsAt! <= now) {
      setAlarm(timer.step ?? -1);
      setTimer({ ...IDLE });
    }
  }, [running, timer, now]);

  // Ring every second and a half until stopped, for at most a minute.
  useEffect(() => {
    if (alarm === null) return;
    let n = 0;
    const play = () => {
      if (audio.current) ring(audio.current);
      try {
        navigator.vibrate?.([300, 150, 300]);
      } catch {
        /* ignore */
      }
    };
    play();
    const id = window.setInterval(() => {
      n += 1;
      if (n > 40) window.clearInterval(id);
      else play();
    }, 1500);
    return () => window.clearInterval(id);
  }, [alarm]);

  const startTimer = (seconds: number, fromStep: number | null) => {
    unlockAudio();
    setAlarm(null);
    const at = Date.now();
    setNow(at);
    setTimer({ total: seconds, endsAt: at + seconds * 1000, left: seconds, step: fromStep });
  };

  const toggleTimer = () => {
    unlockAudio();
    if (running) {
      setTimer({ ...timer, endsAt: null, left });
    } else if (timer.left > 0) {
      const at = Date.now();
      setNow(at);
      setTimer({ ...timer, endsAt: at + timer.left * 1000 });
    } else {
      startTimer(timer.total || 60 * 5, null);
    }
  };

  const nudge = (seconds: number) => {
    if (running) {
      const endsAt = Math.max(Date.now() + 1000, timer.endsAt! + seconds * 1000);
      setTimer({ ...timer, endsAt, total: Math.max(timer.total, Math.round((endsAt - Date.now()) / 1000)) });
    } else {
      const next = Math.max(0, Math.min(24 * 3600, Math.round(timer.left) + seconds));
      setTimer({ ...timer, left: next, total: next });
    }
  };

  const resetTimer = () => setTimer(IDLE);
  const stopAlarm = () => setAlarm(null);

  // ------------------------------------------------------------ chat
  const [chat, setChat] = useState<ChatItem[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);

  // Keep the latest question, with its answer under it, just below the chat's heading.
  useEffect(() => {
    const box = scroller.current;
    const last = [...(chatBox.current?.querySelectorAll(".cook-msg.user, .cook-msg.error") ?? [])].pop();
    if (!chat.length || !box || !last) return;
    const head = chatBox.current?.querySelector<HTMLElement>(".cook-chat-head")?.offsetHeight ?? 0;
    box.scrollTo({ top: box.scrollTop + last.getBoundingClientRect().top - box.getBoundingClientRect().top - head - 8, behavior: "smooth" });
  }, [chat, pending]);

  // A new version of the recipe starts a new conversation.
  useEffect(() => {
    abort.current?.abort();
    setChat([]);
  }, [stamp]);

  const ask = async (text: string, image?: string) => {
    const q = text.trim().slice(0, COOK_LIMITS.question);
    if (!q || pending) return;
    const history = chat.flatMap((m) => (m.role === "error" ? [] : [{ role: m.role, text: m.text }]));
    setChat((c) => [...c, { role: "user", text: q, step, image }]);
    setQuestion("");
    setPending(true);
    const controller = new AbortController();
    abort.current = controller;
    try {
      const session = await browserSupabase()
        ?.auth.getSession()
        .then(({ data }) => data.session)
        .catch(() => null);
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session) headers.Authorization = `Bearer ${session.access_token}`;
      const res = await fetch("/api/cook-chat", {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          recipeId,
          locale,
          step,
          servings,
          question: q,
          history,
          image,
          base: showMine ? asBase(current) : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as CookChatResponse;
      if (!res.ok || !data.ok) {
        const code = ("error" in data ? data.error : undefined) as keyof typeof t.errors | undefined;
        setChat((c) => [...c, { role: "error", text: (code && t.errors[code]) || t.errors.failed, logIn: code === "limitGuest" }]);
        return;
      }
      setChat((c) => [...c, { role: "assistant", text: data.answer, step }]);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setChat((c) => [...c, { role: "error", text: t.errors.network }]);
    } finally {
      if (abort.current === controller) abort.current = null;
      setPending(false);
    }
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = await shrinkPhoto(file);
      await ask(question.trim() || t.questions.photo(step + 1), data);
    } catch {
      setChat((c) => [...c, { role: "error", text: t.errors.photo }]);
    }
  };

  // ------------------------------------------------------------ open / close, keys
  const sheet = useRef<HTMLElement>(null);
  // Nothing of the panel is in the page until it is first opened, so the recipe's text is there only once.
  const [used, setUsed] = useState(false);
  useEffect(() => {
    if (open) setUsed(true);
  }, [open]);
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      root.classList.add("cook-open");
      sheet.current?.focus({ preventScroll: true });
    } else root.classList.remove("cook-open");
    return () => root.classList.remove("cook-open");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === "Escape") {
        if (alarm !== null) stopAlarm();
        else if (atChat) toSteps();
        else onClose();
      } else if (!typing && !peek && !finished && e.key === "ArrowRight") markDone();
      else if (!typing && !peek && !finished && e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const timersByStep = useMemo(() => steps.map((s) => findTimers(s, locale)), [steps, locale]);
  const kindByStep = useMemo(() => steps.map((s) => stepQuestionKind(s, locale)), [steps, locale]);
  const totalMinutes = current.prepMinutes + current.cookMinutes + current.restMinutes;
  const progress = total ? (finished ? 1 : done.size / total) : 0;

  const suggestions = [
    t.questions[kindByStep[step] ?? "swap"],
    ...(kindByStep[step] === "swap" ? [] : [t.questions.swap]),
    t.questions.skip(step + 1),
  ];

  const timerPill = (
    <div className={`cook-timer${running ? " is-running" : ""}${alarm !== null ? " is-ringing" : ""}`}>
      <button type="button" className="cook-timer-nudge" onClick={() => nudge(-60)} aria-label={t.timerMinus} disabled={left < 1}>
        −
      </button>
      <output className="cook-clock" aria-live="off">
        {clock(left)}
      </output>
      <button type="button" className="cook-timer-nudge" onClick={() => nudge(60)} aria-label={t.timerPlus}>
        +
      </button>
      <button type="button" className="cook-timer-go" onClick={toggleTimer} aria-label={running ? t.timerPause : t.timerStart}>
        {running ? <PauseIcon /> : <PlayIcon />}
      </button>
      {timer.total ? (
        <button type="button" className="cook-icon-btn small" onClick={resetTimer} aria-label={t.timerReset}>
          <ResetIcon />
        </button>
      ) : null}
    </div>
  );

  return (
    <>
      {!open && (running || alarm !== null) ? (
        <button type="button" className={`cook-float no-print${alarm !== null ? " is-ringing" : ""}`} onClick={onOpen}>
          <TimerIcon /> {alarm !== null ? t.timesUp : clock(left)}
        </button>
      ) : null}
      {open || used ? (
        <div className={`cook no-print${open ? " is-open" : ""}`} hidden={!open}>
          <div className="cook-backdrop" onClick={onClose} aria-hidden="true" />
          <section ref={sheet} className="cook-sheet" role="dialog" aria-labelledby="cook-title" tabIndex={-1}>
            <span className="cook-grip" aria-hidden="true" />
            <header className="cook-head">
              <div className="cook-head-text">
                <h2 id="cook-title">{current.title}</h2>
                <p className="cook-meta">
                  <span>
                    <TimerIcon size={14} /> {totalMinutes} min
                  </span>
                  <span>{t.servings(servings)}</span>
                </p>
              </div>
              <button
                type="button"
                className="cook-icon-btn"
                aria-pressed={peek}
                aria-label={peek ? t.peekOff : t.peek}
                title={peek ? t.peekOff : t.peek}
                onClick={() => setPeek((p) => !p)}
              >
                <BookIcon />
              </button>
              {canWake ? (
                <button
                  type="button"
                  className="cook-icon-btn"
                  aria-pressed={awake}
                  aria-label={awake ? t.awake : t.awakeOff}
                  title={awake ? t.awake : t.awakeOff}
                  onClick={() => setAwake((a) => !a)}
                >
                  <EyeIcon open={awake} />
                </button>
              ) : null}
              <button type="button" className="cook-icon-btn" aria-label={t.close} title={t.close} onClick={onClose}>
                <CloseIcon size={18} />
              </button>
            </header>

            <div className="cook-bar">
              {timerPill}
              <div className="cook-progress">
                <span>{finished ? t.finishedNote : t.stepOf(step + 1, total)}</span>
                <div className="cook-progress-track" aria-hidden="true">
                  <div style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
              </div>
            </div>

            {alarm !== null ? (
              <div className="cook-alarm" role="alert">
                <TimerIcon size={20} />
                <div>
                  <strong>{t.timesUp}</strong>
                  {alarm >= 0 ? <span>{t.timesUpStep(alarm + 1)}</span> : null}
                </div>
                <button type="button" className="btn small" onClick={stopAlarm}>
                  {t.stopAlarm}
                </button>
              </div>
            ) : null}

            <div ref={scroller} className="cook-scroll" onScroll={onScroll}>
              {peek ? (
                <ul className="cook-ings">
                  {lines.map((l, i) =>
                    l.kind === "group" ? (
                      <li key={i} className="cook-ing-group">
                        {l.name}
                      </li>
                    ) : (
                      <li key={i}>
                        {l.amount ? <span className="amt">{l.amount}</span> : null} {l.rest}
                      </li>
                    ),
                  )}
                </ul>
              ) : finished ? (
                <div className="cook-finished">
                  <span className="cook-finished-mark" aria-hidden="true">
                    ✓
                  </span>
                  <h3>{t.finished}</h3>
                  <p>{t.finishedNote}</p>
                  <div className="cook-finished-actions">
                    {/* The stars are for the recipe as it is written, not for the visitor's own version of it. */}
                    {cookedOn && !showMine ? (
                      <button type="button" className="btn cook-show" onClick={showIt}>
                        {t.showIt}
                      </button>
                    ) : null}
                    <button type="button" className="btn ghost small" onClick={restart}>
                      {t.restart}
                    </button>
                    <button type="button" className={`btn small${cookedOn && !showMine ? " ghost" : ""}`} onClick={onClose}>
                      {t.close}
                    </button>
                  </div>
                </div>
              ) : (
                <ol className="cook-steps">
                  {steps.map((s, i) => {
                    const isCurrent = i === step;
                    const isDone = done.has(i);
                    return (
                      <li
                        key={i}
                        ref={(el) => {
                          stepRefs.current[i] = el;
                        }}
                        className={`cook-step${isCurrent ? " is-current" : ""}${isDone ? " is-done" : ""}`}
                      >
                        <button
                          type="button"
                          className="cook-step-text"
                          onClick={() => setStep(i)}
                          aria-current={isCurrent ? "step" : undefined}
                        >
                          <span className="cook-step-num" aria-hidden="true">
                            {isDone ? "✓" : i + 1}
                          </span>
                          <span className="visually-hidden">{t.stepOf(i + 1, total)}: </span>
                          <span>{s}</span>
                        </button>
                        {isCurrent ? (
                          <div className="cook-step-actions">
                            {timersByStep[i].map((tm) => (
                              <button
                                key={tm.seconds}
                                type="button"
                                className="cook-chip timer"
                                onClick={() => startTimer(tm.seconds, i)}
                              >
                                <TimerIcon size={15} /> {t.timerFor(tm.label)}
                              </button>
                            ))}
                            {aiEnabled ? (
                              <button
                                type="button"
                                className="cook-chip ai"
                                disabled={pending}
                                onClick={() => ask(t.questions[kindByStep[i]])}
                              >
                                <Sparkle size={14} /> {t.questions[kindByStep[i]]}
                              </button>
                            ) : null}
                            <div className="cook-step-nav">
                              {i > 0 ? (
                                <button type="button" className="cook-chip plain" onClick={back}>
                                  ‹ {t.back}
                                </button>
                              ) : null}
                              <button type="button" className="cook-chip done" onClick={markDone}>
                                ✓ {t.done}
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              )}
              {aiEnabled ? (
                <section ref={chatBox} className="cook-chat" aria-label={t.askStep(step + 1)}>
                  <div className="cook-chat-head">
                    <span className="cook-step-num small" aria-hidden="true">
                      {step + 1}
                    </span>
                    <button type="button" className="cook-chat-title" onClick={atChat ? toSteps : toChat}>
                      <strong>{t.askStep(step + 1)}</strong>
                      <span>{steps[step]}</span>
                    </button>
                    {chat.length ? (
                      <button type="button" className="linklike" onClick={() => setChat([])} disabled={pending}>
                        {t.clear}
                      </button>
                    ) : null}
                    <button type="button" className="cook-icon-btn small" aria-label={atChat ? t.minimize : t.askStep(step + 1)} onClick={atChat ? toSteps : toChat}>
                      <Chevron up={atChat} />
                    </button>
                  </div>
                  <div className="cook-chat-body" aria-live="polite">
                    {chat.map((m, i) =>
                      m.role === "error" ? (
                        <p key={i} className="cook-msg error" role="alert">
                          {m.text}
                          {m.logIn ? (
                            <>
                              {" "}
                              <a href={`/${locale}/studio`} rel="nofollow">
                                {t.logIn}
                              </a>
                            </>
                          ) : null}
                        </p>
                      ) : (
                        <div key={i} className={`cook-msg ${m.role}`}>
                          {m.role === "user" && m.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={m.image} alt={t.photoAlt} />
                          ) : null}
                          {m.role === "assistant" ? <Sparkle size={14} className="cook-msg-mark" /> : null}
                          <Answer text={m.text} />
                        </div>
                      ),
                    )}
                    {pending ? (
                      <p className="cook-msg assistant thinking">
                        <Sparkle size={14} className="cook-msg-mark" /> {t.thinking}
                      </p>
                    ) : null}
                    {!pending ? (
                      <div className="cook-suggest">
                        {suggestions.map((s) => (
                          <button key={s} type="button" className="cook-chip ai" onClick={() => ask(s)}>
                            {s}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    <small className="cook-chat-note">{t.disclaimer}</small>
                  </div>
                </section>
              ) : null}
            </div>

            {aiEnabled ? (
              <form
                className="cook-ask"
                onSubmit={(e) => {
                  e.preventDefault();
                  void ask(question);
                }}
              >
                <button
                  type="button"
                  className="cook-ask-photo"
                  aria-label={t.photo}
                  title={t.photo}
                  disabled={pending}
                  onClick={() => photoInput.current?.click()}
                >
                  <CameraIcon />
                </button>
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  hidden
                  onChange={(e) => {
                    void onPhoto(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <input
                  ref={input}
                  type="text"
                  value={question}
                  maxLength={COOK_LIMITS.question}
                  placeholder={t.askPlaceholder}
                  aria-label={t.askStep(step + 1)}
                  enterKeyHint="send"
                  onFocus={toChat}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <button type="submit" className="cook-ask-send" aria-label={t.send} disabled={!question.trim() || pending}>
                  <SendIcon />
                </button>
              </form>
            ) : null}
          </section>
        </div>
      ) : null}
    </>
  );
}

/** An answer: paragraphs and "- " lists, as plain text. A list may follow a line of text in the same paragraph. */
function Answer({ text }: { text: string }) {
  const isItem = (r: string) => /^\s*[-•*]\s+/.test(r);
  const parts: ({ kind: "p"; text: string } | { kind: "ul"; items: string[] })[] = [];
  for (const block of text.split(/\n{2,}/)) {
    let para: string[] = [];
    const flush = () => {
      if (para.length) parts.push({ kind: "p", text: para.join(" ") });
      para = [];
    };
    for (const row of block.split("\n").filter((r) => r.trim())) {
      if (isItem(row)) {
        flush();
        const last = parts[parts.length - 1];
        const item = row.replace(/^\s*[-•*]\s+/, "");
        if (last?.kind === "ul") last.items.push(item);
        else parts.push({ kind: "ul", items: [item] });
      } else {
        para.push(row.trim());
      }
    }
    flush();
  }
  return (
    <div className="cook-answer">
      {parts.map((p, i) =>
        p.kind === "ul" ? (
          <ul key={i}>
            {p.items.map((it, j) => (
              <li key={j}>{it}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{p.text}</p>
        ),
      )}
    </div>
  );
}

// ------------------------------------------------------------------ icons

const icon = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
  focusable: false,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

function TimerIcon({ size = 18 }: { size?: number }) {
  return (
    <svg {...icon(size)}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2M9.5 2.5h5" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg {...icon(18)} fill="currentColor" stroke="none">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg {...icon(18)} fill="currentColor" stroke="none">
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
    </svg>
  );
}
function ResetIcon() {
  return (
    <svg {...icon(16)}>
      <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg {...icon(18)}>
      <path d="M12 6.5C10 5 7.5 4.5 4 4.5v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-14c-3.5 0-6 .5-8 2Zm0 0v14" />
    </svg>
  );
}
function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg {...icon(18)}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      {open ? null : <path d="M4 4l16 16" />}
    </svg>
  );
}
function CameraIcon() {
  return (
    <svg {...icon(20)}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}
function SendIcon() {
  return (
    <svg {...icon(18)}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}
function Chevron({ up }: { up: boolean }) {
  return (
    <svg {...icon(18)}>
      <path d={up ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
    </svg>
  );
}
