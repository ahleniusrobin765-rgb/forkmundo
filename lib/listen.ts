/**
 * The browser's own speech recognition (in the browser only), with its habits handled in one place:
 *
 * - Android ends by itself after every pause, and gives the whole sentence again with each new word.
 * - An iPhone listens well the first time and can be deaf the next: it says that it has started and then nothing more
 *   comes (bugs.webkit.org/show_bug.cgi?id=321436). That is why silence is reported, so that the page can offer the
 *   microphone on the keyboard instead, and why it is not started again by itself there.
 * - Some browsers have the function but no service behind it, and say so only when it is started.
 *
 * The sound never passes through Forkmundo: the browser turns it into text.
 */
import type { Locale } from "./i18n";

type Results = ArrayLike<ArrayLike<{ transcript: string }>>;
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((e: { results: Results }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

/**
 * asking: waits for a yes to the microphone. listening: it is on. silent: it is on, but nothing has been heard yet.
 * off: done. denied: the visitor or the device says no. unable: this browser cannot.
 */
export type ListenState = "asking" | "listening" | "silent" | "off" | "denied" | "unable";

export type Listener = {
  /** Done talking. The last words may still be put right. */
  stop(): void;
  /** Stop at once: the text belongs to somebody else now. */
  drop(): void;
};

/** Nothing heard this long after the start: something may be wrong. */
const DEAF = 6_000;
/** Long enough to open a drawer and look. */
const PATIENCE = 12_000;

/** What both Apple and Google can listen to. Not "en-SE", which is what an English iPhone in Sweden calls itself. */
const SPOKEN: Record<Locale, string[]> = {
  en: ["en-US", "en-GB", "en-AU", "en-CA", "en-IE", "en-IN", "en-NZ", "en-PH", "en-SG", "en-ZA"],
  es: ["es-ES", "es-MX", "es-US", "es-CL", "es-CO"],
  fr: ["fr-FR", "fr-BE", "fr-CA", "fr-CH"],
  de: ["de-DE", "de-AT", "de-CH"],
};

const getRecognition = (): (new () => Recognition) | undefined => {
  const w = window as unknown as Record<"SpeechRecognition" | "webkitSpeechRecognition", (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const canListen = (): boolean => Boolean(getRecognition());

/** An iPad says that it is a Mac, but no Mac has a touch screen. */
const isApplePhone = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);

function textOf(results: Results): string {
  let text = "";
  for (let i = 0; i < results.length; i++) {
    const said = results[i][0]?.transcript.trim();
    if (!said) continue;
    text = said.toLowerCase().startsWith(text.toLowerCase()) ? said : `${text} ${said}`;
  }
  return text;
}

let running: Listener | null = null;

/**
 * Starts to listen. Call it directly in the tap: the browser asks for the microphone only then.
 * `onText` gets everything that has been said so far, every time it changes.
 */
export function listen({ locale, onText, onState }: { locale: Locale; onText: (text: string) => void; onState: (state: ListenState) => void }): Listener {
  running?.drop();

  const Recognition = getRecognition();
  /** From earlier rounds, and from this one. */
  let before = "";
  let now = "";
  let over = false;
  let stopping = false;
  let current: Recognition | null = null;
  let deaf: ReturnType<typeof setTimeout> | undefined;
  let rest: ReturnType<typeof setTimeout> | undefined;

  const finish = (state: ListenState) => {
    if (over) return;
    over = true;
    clearTimeout(deaf);
    clearTimeout(rest);
    document.removeEventListener("visibilitychange", onHide);
    if (running === listener) running = null;
    onState(state);
  };
  const listener: Listener = {
    stop() {
      if (over || stopping) return;
      stopping = true;
      try {
        current?.stop();
      } catch {
        // It had not started.
      }
      // Some browsers never say that they have stopped.
      clearTimeout(rest);
      rest = setTimeout(() => listener.drop(), 1_500);
    },
    drop() {
      finish("off");
      try {
        current?.abort();
      } catch {
        // It had not started.
      }
    },
  };
  const onHide = () => {
    if (document.hidden) listener.drop();
  };
  const wait = () => {
    clearTimeout(rest);
    rest = setTimeout(() => listener.stop(), PATIENCE);
  };

  const silentAfter = (ms: number) => {
    clearTimeout(deaf);
    deaf = setTimeout(() => onState("silent"), ms);
  };

  const begin = () => {
    const r = new Recognition!();
    current = r;
    r.lang = navigator.languages.find((l) => SPOKEN[locale].includes(l)) ?? SPOKEN[locale][0];
    r.continuous = true;
    r.interimResults = true;
    r.onstart = () => {
      if (over) return;
      if (!before) {
        onState("listening");
        silentAfter(DEAF);
      }
      wait();
    };
    r.onresult = (e) => {
      if (over) return;
      const text = textOf(e.results);
      if (!text || text === now) return;
      now = text;
      clearTimeout(deaf);
      if (!stopping) {
        onState("listening");
        wait();
      }
      onText(before ? `${before}, ${now}` : now);
    };
    r.onerror = ({ error }) => {
      if (error === "not-allowed") finish("denied");
      // "no-speech" and "aborted" are followed by the end.
      else if (error !== "no-speech" && error !== "aborted") finish("unable");
    };
    r.onend = () => {
      if (over) return;
      if (stopping || !now || isApplePhone()) return finish("off");
      before = before ? `${before}, ${now}` : now;
      now = "";
      try {
        begin();
      } catch {
        finish("off");
      }
    };
    // Some never say that they have started. Most wait for the visitor's yes.
    if (!before) silentAfter(PATIENCE);
    r.start();
  };

  running = listener;
  document.addEventListener("visibilitychange", onHide);
  onState("asking");
  if (!Recognition) finish("unable");
  else {
    try {
      begin();
    } catch {
      finish("unable");
    }
  }
  return listener;
}
