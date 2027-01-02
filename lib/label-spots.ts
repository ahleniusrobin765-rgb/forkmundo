/** Finds room for labels on a photo: each close to the thing it is about, without covering the others. */

/** The thing itself, and how big its label is. In pixels. */
export type Spot = { x: number; y: number; width: number; height: number };

const ANGLES = [-90, -45, -135, 0, 180, 45, 135, 90].map((a) => (a * Math.PI) / 180);
/** How far the edge of a label is from its thing. */
const DISTANCES = [9, 24, 42, 64];
const EDGE = 4;

/** The middle of each label. A label only moves out of the way of those before it, so new ones never shift the old. */
export function placeLabels(spots: Spot[], width: number, height: number): { x: number; y: number }[] {
  const placed: { x: number; y: number; width: number; height: number }[] = [];
  spots.forEach((s, n) => {
    let best = { x: s.x, y: s.y };
    let least = Infinity;
    search: for (const far of DISTANCES) {
      for (const angle of ANGLES) {
        const x = s.x + Math.cos(angle) * (s.width / 2 + far);
        const y = s.y + Math.sin(angle) * (s.height / 2 + far);
        if (x - s.width / 2 < EDGE || x + s.width / 2 > width - EDGE || y - s.height / 2 < EDGE || y + s.height / 2 > height - EDGE) continue;
        let cost = 0;
        for (const p of placed) {
          const over = (p.width + s.width) / 2 + 3 - Math.abs(p.x - x);
          const down = (p.height + s.height) / 2 + 3 - Math.abs(p.y - y);
          if (over > 0 && down > 0) cost += over * down;
        }
        // The dots of the others should stay in sight.
        for (let i = 0; i < n; i++) if (Math.abs(spots[i].x - x) < s.width / 2 + 4 && Math.abs(spots[i].y - y) < s.height / 2 + 4) cost += 120;
        if (cost < least) {
          least = cost;
          best = { x, y };
        }
        if (!cost) break search;
      }
    }
    placed.push({ ...best, width: s.width, height: s.height });
  });
  return placed.map(({ x, y }) => ({ x, y }));
}
