/** What a visitor says about a recipe they have cooked. For the server and the browser (see lib/cooked.ts). */
import type { Locale } from "./i18n";

export type CookedEntry = {
  id: string;
  locale: Locale;
  name: string;
  stars: number;
  /** How long it really took. */
  minutes: number | null;
  comment: string | null;
  photo: string | null;
  /** YYYY-MM-DD */
  date: string;
};

export const COOKED_LIMITS = {
  name: 40,
  comment: 240,
  minutes: 2880,
  /** Side of a photo in pixels (they are sent as squares), and its size in bytes. */
  side: 1080,
  smallest: 200,
  photo: 900_000,
};

/** A visitor's key: 32 random hex digits made in their browser. */
export const isKey = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);

/** An average of one or two votes says nothing, so there is none before this many. */
export const MIN_VOTES = 3;

export type Score = { average: number; votes: number };

/** The average with one decimal, once there are enough votes. */
export function scoreOf(entries: Pick<CookedEntry, "stars">[]): Score | null {
  if (entries.length < MIN_VOTES) return null;
  return { average: Math.round((entries.reduce((n, e) => n + e.stars, 0) / entries.length) * 10) / 10, votes: entries.length };
}

/** The time in the middle, rounded to five minutes, once there are enough of them. */
export function realMinutes(entries: Pick<CookedEntry, "minutes">[]): number | null {
  const times = entries.flatMap((e) => e.minutes ?? []).sort((a, b) => a - b);
  if (times.length < MIN_VOTES) return null;
  const half = times.length / 2;
  return Math.max(5, Math.round((Number.isInteger(half) ? (times[half - 1] + times[half]) / 2 : times[Math.floor(half)]) / 5) * 5);
}
