/**
 * Cook mode helpers shared by the browser (components/CookMode.tsx) and the server (/api/cook-chat).
 * Safe to import in the browser.
 */
import type { Locale } from "./i18n";

export const COOK_LIMITS = {
  /** Characters in one question. */
  question: 500,
  /** Earlier messages sent along as context. */
  history: 8,
  /** Characters per earlier message. */
  historyText: 1500,
  /** Size of a photo as base64 text (about 1.5 MB of JPEG). */
  image: 2_000_000,
  /** Longest side of a photo after it is shrunk in the browser. */
  imageSide: 1280,
} as const;

export type CookChatMessage = { role: "user" | "assistant"; text: string };

export type CookChatResponse = { ok: true; answer: string } | { ok?: undefined; error: string };

// ------------------------------------------------------------------ timers found in a step

const UNITS: Record<Locale, { min: string; hour: string; sec: string; range: string }> = {
  en: { min: "minutes?|mins?\\b", hour: "hours?|hrs?\\b", sec: "seconds?|secs?\\b", range: "to|or" },
  es: { min: "minutos?|min\\b", hour: "horas?", sec: "segundos?", range: "a|o" },
  fr: { min: "minutes?|min\\b|mn\\b", hour: "heures?|h\\b", sec: "secondes?", range: "à|a|ou" },
  de: { min: "Minuten?|Min\\.?(?=\\s|$|[,;)])", hour: "Stunden?|Std\\.?", sec: "Sekunden?|Sek\\.?", range: "bis|oder" },
};

export type StepTimer = { seconds: number; label: string };

/**
 * Times written in a step ("15–18 minutes", "1 hour", "30 seconds"), as timers. A range starts the
 * timer at its shorter end, so the cook checks early. At most three per step, in order.
 */
export function findTimers(step: string, locale: Locale): StepTimer[] {
  const u = UNITS[locale];
  const num = "(\\d+(?:[.,]\\d+)?|½)";
  const re = new RegExp(`${num}(?:\\s*(?:-|–|—|${u.range})\\s*${num})?\\s*(${u.hour}|${u.min}|${u.sec})`, "giu");
  const found: StepTimer[] = [];
  const seen = new Set<number>();
  for (const m of step.matchAll(re)) {
    const n = m[1] === "½" ? 0.5 : Number(m[1].replace(",", "."));
    const unit = m[3].toLowerCase();
    const isHour = new RegExp(`^(?:${u.hour})$`, "iu").test(unit);
    const isSec = new RegExp(`^(?:${u.sec})$`, "iu").test(unit);
    const seconds = Math.round(n * (isHour ? 3600 : isSec ? 1 : 60));
    if (!seconds || seconds > 24 * 3600 || seen.has(seconds)) continue;
    seen.add(seconds);
    found.push({ seconds, label: timerLabel(seconds) });
    if (found.length === 3) break;
  }
  return found;
}

/** 900 → "15 min", 5400 → "1 h 30 min", 30 → "30 s". */
export function timerLabel(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** 905 → "15:05", 3725 → "1:02:05". */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

// ------------------------------------------------------------------ a question that fits the step

export type StepQuestionKind = "pieces" | "done" | "heat" | "swap";

const CUES: Record<Locale, { pieces: RegExp; heat: RegExp }> = {
  en: {
    pieces: /\b(chop|dice|slice|cut|mince|shred|grate|julienne|quarter|halve)/i,
    heat: /\b(heat|preheat|medium heat|high heat|low heat|simmer|boil)/i,
  },
  es: {
    pieces: /\b(pica|corta|trocea|rebana|filetea|ralla|parte|lamina)/i,
    heat: /\b(calienta|precalienta|fuego|hierva|hervir|cuece)/i,
  },
  fr: {
    pieces: /\b(coupe|coupez|émince|émincez|hache|hachez|tranche|tranchez|râpe|râpez|détaille|détaillez)/i,
    heat: /\b(chauffe|chauffez|préchauffe|préchauffez|feu|frémi|bouillir)/i,
  },
  de: {
    pieces: /\b(schneid|hack|würfel|hobel|reib|viertel|halbier)/i,
    heat: /\b(erhitz|vorheiz|hitze|köcheln|kochen lassen|aufkochen)/i,
  },
};

/** The one question offered on a step, picked from what the step asks the cook to do. */
export function stepQuestionKind(step: string, locale: Locale): StepQuestionKind {
  const c = CUES[locale];
  if (findTimers(step, locale).length) return "done";
  if (c.pieces.test(step)) return "pieces";
  if (c.heat.test(step)) return "heat";
  return "swap";
}

/** Step text without the {{t:200}} / {{cm:23}} tokens, for prompts and timers. */
export const plainStep = (s: string) =>
  s.replace(/\{\{t:(\d+)\}\}/g, "$1 °C").replace(/\{\{cm:(\d+)(?:x(\d+))?\}\}/g, (_, a, b) => (b ? `${a}×${b} cm` : `${a} cm`));
