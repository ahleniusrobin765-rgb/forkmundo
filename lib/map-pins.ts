/** Places photo pins on the world map so that they do not cover each other. */
import { WORLD, pins } from "./world";

/** The part of the map that is shown: without the Arctic islands and the empty sea at the edges. */
export const VIEW = { x: 300, y: 30, width: 4420, height: 2040 };

/** Where a country is, as a share of the shown map. */
export function spotOf(place: string): { x: number; y: number } | null {
  const pin = pins[place];
  return pin ? { x: (pin[0] - VIEW.x) / VIEW.width, y: (pin[1] - VIEW.y) / VIEW.height } : null;
}

export const MAP_RATIO = VIEW.width / VIEW.height;
export const viewBox = `${VIEW.x} ${VIEW.y} ${VIEW.width} ${Math.min(VIEW.height, WORLD.height - VIEW.y)}`;

export type PlacedPin = { id: string; /** Middle of the photo, in pixels. */ x: number; y: number; /** The country itself. */ ax: number; ay: number };
type Box = { x: number; y: number; width: number; height: number };

const ANGLES = [-90, -45, -135, 0, 180, 45, 135, 90];

/**
 * Gives each place a spot for its photo near the country, the first places first. A place whose photo does not fit
 * anywhere near is left out (the map shows a dot for it instead).
 */
export function placePins(places: string[], width: number, size: number, max: number, keepFree: Box[] = []): PlacedPin[] {
  const height = width / MAP_RATIO;
  const anchors = places.flatMap((id) => {
    const s = spotOf(id);
    return s ? [{ id, ax: s.x * width, ay: s.y * height }] : [];
  });
  const placed: PlacedPin[] = [];
  const half = size / 2;
  const free = (x: number, y: number) =>
    x > half + 2 &&
    x < width - half - 2 &&
    y > half + 2 &&
    y < height - half - 2 &&
    placed.every((p) => Math.hypot(p.x - x, p.y - y) > size + 5 && Math.hypot(p.ax - x, p.ay - y) > half + 5) &&
    keepFree.every((b) => x + half < b.x || x - half > b.x + b.width || y + half < b.y || y - half > b.y + b.height);
  for (const a of anchors) {
    if (placed.length >= max) break;
    search: for (const far of [0.82, 1.25, 1.75, 2.3]) {
      for (const angle of ANGLES) {
        const x = a.ax + Math.cos((angle * Math.PI) / 180) * size * far;
        const y = a.ay + Math.sin((angle * Math.PI) / 180) * size * far;
        if (!free(x, y)) continue;
        placed.push({ ...a, x, y });
        break search;
      }
    }
  }
  return placed;
}
