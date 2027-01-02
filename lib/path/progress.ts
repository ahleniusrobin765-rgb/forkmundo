/** What a visitor has cooked on the path, kept in their own browser only. Safe to import in the browser. */
const STORE = "fm:path";
const DAY = 86_400_000;
const WEEK = 7 * DAY;

export type Progress = {
  /** 1: cooked, 2: turned out just right. `at`: when it was first cooked. */
  cooked: Record<string, { level: 1 | 2; at: number }>;
  /** Every time a dish was cooked, for the weeks. */
  times: number[];
  /** The recipe that was opened last, to ask about it when they come back. */
  opened: { key: string; at: number } | null;
};

export const nothing: Progress = { cooked: {}, times: [], opened: null };

export function readProgress(): Progress {
  try {
    const v = JSON.parse(window.localStorage.getItem(STORE) || "null");
    if (v && typeof v === "object") {
      const cooked = Object.fromEntries(Object.entries(v.cooked ?? {}).filter(([, c]) => [1, 2].includes((c as { level?: number } | null)?.level ?? 0))) as Progress["cooked"];
      const opened = v.opened && typeof v.opened.key === "string" && Number.isFinite(v.opened.at) ? v.opened : null;
      return { cooked, times: Array.isArray(v.times) ? v.times.filter(Number.isFinite) : [], opened };
    }
  } catch {
    /* blocked or broken: start over */
  }
  return nothing;
}

export function writeProgress(p: Progress): void {
  try {
    window.localStorage.setItem(STORE, JSON.stringify(p));
  } catch {
    /* storage full or blocked: it still works until the page is closed */
  }
}

/** Cooking a dish again can make it better, never worse. */
export function cook(p: Progress, key: string, level: 1 | 2, now: number): Progress {
  const before = p.cooked[key];
  return {
    cooked: { ...p.cooked, [key]: { level: before?.level === 2 ? 2 : level, at: before?.at ?? now } },
    times: [...p.times, now].slice(-200),
    opened: p.opened?.key === key ? null : p.opened,
  };
}

/** Which week a moment is in, counted from a Monday in the visitor's own time zone. */
const weekOf = (at: number) => Math.floor((at - new Date(at).getTimezoneOffset() * 60_000 - 4 * DAY) / WEEK);

/** Weeks in a row with something cooked. This week may still be empty, and one empty week in between is forgiven. */
export function weeksInARow(times: number[], now: number): number {
  const weeks = [...new Set(times.map(weekOf))].sort((a, b) => b - a);
  let last = weekOf(now);
  let n = 0;
  for (const w of weeks) {
    if (last - w > 2) break;
    n++;
    last = w;
  }
  return n;
}

/** Ask about an opened recipe from twenty minutes to four days later. */
export const isWorthAsking = (p: Progress, now: number): string | null =>
  p.opened && now - p.opened.at > 20 * 60_000 && now - p.opened.at < 4 * DAY ? p.opened.key : null;
