/**
 * Draws the nine cities of the dinner party menus (assets/cities) and a pattern from each country (assets/patterns).
 *
 *   node scripts/draw-cities.mjs
 *
 * Every city is 2,400 wide and 400 high with the sights in the middle 500, so the same drawing works as a tall poster
 * and behind a wide page. The sky is not part of it: its colours are in lib/evenings.ts.
 */
import fs from "node:fs";

const W = 2400;
const H = 400;
const C = W / 2;

const n = (v) => String(Math.round(v * 10) / 10);
/** A point `h` above the ground. */
const at = (x, h) => `${n(x)} ${n(H - h)}`;
const poly = (...points) => `M${points.map(([x, h]) => at(x, h)).join("L")}Z`;
/** From the left edge `x` and the height `h`. */
const box = (x, h, w, t) => `M${at(x, h)}h${n(w)}v${n(-t)}h${n(-w)}Z`;
/** Around the middle `x`. */
const block = (x, h, w, t) => box(x - w / 2, h, w, t);
const roof = (x, h, w, t, top = 0) => poly([x - w / 2, h], [x + w / 2, h], [x + top / 2, h + t], [x - top / 2, h + t]);
const disc = (x, h, r, ry = r) => `M${at(x - r, h)}a${n(r)} ${n(ry)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(ry)} 0 1 0 ${n(-2 * r)} 0Z`;
/** Upper half of an ellipse. */
const dome = (x, h, w, t) => `M${at(x - w / 2, h)}A${n(w / 2)} ${n(t)} 0 0 1 ${at(x + w / 2, h)}Z`;
/** A door or window with a round top; `t` is the whole height. */
const arch = (x, h, w, t) => `M${at(x - w / 2, h)}L${at(x - w / 2, h + t - w / 2)}A${n(w / 2)} ${n(w / 2)} 0 0 1 ${at(x + w / 2, h + t - w / 2)}L${at(x + w / 2, h)}Z`;
/** The same with a pointed top, as in Gothic and Moorish houses. */
const pointed = (x, h, w, t) => {
  const s = h + t - w * 0.9;
  return `M${at(x - w / 2, h)}L${at(x - w / 2, s)}Q${at(x - w / 2, s + w * 0.55)} ${at(x, h + t)}Q${at(x + w / 2, s + w * 0.55)} ${at(x + w / 2, s)}L${at(x + w / 2, h)}Z`;
};
/** Wider above its neck than at the foot. */
const onion = (x, h, w, t) =>
  `M${at(x - w * 0.34, h)}C${at(x - w * 0.62, h + t * 0.16)} ${at(x - w * 0.56, h + t * 0.46)} ${at(x - w * 0.24, h + t * 0.66)}` +
  `C${at(x - w * 0.1, h + t * 0.75)} ${at(x - w * 0.04, h + t * 0.86)} ${at(x, h + t)}` +
  `C${at(x + w * 0.04, h + t * 0.86)} ${at(x + w * 0.1, h + t * 0.75)} ${at(x + w * 0.24, h + t * 0.66)}` +
  `C${at(x + w * 0.56, h + t * 0.46)} ${at(x + w * 0.62, h + t * 0.16)} ${at(x + w * 0.34, h)}Z`;
/** A rounded hill from x0 to x1. `lean` moves the top: 0.5 is the middle. */
const hill = (x0, x1, h, lean = 0.5) => {
  const w = x1 - x0;
  const top = x0 + w * lean;
  return `M${at(x0, 0)}C${at(x0 + w * lean * 0.5, 0)} ${at(top - w * lean * 0.45, h)} ${at(top, h)}C${at(top + w * (1 - lean) * 0.45, h)} ${at(x1 - w * (1 - lean) * 0.5, 0)} ${at(x1, 0)}Z`;
};

/** The same numbers every time, so the drawing only changes when this file does. */
function chance(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (rnd, a, b) => a + rnd() * (b - a);

/* ---------- Trees ---------- */

function palm(x, h, lean = 0, size = 1) {
  const top = x + lean;
  let d = `M${at(x - 3.4, 0)}Q${at(x - 2 + lean * 0.1, h * 0.55)} ${at(top - 1.6, h)}L${at(top + 1.6, h)}Q${at(x + 2.6 + lean * 0.1, h * 0.5)} ${at(x + 3.6, 0)}Z`;
  const reach = 40 * size;
  for (const [dx, dy, up] of [[-1, -0.28, 0.5], [-0.86, 0.14, 0.52], [-0.5, 0.46, 0.42], [0.02, 0.6, 0.2], [0.5, 0.46, 0.42], [0.86, 0.14, 0.52], [1, -0.28, 0.5], [-0.72, -0.62, 0.34], [0.72, -0.62, 0.34]]) {
    const [ex, eh] = [top + dx * reach, h + dy * reach];
    const [mx, mh] = [top + dx * reach * 0.52, h + (dy * 0.5 + up) * reach];
    d += `M${at(top, h + 1)}Q${at(mx, mh + 2)} ${at(ex, eh)}Q${at(mx - dx, mh - 9 * size)} ${at(top, h - 2.4)}Z`;
  }
  return d + disc(top, h, 3.4 * size);
}

const cypress = (x, h, w = h * 0.2) => `M${at(x - w * 0.36, 0)}C${at(x - w * 0.72, h * 0.4)} ${at(x - w * 0.24, h * 0.84)} ${at(x, h)}C${at(x + w * 0.24, h * 0.84)} ${at(x + w * 0.72, h * 0.4)} ${at(x + w * 0.36, 0)}Z`;

/** The umbrella pines of Rome. */
function pine(x, h, size = 1, lean = 6) {
  const [t, s] = [x + lean, size];
  return (
    `M${at(x - 3.2 * s, 0)}Q${at(x - 1, h * 0.5)} ${at(t - 1.4 * s, h * 0.74)}L${at(t - 20 * s, h * 0.9)}L${at(t - 18 * s, h * 0.92)}L${at(t, h * 0.79)}L${at(t + 18 * s, h * 0.93)}L${at(t + 20 * s, h * 0.91)}L${at(t + 2 * s, h * 0.72)}Q${at(x + 2.6 * s, h * 0.5)} ${at(x + 3.4 * s, 0)}Z` +
    disc(t, h * 0.97, 50 * s, 11 * s) + disc(t - 20 * s, h * 0.995, 25 * s, 12 * s) + disc(t + 15 * s, h * 1.01, 28 * s, 14 * s) + disc(t - 3 * s, h * 1.045, 20 * s, 10 * s)
  );
}

function tree(x, h, w = h * 0.7) {
  const r = w / 2;
  return block(x, 0, Math.max(2.4, w * 0.09), h * 0.5) + disc(x, h * 0.66, r * 0.9) + disc(x - r * 0.52, h * 0.56, r * 0.6) + disc(x + r * 0.54, h * 0.57, r * 0.58) + disc(x - r * 0.1, h * 0.8, r * 0.62);
}

/* ---------- Houses ---------- */

/** A row of houses. `make` draws one and says how wide it is. */
function row(from, to, make) {
  const out = { walls: "", roofs: "", lit: "", dark: "" };
  for (let x = from; x < to; ) {
    const { w, ...parts } = make(x);
    for (const [key, d] of Object.entries(parts)) out[key] += d;
    x += w;
  }
  return out;
}

/** Windows in a grid; `some` of them are lit. Dark ones are only worth drawing near the middle. */
function panes(rnd, x, h, w, t, [dx, dy], [pw, ph], some) {
  const [cols, rows] = [Math.max(1, Math.floor((w - 4) / dx)), Math.max(1, Math.floor((t - 2) / dy))];
  let lit = "";
  let dark = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = box(x + (w - (cols - 1) * dx) / 2 + c * dx - pw / 2, h + r * dy + (dy - ph) / 2, pw, ph);
      if (rnd() < some) lit += d;
      else if (Math.abs(x - C) < 720) dark += d;
    }
  }
  return { lit, dark };
}

/** Flat roofs, as around the Mediterranean and in Yucatán. */
const flat = (rnd, low, high) => (x) => {
  const w = between(rnd, 26, 58);
  const h = between(rnd, low, high);
  const walls = box(x, 0, w + 0.5, h) + (rnd() < 0.45 ? box(x + between(rnd, 3, w / 2), h, between(rnd, 9, 18), between(rnd, 5, 13)) : "");
  let lit = "";
  for (let i = 0; i < Math.round(w / 15); i++) if (rnd() < 0.55) lit += arch(x + 8 + i * 15, between(rnd, 9, Math.max(10, h - 15)), 4.6, 9);
  return { w, walls, lit };
};

/** Five or six floors with a grey mansard roof and chimneys. */
const paris = (rnd, low, high) => (x) => {
  const w = between(rnd, 44, 78);
  const h = Math.round(between(rnd, low, high)) * 12;
  const { lit, dark } = panes(rnd, x, 4, w, h, [9.5, 12], [3.6, 7.2], 0.34);
  let roofs = poly([x, h], [x + w, h], [x + w - 5, h + 16], [x + 5, h + 16]);
  for (let i = 0; i < 3; i++) if (rnd() < 0.75) roofs += box(x + 8 + i * (w / 3.4), h + 14, 6, between(rnd, 6, 11));
  return { w: w + 0.8, walls: box(x, 0, w, h + 0.5) + box(x - 1, h - 1, w + 2, 2), roofs, lit, dark };
};

/** Brick terraces with a gable and chimney pots. */
const terrace = (rnd, low, high) => (x) => {
  const w = between(rnd, 30, 46);
  const h = Math.round(between(rnd, low, high)) * 13;
  const { lit, dark } = panes(rnd, x, 4, w, h, [11, 13], [4.6, 7.4], 0.36);
  const stack = x + between(rnd, 4, w - 12);
  return { w, walls: box(x, 0, w + 0.4, h), roofs: poly([x - 1, h], [x + w + 1, h], [x + w / 2, h + 13]) + box(stack, h, 8, 19) + box(stack + 1, h + 19, 2, 4) + box(stack + 5, h + 19, 2, 4), lit, dark };
};

/** Low houses with tiled roofs. */
const tiled = (rnd, low, high) => (x) => {
  const w = between(rnd, 34, 64);
  const h = between(rnd, low, high);
  const { lit, dark } = panes(rnd, x, 4, w, h - 2, [12, 15], [4.6, 7.4], 0.42);
  return { w, walls: box(x, 0, w + 0.4, h), roofs: poly([x - 3, h], [x + w + 3, h], [x + w - 7, h + 9], [x + 7, h + 9]), lit, dark };
};

/* ---------- The sheet ---------- */

/** True when a shape is drawn clockwise. Two shapes that run different ways would cut holes in each other. */
function clockwise(d) {
  if (/[ah]/.test(d)) return false;
  const points = [];
  for (const [, kind, rest] of d.matchAll(/([MLQCA])([^MLQCAZ]*)/g)) {
    const v = rest.trim().split(/[\s,]+/).map(Number);
    if (kind === "A") {
      const [x0, y0] = points[points.length - 1];
      const [rx, , , , sweep, x1, y1] = v;
      const [dx, dy] = [x1 - x0, y1 - y0];
      const k = ((sweep ? 1 : -1) * rx) / (Math.hypot(dx, dy) || 1);
      points.push([(x0 + x1) / 2 + dy * k, (y0 + y1) / 2 - dx * k], [x1, y1]);
    } else for (let i = 0; i < v.length; i += 2) points.push([v[i], v[i + 1]]);
  }
  let area = 0;
  points.forEach(([x, y], i) => {
    const [x2, y2] = points[(i + 1) % points.length];
    area += x * y2 - x2 * y;
  });
  return area > 0;
}

/** Collects shapes from back to front. The same colour twice in a row becomes one path (or two, one for each way round). */
function scene() {
  const parts = [];
  const put = (color, d, more, way) => {
    for (let i = parts.length - 1; i >= 0 && parts[i].color === color && parts[i].more === more; i--) {
      if (parts[i].way === way) {
        parts[i].d += d;
        return;
      }
    }
    parts.push({ color, d, more, way });
  };
  const add = (color, d, more = "") => {
    if (!d) return;
    if (more.includes("evenodd")) return put(color, d, more, 0);
    const ways = ["", ""];
    for (const shape of d.match(/M[^Z]*Z/g)) ways[clockwise(shape) ? 1 : 0] += shape;
    ways.forEach((shapes, way) => shapes && put(color, shapes, more, way));
  };
  /** A line instead of a shape. */
  const line = (color, d, width, more = "") => parts.push({ color, d, more: ` stroke-width="${width}"${more}`, line: true });
  const houses = (r, walls = "mid", roofs = walls, dark = null, glow = "") => {
    add(walls, r.walls);
    add(roofs, r.roofs);
    if (dark) add(dark, r.dark, ` opacity=".5"`);
    add("lit", r.lit, glow);
  };
  const toString = () =>
    parts.map(({ color, d, more, line: l }) => (l ? `<path d="${d}" fill="none" stroke="var(--${color})"${more}/>` : `<path d="${d}" fill="var(--${color})"${more}/>`)).join("");
  return { add, line, houses, toString };
}

const FAINT = ` opacity=".55"`;
const ground = (h = 12) => box(0, 0, W, h);
const both = (fn) => [fn(-1), fn(1)].join("");

const cities = {
  /** The Koutoubia minaret, palms and the snow on the Atlas. */
  marrakech() {
    const s = scene();
    const rnd = chance(7);
    const peaks = [[0, 96], [150, 150], [260, 118], [420, 186], [560, 140], [700, 196], [800, 158], [930, 224], [1040, 170], [1130, 205], [1240, 158], [1370, 232], [1480, 176], [1590, 210], [1720, 150], [1880, 196], [2020, 138], [2200, 178], [2400, 110]];
    s.add("sun", disc(C + 128, 292, 34));
    s.add("far", poly([0, 0], ...peaks, [W, 0]));
    let snow = "";
    for (const [x, h] of peaks) if (h > 172) snow += poly([x, h], [x + 30, h - 20], [x + 17, h - 17], [x + 8, h - 31], [x - 4, h - 19], [x - 15, h - 30], [x - 28, h - 21]);
    s.add("sun", snow, ` opacity=".62"`);
    s.houses(row(0, W, flat(rnd, 46, 92)), "mid", "mid", null, FAINT);
    // The minaret: square, five times as tall as it is wide, with a lantern and three copper balls.
    s.add("a", block(C, 0, 78, 224));
    s.add("b", box(C + 15, 0, 24, 224));
    s.add("pop", block(C, 196, 78, 13));
    s.add("near", [-26, -13, 0, 13, 26].map((d) => block(C + d, 199, 7, 7)).join(""), ` opacity=".35"`);
    s.add("a", [-33, -16.5, 0, 16.5, 33].map((d) => block(C + d, 224, 9.6, 7) + block(C + d, 231, 5.4, 4)).join(""));
    s.add("b", [33].map((d) => block(C + d, 224, 9.6, 7) + block(C + d, 231, 5.4, 4)).join(""));
    s.add("b", pointed(C - 12, 150, 11, 30) + pointed(C + 4, 150, 11, 30) + pointed(C - 12, 92, 11, 34) + pointed(C + 4, 92, 11, 34) + pointed(C - 4, 40, 17, 34));
    s.add("lit", pointed(C - 12, 152, 6.4, 24) + pointed(C + 4, 152, 6.4, 24) + pointed(C - 12, 94, 6.4, 28) + pointed(C + 4, 94, 6.4, 28) + pointed(C + 27, 152, 6.4, 24) + pointed(C + 27, 94, 6.4, 28));
    s.add("a", block(C, 224, 32, 40));
    s.add("b", box(C + 6, 224, 10, 40));
    s.add("pop", block(C, 254, 32, 6));
    s.add("lit", pointed(C - 5, 231, 8, 18));
    s.add("a", dome(C, 264, 27, 18));
    s.add("b", `M${at(C + 5, 264)}L${at(C + 5, 280.6)}A13.5 18 0 0 1 ${at(C + 13.5, 264)}Z`);
    s.add("lit", block(C, 281, 2.2, 28) + disc(C, 285, 5) + disc(C, 295, 3.8) + disc(C, 303, 2.6));
    // Rooftops in front, the red city wall and its gate.
    s.houses(row(840, 1120, flat(rnd, 40, 74)), "b");
    s.houses(row(1278, 1590, flat(rnd, 40, 74)), "b");
    const wall = (x0, x1) => {
      let d = box(x0, 0, x1 - x0, 32);
      for (let x = x0; x < x1 - 7; x += 13) d += block(x + 5, 32, 7.4, 6) + roof(x + 5, 38, 7.4, 4);
      return d;
    };
    s.add("near", wall(0, 1060) + wall(1340, W) + palm(1022, 142, -12) + palm(1062, 102, 10, 0.86) + palm(1362, 166, 14, 1.1) + palm(1400, 118, -9, 0.9) + palm(930, 120, 8, 0.9) + palm(760, 150, -10) + palm(700, 110, 8, 0.9) + palm(1560, 140, 10) + palm(1680, 108, -8, 0.9) + palm(430, 132, 9) + palm(1950, 138, -12) + palm(2010, 100, 8, 0.85) + palm(180, 112, -8, 0.9) + palm(2240, 128, 9));
    // The stalls on the square, each under its own lamp.
    let tents = "";
    let lamps = "";
    for (let x = 1076; x < 1330; x += 31) {
      tents += poly([x - 15, 20], [x + 15, 20], [x + 11, 31], [x - 11, 31]) + block(x - 13, 0, 1.8, 20) + block(x + 13, 0, 1.8, 20) + block(x, 0, 26, 9);
      lamps += disc(x, 16, 2.6) + disc(x - 8, 14, 1.3) + disc(x + 8, 14, 1.3);
    }
    s.add("near", tents + ground(8));
    s.add("lit", lamps);
    return s.toString();
  },

  /** The Colosseum lit from within, umbrella pines and the dome of Saint Peter's. */
  rome() {
    const s = scene();
    const rnd = chance(21);
    s.add("sun", disc(C + 96, 168, 88));
    s.add("far", hill(-200, 760, 120) + hill(420, 1200, 92) + hill(1180, 2000, 112, 0.45) + hill(1700, 2600, 130));
    const sp = 1398;
    s.add("far", block(sp, 96, 118, 24) + block(sp, 118, 62, 26) + dome(sp, 142, 66, 50) + block(sp, 190, 13, 15) + dome(sp, 205, 13, 9) + block(sp, 212, 1.8, 14) + block(sp, 219, 8, 1.8) + block(sp - 46, 118, 15, 17) + dome(sp - 46, 135, 15, 11) + block(sp + 46, 118, 15, 17) + dome(sp + 46, 135, 15, 11));
    s.add("lit", [-22, -11, 0, 11, 22].map((d) => arch(sp + d, 123, 4.6, 13)).join("") + arch(sp, 193, 4, 9), FAINT);
    s.houses(row(0, W, tiled(rnd, 34, 72)), "mid", "mid", null, FAINT);

    // The Colosseum: a drum seen from the front, its outer wall broken off to the right.
    const [cx, R] = [1186, 168];
    const rad = Math.PI / 180;
    const X = (deg) => cx + R * Math.sin(deg * rad);
    const Y = (deg, h) => h * (1 + 0.1 * Math.cos(deg * rad));
    const wall = (from, to, h, r = 1) => {
      const points = [];
      for (let d = from; d <= to; d += 6) points.push([cx + r * R * Math.sin(d * rad), Y(d, h)]);
      return points;
    };
    s.add("b", poly([X(-10), 0], ...wall(-10, 90, 116, 0.93), [cx + 0.93 * R, 0]));
    s.add("near", arcades(0, 78, 94, 20, 0.93), ` opacity=".55"`);
    s.add("b", poly([X(-10), 0], ...wall(-12, 90, 80), [X(90), 0]));
    s.add("a", poly([X(-90), 0], ...wall(-90, 18, 148), [X(24), 118], [X(27), 112], [X(33), 84], [X(40), 79], [X(40), 0]));
    function arcades(from, to, base, t, r = 1, step = 9.4) {
      let d = "";
      for (let deg = from; deg <= to; deg += step) {
        const [x0, x1] = [cx + r * R * Math.sin((deg - 2.9) * rad), cx + r * R * Math.sin((deg + 2.9) * rad)];
        const [b, k] = [Y(deg, base), 1 + 0.1 * Math.cos(deg * rad)];
        const ry = Math.min(t * 0.4, (x1 - x0) * 0.62);
        d += `M${at(x0, b)}L${at(x0, b + t * k - ry)}A${n((x1 - x0) / 2)} ${n(ry)} 0 0 1 ${at(x1, b + t * k - ry)}L${at(x1, b)}Z`;
      }
      return d;
    }
    s.add("b", arcades(-82, 24, 4, 30) + arcades(-82, 24, 43, 27) + arcades(-82, 18, 80, 25));
    s.add("lit", arcades(-82, 78, 4, 26) + arcades(-82, 78, 43, 23) + arcades(-82, 18, 80, 21));
    let bands = "";
    for (const h of [37, 74, 111]) for (let d = -90; d < (h > 80 ? 18 : 84); d += 6) bands += poly([X(d), Y(d, h)], [X(d + 6), Y(d + 6, h)], [X(d + 6), Y(d + 6, h + 3)], [X(d), Y(d, h + 3)]);
    s.add("b", bands);
    let attic = "";
    for (let d = -80; d <= 14; d += 9.4) attic += box(X(d) - 2.2 * Math.cos(d * rad), Y(d, 124), 4.4 * Math.cos(d * rad), 8);
    s.add("b", attic);
    s.add("near", pine(985, 168, 1.05, 8) + pine(938, 120, 0.82, -6) + pine(1462, 156, 1, -6) + pine(1530, 112, 0.76, 6) + cypress(1368, 84) + cypress(1386, 62) + cypress(1018, 58) + pine(760, 150, 1, 6) + pine(640, 112, 0.8, -5) + cypress(700, 92) + cypress(560, 78) + pine(330, 140, 0.95, -6) + cypress(250, 84) + cypress(228, 66) + pine(1640, 140, 0.95, 8) + cypress(1730, 90) + cypress(1752, 70) + pine(1880, 120, 0.85, -6) + pine(2060, 150, 1, 6) + cypress(2160, 84) + pine(2290, 118, 0.84, 4) + ground(9));
    s.add("lit", [1052, 1110, 1262, 1322].map((x) => disc(x, 24, 2.6)).join(""));
    s.add("near", [1052, 1110, 1262, 1322].map((x) => block(x, 0, 1.8, 22)).join(""));
    return s.toString();
  },

  /** The Eiffel Tower over the zinc roofs, with Sacré-Cœur on its hill. */
  paris() {
    const s = scene();
    const rnd = chance(5);
    s.add("far", hill(1186, 1600, 132) + hill(-100, 700, 84) + hill(1700, 2600, 100) + hill(500, 1100, 70));
    const sc = 1388;
    s.add("far", block(sc, 110, 64, 32) + block(sc, 140, 26, 16) + onion(sc, 155, 31, 44) + block(sc - 24, 138, 11, 9) + onion(sc - 24, 146, 14, 22) + block(sc + 24, 138, 11, 9) + onion(sc + 24, 146, 14, 22) + block(sc + 44, 106, 12, 60) + onion(sc + 44, 165, 11, 15));
    s.houses(row(0, W, paris(rnd, 5, 7)), "far", "far", null, ` opacity=".35"`);

    const half = (h) => 72 * Math.exp(-h / 106);
    const edge = (from, to, sign, k = 1) => {
      const out = [];
      for (let h = from; h <= to; h += 7) out.push([C + sign * half(h) * k, h]);
      return out;
    };
    // The beam of light that goes round at night.
    s.add("lit", poly([C, 318], [W, 444], [W, 340]), ` opacity=".13"`);
    s.add("lit", poly([C, 318], [0, 378], [0, 290]), ` opacity=".09"`);
    const tower = poly(...edge(0, 308, -1), [C - 3, 312], [C + 3, 312], ...edge(0, 308, 1).reverse());
    const under = `M${at(C - 47, 0)}L${at(C - 41, 18)}A41 42 0 0 1 ${at(C + 41, 18)}L${at(C + 47, 0)}Z`;
    const second = poly([C - 21, 74], [C - 9.5, 122], [C + 9.5, 122], [C + 21, 74]);
    const third = poly([C - 7.5, 134], [C, 196], [C + 7.5, 134]);
    s.add("a", tower + under + second + third, ` fill-rule="evenodd"`);
    s.add("b", poly(...edge(0, 308, 1), [C + 2.6, 308], ...edge(0, 308, 1, 0.42).reverse()) + `M${at(C + 47, 0)}L${at(C + 41, 18)}A41 42 0 0 0 ${at(C + 26, 50)}L${at(C + 30, 62)}L${at(C + 60, 0)}Z`, ` opacity=".5"`);
    let lattice = "";
    for (let h = 2; h < 300; h += Math.max(5, half(h) * 0.34)) {
      const next = h + Math.max(5, half(h) * 0.34);
      for (const sign of [-1, 1]) {
        const inner = h < 62 ? 0.62 : h < 124 ? 0.5 : 0;
        lattice += `M${at(C + sign * half(h), h)}L${at(C + sign * half(next) * inner, next)}M${at(C + sign * half(h) * inner, h)}L${at(C + sign * half(next), next)}`;
      }
    }
    s.line("near", lattice, 0.9, ` opacity=".5"`);
    s.add("a", block(C, 62, 92, 9) + block(C, 124, 52, 8) + block(C, 304, 13, 5) + dome(C, 309, 8, 7) + block(C, 314, 2, 26));
    s.add("b", block(C, 62, 92, 2.4) + block(C, 124, 52, 2.2), ` opacity=".6"`);
    let sparks = "";
    for (let h = 6; h < 300; h += 13) sparks += disc(C - half(h) * 0.93, h, 1.5) + disc(C + half(h) * 0.93, h, 1.5);
    for (let x = -40; x <= 40; x += 10) sparks += disc(C + x, 66.5, 1.5);
    for (let x = -20; x <= 20; x += 8) sparks += disc(C + x, 128, 1.4);
    s.add("lit", sparks + disc(C, 318, 3.4));

    s.houses(row(-10, 1092, paris(rnd, 4, 6)), "mid", "b", "far");
    s.houses(row(1312, W, paris(rnd, 4, 6)), "mid", "b", "far");
    // Chestnut trees and lamps along the river.
    let trees = "";
    for (let x = 10; x < W; x += between(rnd, 27, 42)) if (Math.abs(x - C) > 88) trees += tree(x, between(rnd, 34, 48), 36);
    s.add("near", trees + ground(10));
    let lamp = "";
    let glow = "";
    for (let x = 1020; x < 1400; x += 60) {
      lamp += block(x, 0, 2, 32) + block(x, 29, 9, 1.6);
      glow += disc(x - 4, 33, 2.7) + disc(x + 4, 33, 2.7) + disc(x, 37, 2.7);
    }
    s.add("near", lamp);
    s.add("lit", glow);
    return s.toString();
  },

  /** The Serranos gate, the cathedral's bell tower and orange trees. */
  valencia() {
    const s = scene();
    const rnd = chance(14);
    s.add("sun", disc(C + 150, 176, 74));
    s.add("far", hill(-200, 800, 74) + hill(600, 1400, 58) + hill(1300, 2100, 84) + hill(1900, 2600, 64));
    s.houses(row(0, W, tiled(rnd, 40, 84)), "mid", "mid", null, FAINT);
    // The Miguelete, eight-sided, and the blue dome beside it.
    const m = 1012;
    s.add("a", block(m, 0, 52, 196));
    s.add("b", box(m + 9, 0, 17, 196));
    s.add("b", [58, 112, 166].map((h) => block(m, h, 55, 3.4)).join(""));
    s.add("b", pointed(m - 8, 124, 11, 34) + pointed(m + 17, 124, 7, 34));
    s.add("a", [-22, -11, 0, 11, 22].map((d) => block(m + d, 196, 6, 7)).join("") + block(m - 3, 196, 17, 26) + roof(m - 3, 222, 13, 15) + block(m - 3, 236, 1.8, 11));
    s.add("lit", arch(m - 3, 202, 6, 12) + pointed(m - 8, 126, 6.6, 27));
    s.add("mid", block(m + 62, 0, 56, 104) + block(m + 62, 104, 40, 12));
    s.add("pop", dome(m + 62, 116, 46, 28) + block(m + 62, 143, 7, 8) + roof(m + 62, 151, 7, 9));
    s.add("lit", [-12, 0, 12].map((d) => arch(m + 62 + d, 104, 5, 10)).join(""));
    // Torres de Serranos: two many-sided towers and the gate between them.
    const gate = C + 46;
    s.add("a", block(gate, 0, 108, 150));
    s.add("b", block(gate, 128, 108, 4) + arch(gate, 0, 50, 76));
    s.add("near", arch(gate, 0, 40, 68));
    s.add("lit", arch(gate, 0, 30, 54));
    s.add("b", [-36, -24, -12, 0, 12, 24, 36].map((d) => pointed(gate + d, 92, 7, 26)).join(""));
    s.add("a", [-36, -18, 0, 18, 36].map((d) => block(gate + d, 150, 10, 8)).join(""));
    for (const side of [-1, 1]) {
      const x = gate + side * 84;
      s.add("a", poly([x - 47, 0], [x + 47, 0], [x + 43, 168], [x - 43, 168]));
      s.add("b", poly([x + 15, 0], [x + 47, 0], [x + 43, 168], [x + 14, 168]));
      s.add("b", poly([x - 47, 0], [x - 20, 0], [x - 19, 168], [x - 43, 168]), ` opacity=".34"`);
      // The gallery on corbels, and the battlements.
      s.add("a", poly([x - 43, 158], [x + 43, 158], [x + 51, 170], [x + 51, 190], [x - 51, 190], [x - 51, 170]));
      s.add("b", poly([x + 14, 158], [x + 43, 158], [x + 51, 170], [x + 51, 190], [x + 15, 190]));
      s.add("b", [-43, -33, -23, -13, -3, 7].map((d) => arch(x + d, 161, 5, 9)).join(""));
      s.add("a", [-46, -29, -12, 5].map((d) => block(x + d, 190, 10, 10)).join(""));
      s.add("b", [22, 39].map((d) => block(x + d, 190, 10, 10)).join("") + block(x, 62, 91, 3) + block(x, 116, 88, 3));
      s.add("lit", arch(x - 31, 128, 6, 15) + arch(x - 3, 128, 7, 15) + arch(x + 29, 128, 6, 15) + arch(x - 3, 78, 7, 14) + arch(x + 29, 78, 6, 14));
    }
    let trees = "";
    let fruit = "";
    for (const x of [90, 190, 330, 470, 610, 740, 860, 930, 1068, 1398, 1462, 1540, 1660, 1800, 1930, 2070, 2210, 2330]) {
      const h = between(rnd, 50, 66);
      trees += tree(x, h, h * 0.86);
      for (const [dx, dh] of [[-0.3, 0.52], [-0.12, 0.72], [0.1, 0.56], [0.28, 0.66], [-0.24, 0.84 - 0.1], [0.02, 0.88 - 0.04], [0.32, 0.5]]) fruit += disc(x + dx * h * 0.8, dh * h, 2.9);
    }
    s.add("near", trees + palm(968, 128, -10) + palm(1438, 138, 12) + palm(1500, 104, -8, 0.88) + palm(250, 120, 8) + palm(680, 132, -9) + palm(1730, 126, 10) + palm(2150, 118, -8) + ground(11));
    s.add("pop2", fruit);
    return s.toString();
  },

  /** The Parthenon on its rock, whitewashed houses, cypresses and the sea. */
  athens() {
    const s = scene();
    const rnd = chance(33);
    s.add("sun", disc(C - 158, 292, 40));
    s.add("far", hill(-200, 620, 96, 0.55) + hill(1380, 1900, 168, 0.48) + hill(1700, 2600, 104) + hill(500, 1100, 72));
    s.add("far", block(1628, 166, 22, 12) + dome(1628, 178, 13, 9) + block(1628, 186, 1.6, 8));
    s.houses(row(0, W, flat(rnd, 34, 62)), "mid", "mid", null, FAINT);
    // The Acropolis: a steep rock with walls around the top.
    s.add("b", poly([918, 0], [948, 52], [972, 66], [990, 96], [1004, 101], [1012, 128], [1388, 128], [1396, 104], [1416, 88], [1428, 62], [1466, 40], [1490, 0]));
    s.add("rock", poly([918, 0], [948, 52], [972, 66], [990, 96], [1004, 101], [1012, 128], [1100, 128], [1086, 92], [1112, 70], [1094, 30], [1108, 0]) + poly([1160, 128], [1268, 128], [1250, 96], [1274, 62], [1240, 34], [1252, 0], [1176, 0], [1188, 40], [1158, 74], [1176, 104]) + poly([1340, 128], [1388, 128], [1380, 100], [1352, 74], [1334, 96]));
    s.add("a", box(1010, 121, 380, 8), ` opacity=".7"`);
    // The temple: eight columns, warm light inside.
    const t = C + 16;
    const base = 128;
    s.add("a", block(t, base, 214, 4) + block(t, base + 4, 206, 4) + block(t, base + 8, 198, 4));
    s.add("lit", block(t, base + 12, 178, 56), ` opacity=".8"`);
    let columns = "";
    let shade = "";
    for (let i = 0; i < 8; i++) {
      const x = t - 87.5 + i * 25;
      columns += poly([x - 6.6, base + 12], [x + 6.6, base + 12], [x + 5.2, base + 60], [x - 5.2, base + 60]) + roof(x, base + 60, 11, 4, 16) + block(x, base + 64, 17, 3.4);
      shade += poly([x + 1.6, base + 12], [x + 6.6, base + 12], [x + 5.2, base + 60], [x + 1.4, base + 60]);
    }
    s.add("a", columns);
    s.add("b", shade, ` opacity=".6"`);
    s.add("a", block(t, base + 67, 196, 10) + block(t, base + 77, 204, 4) + poly([t - 103, base + 81], [t + 103, base + 81], [t, base + 113]));
    s.add("b", poly([t - 78, base + 84], [t + 78, base + 84], [t, base + 107]) + [...Array(15)].map((_, i) => block(t - 91 + i * 13, base + 69, 4.4, 6)).join(""), ` opacity=".7"`);
    s.add("a", box(1018, 128, 56, 5) + box(1020, 156, 52, 6) + [0, 1, 2, 3, 4].map((i) => box(1022 + i * 10.6, 133, 4.6, 24)).join("") + poly([1018, 162], [1074, 162], [1046, 171]));
    s.add("a", box(1338, 128, 44, 4) + [0, 1, 2, 3].map((i) => box(1341 + i * 11, 132, 4.4, 20)).join("") + box(1338, 152, 30, 5));
    // The old town at its foot, with a small domed church.
    s.houses(row(0, 1090, flat(rnd, 28, 54)), "walls", "walls", null);
    s.houses(row(1330, W, flat(rnd, 28, 54)), "walls", "walls", null);
    const ch = 1186;
    s.add("walls", block(ch, 0, 74, 34) + roof(ch, 34, 78, 9, 46) + block(ch, 38, 25, 18));
    s.add("pop", dome(ch, 56, 30, 17) + block(ch, 72, 1.8, 11) + block(ch, 77, 7, 1.8));
    s.add("lit", [-7, 0, 7].map((d) => arch(ch + d, 42, 3.4, 11)).join("") + arch(ch, 0, 12, 21) + arch(ch - 24, 12, 6, 12) + arch(ch + 24, 12, 6, 12));
    s.add("near", [[936, 92], [956, 70], [1112, 78], [1128, 56], [1262, 64], [1280, 90], [1297, 60], [1450, 96], [1472, 72], [700, 88], [724, 64], [480, 80], [260, 92], [284, 66], [1660, 84], [1690, 62], [1900, 90], [2100, 74], [2290, 86]].map(([x, h]) => cypress(x, h)).join("") + [980, 1042, 1356, 1410, 560, 830, 1580, 1780, 2010, 120, 380].map((x) => tree(x, between(rnd, 26, 36), 44)).join("") + ground(10));
    return s.toString();
  },

  /** The pyramid of Kukulkán, an arcade with a clock tower, agaves and palms. */
  merida() {
    const s = scene();
    const rnd = chance(48);
    s.add("sun", disc(C + 20, 206, 96));
    s.add("far", hill(-200, 900, 66) + hill(700, 1500, 50) + hill(1400, 2600, 70) + [...Array(70)].map((_, i) => disc(i * 35, between(rnd, 34, 52), between(rnd, 20, 30))).join(""));
    const p = C + 46;
    for (let i = 0; i < 9; i++) {
      const w = 330 - i * 27;
      s.add("a", poly([p - w / 2, 22 + i * 16], [p + w / 2, 22 + i * 16], [p + w / 2 - 5, 38 + i * 16], [p - w / 2 + 5, 38 + i * 16]));
      s.add("b", poly([p + w * 0.2, 22 + i * 16], [p + w / 2, 22 + i * 16], [p + w / 2 - 5, 38 + i * 16], [p + w * 0.19, 38 + i * 16]) + poly([p - w / 2 + 4, 34.6 + i * 16], [p + w / 2 - 4, 34.6 + i * 16], [p + w / 2 - 5, 38 + i * 16], [p - w / 2 + 5, 38 + i * 16]));
    }
    s.add("a", block(p, 166, 74, 34) + block(p, 200, 80, 5) + block(p, 205, 66, 7));
    s.add("b", box(p + 15, 166, 22, 34) + block(p, 192, 74, 3));
    s.add("near", box(p - 9, 166, 18, 23), ` opacity=".85"`);
    s.add("lit", box(p - 6, 166, 12, 18));
    s.add("rock", poly([p - 29, 22], [p + 29, 22], [p + 20, 166], [p - 20, 166]));
    s.add("b", [...Array(17)].map((_, i) => block(p, 27 + i * 8.4, 56 - i * 1, 2.4)).join(""), ` opacity=".5"`);
    s.houses(row(0, 960, flat(rnd, 32, 66)), "mid", "mid", null);
    s.houses(row(1428, W, flat(rnd, 32, 66)), "mid", "mid", null);
    // The arcade on the square.
    const arcade = (x0, count, color) => {
      const w = count * 24 + 10;
      s.add(color, box(x0, 0, w, 58) + box(x0 - 3, 58, w + 6, 5));
      let open = "";
      let top = "";
      for (let i = 0; i < count; i++) {
        open += arch(x0 + 17 + i * 24, 0, 16, 32);
        top += arch(x0 + 17 + i * 24, 39, 7, 14);
      }
      s.add("lit", open);
      s.add("near", top, ` opacity=".4"`);
      s.add("near", box(x0 - 3, 35, w + 6, 2), ` opacity=".3"`);
    };
    arcade(936, 7, "pop");
    s.add("pop", block(1022, 58, 34, 48) + block(1022, 106, 39, 4) + block(1022, 110, 24, 17) + dome(1022, 127, 24, 13) + block(1022, 139, 1.8, 13));
    s.add("near", arch(1022, 112, 9, 13), ` opacity=".5"`);
    s.add("lit", disc(1022, 88, 9.5));
    s.line("near", `M${at(1022, 88)}L${at(1022, 94.6)}M${at(1022, 88)}L${at(1027, 86)}`, 1.5);
    arcade(1344, 6, "pop2");
    const agave = (x, r) => [-82, -62, -42, -22, 0, 22, 42, 62, 82].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const [ex, eh] = [x + Math.sin(a) * r, 6 + Math.cos(a) * r * 0.92];
      const [nx, nh] = [Math.cos(a) * r * 0.12, -Math.sin(a) * r * 0.12];
      return `M${at(x - nx * 0.6, 4)}Q${at((x + ex) / 2 - nx, (6 + eh) / 2 - nh)} ${at(ex, eh)}Q${at((x + ex) / 2 + nx, (6 + eh) / 2 + nh)} ${at(x + nx * 0.6, 4)}Z`;
    }).join("");
    s.add("near", palm(966, 158, -14, 1.05) + palm(912, 116, 9, 0.9) + palm(1410, 148, 13) + palm(1478, 110, -8, 0.88) + palm(640, 140, 9) + palm(560, 104, -7, 0.9) + palm(300, 132, -10) + palm(1700, 136, 11) + palm(1780, 100, -7, 0.88) + palm(2080, 140, -10) + palm(2260, 112, 8, 0.9));
    s.add("near", ground(12) + [[1120, 38], [1166, 26], [1296, 32], [1332, 24], [1010, 30], [1380, 30], [860, 36], [760, 28], [440, 34], [180, 36], [1560, 34], [1620, 26], [1900, 36], [2180, 32]].map(([x, r]) => agave(x, r)).join(""));
    return s.toString();
  },

  /** Christ on the Corcovado, the cable car to the Sugarloaf and the bay. */
  rio() {
    const s = scene();
    const rnd = chance(61);
    s.add("sun", disc(C - 4, 250, 58));
    // The hills behind, then the Corcovado with its steep side to the sea.
    s.add("far", hill(-200, 560, 150, 0.6) + hill(380, 900, 196, 0.42) + hill(1330, 1900, 128) + hill(1640, 2200, 190, 0.4) + hill(2050, 2700, 150) + hill(760, 1330, 92));
    s.add("mid", `M${at(770, 0)}C${at(850, 20)} ${at(890, 104)} ${at(934, 128)}C${at(972, 148)} ${at(996, 206)} ${at(1020, 246)}C${at(1028, 257)} ${at(1042, 257)} ${at(1050, 244)}C${at(1066, 200)} ${at(1078, 150)} ${at(1116, 104)}C${at(1150, 62)} ${at(1180, 20)} ${at(1240, 0)}Z`);
    s.add("b", `M${at(1040, 254)}C${at(1046, 252)} ${at(1049, 248)} ${at(1050, 244)}C${at(1066, 200)} ${at(1078, 150)} ${at(1116, 104)}C${at(1150, 62)} ${at(1180, 20)} ${at(1240, 0)}L${at(1096, 0)}C${at(1080, 60)} ${at(1062, 120)} ${at(1056, 168)}C${at(1052, 200)} ${at(1046, 230)} ${at(1040, 254)}Z`, ` opacity=".6"`);
    const j = 1035;
    s.add("a", block(j, 252, 11, 7) + poly([j - 4.4, 259], [j + 4.4, 259], [j + 3, 283], [j - 3, 283]) + poly([j - 23, 280], [j - 23, 283.4], [j - 3, 286], [j + 3, 286], [j + 23, 283.4], [j + 23, 280], [j + 3, 279], [j - 3, 279]) + disc(j, 289.5, 3.1, 3.9));
    // The Sugarloaf, Urca in front of it and the cables between.
    s.add("rock", `M${at(1262, 0)}C${at(1280, 60)} ${at(1288, 168)} ${at(1318, 204)}C${at(1340, 226)} ${at(1376, 224)} ${at(1396, 196)}C${at(1424, 152)} ${at(1432, 60)} ${at(1462, 0)}Z`);
    s.add("b", `M${at(1352, 220)}C${at(1372, 218)} ${at(1386, 212)} ${at(1396, 196)}C${at(1424, 152)} ${at(1432, 60)} ${at(1462, 0)}L${at(1372, 0)}C${at(1390, 70)} ${at(1384, 170)} ${at(1352, 220)}Z`, ` opacity=".7"`);
    s.add("b", `M${at(1306, 176)}C${at(1300, 130)} ${at(1298, 80)} ${at(1288, 44)}C${at(1302, 84)} ${at(1308, 130)} ${at(1312, 180)}Z` + `M${at(1330, 190)}C${at(1326, 140)} ${at(1326, 90)} ${at(1316, 52)}C${at(1332, 90)} ${at(1334, 140)} ${at(1336, 196)}Z`, ` opacity=".5"`);
    s.add("mid", `M${at(1120, 0)}C${at(1146, 36)} ${at(1160, 84)} ${at(1200, 96)}C${at(1240, 104)} ${at(1270, 84)} ${at(1284, 52)}C${at(1294, 30)} ${at(1304, 12)} ${at(1322, 0)}Z`);
    s.line("near", `M${at(1216, 99)}Q${at(1276, 142)} ${at(1338, 219)}M${at(1222, 99)}Q${at(1282, 138)} ${at(1344, 219)}`, 1.1, ` opacity=".75"`);
    s.add("near", block(1213, 95, 18, 9) + block(1342, 216, 20, 9) + block(1280, 143, 1.4, 9));
    s.add("pop", block(1280, 129, 26, 14));
    s.add("lit", [1270, 1277, 1284].map((x) => box(x, 134, 5, 5)).join("") + disc(1342, 228, 1.8) + disc(1213, 107, 1.6));
    // White houses along the shore and the lights of the city.
    const shore = (from, to) =>
      s.houses(row(from, to, (x) => {
        const w = between(rnd, 11, 21);
        const h = between(rnd, 18, 52);
        const { lit, dark } = panes(rnd, x, 9, w, h - 9, [5.4, 7], [2.4, 3.2], 0.3);
        return { w: w + (rnd() < 0.25 ? 12 : 1), walls: box(x, 0, w, h), lit, dark };
      }), "walls", "walls", "b");
    shore(-5, 1126);
    shore(1446, W);
    let lights = "";
    for (let i = 0; i < 90; i++) lights += disc(between(rnd, 1120, 1450), between(rnd, 13, 24), between(rnd, 0.9, 1.7));
    s.add("lit", lights);
    // The bay with reflections, and the palms on the beach.
    s.add("sea", box(0, 0, W, 15));
    let glitter = "";
    for (let i = 0; i < 130; i++) glitter += box(between(rnd, 0, W), between(rnd, 4, 13), between(rnd, 5, 20), 1);
    s.add("lit", glitter, ` opacity=".5"`);
    s.add("near", `M${at(0, 0)}L${at(0, 15)}C${at(300, 8)} ${at(700, 2)} ${at(1080, 5)}C${at(1300, 2)} ${at(1700, 2)} ${at(2100, 8)}L${at(W, 15)}L${at(W, 0)}Z` + palm(972, 150, -16, 1.1) + palm(1012, 104, 9, 0.9) + palm(1432, 132, 15, 1.05) + palm(1478, 158, -10, 1.1) + palm(760, 138, 10) + palm(700, 100, -8, 0.9) + palm(520, 146, -11) + palm(290, 124, 9) + palm(200, 150, -9) + palm(1660, 128, 10) + palm(1740, 152, -12) + palm(1960, 120, 8) + palm(2120, 148, -10) + palm(2290, 126, 9));
    return s.toString();
  },

  /** Big Ben, the Eye, Saint Paul's and a red bus on the bridge. */
  london() {
    const s = scene();
    const rnd = chance(88);
    s.add("sun", disc(C - 138, 286, 37));
    s.houses(row(0, W, terrace(rnd, 4, 7)), "far", "far", null, ` opacity=".35"`);
    // The Eye.
    const [ex, eh, er] = [1338, 124, 94];
    s.line("wheel", `M${at(ex - er, eh)}a${er} ${er} 0 1 0 ${2 * er} 0a${er} ${er} 0 1 0 ${-2 * er} 0`, 3.6);
    s.line("wheel", `M${at(ex - er + 8, eh)}a${er - 8} ${er - 8} 0 1 0 ${2 * er - 16} 0a${er - 8} ${er - 8} 0 1 0 ${16 - 2 * er} 0`, 1.3);
    const around = (count, r) => [...Array(count)].map((_, i) => [ex + Math.cos((i / count) * 2 * Math.PI) * r, eh + Math.sin((i / count) * 2 * Math.PI) * r]);
    s.line("wheel", around(28, er - 2).map(([x, h]) => `M${at(ex, eh)}L${at(x, h)}`).join(""), 0.6, ` opacity=".8"`);
    s.line("wheel", `M${at(ex, eh)}L${at(ex - 46, 0)}M${at(ex, eh)}L${at(ex + 46, 0)}`, 4.4);
    s.add("lit", around(28, er + 4).map(([x, h]) => disc(x, h, 3.3)).join("") + disc(ex, eh, 4));
    // Saint Paul's.
    const sp = 1010;
    s.add("mid", block(sp, 0, 126, 76) + block(sp, 76, 52, 34) + block(sp, 109, 58, 4) + dome(sp, 113, 50, 42) + block(sp, 153, 11, 17) + dome(sp, 170, 11, 8) + block(sp, 177, 1.9, 15) + block(sp, 184, 8, 1.9) + [-52, 52].map((d) => block(sp + d, 76, 17, 30) + roof(sp + d, 106, 17, 19)).join(""));
    s.add("lit", [-20, -12, -4, 4, 12, 20].map((d) => arch(sp + d, 82, 4, 21)).join("") + [-46, -28, 28, 46].map((d) => arch(sp + d, 42, 6.6, 17)).join(""), FAINT);
    // Westminster: bays with tall windows and a pinnacle on every other one.
    const palace = (x0, bays) => {
      const w = bays * 11;
      let lit = "";
      let rest = "";
      let tips = "";
      for (let i = 0; i < bays; i++) {
        const x = x0 + i * 11 + 5.5;
        for (const [h, t] of [[40, 15], [60, 13]]) {
          if (rnd() < 0.5) lit += pointed(x, h, 4.8, t);
          else rest += pointed(x, h, 4.8, t);
        }
        if (i % 2 === 0) tips += block(x - 5.5, 30, 2.6, 56) + roof(x - 5.5, 86, 3.6, 10);
      }
      s.add("a", box(x0, 0, w, 80) + tips);
      s.add("b", box(x0, 76, w, 3) + box(x0, 56, w, 2) + rest, ` opacity=".75"`);
      s.add("lit", lit);
    };
    palace(1086, 8);
    palace(1229, 7);
    // The Elizabeth Tower.
    const b = C + 2;
    s.add("a", block(b, 0, 46, 206));
    s.add("b", box(b + 9, 0, 14, 206));
    s.add("b", [-15, -7.5, 0, 7.5, 15].map((d) => block(b + d, 44, 2.2, 142)).join("") + [72, 104, 136, 168].map((h) => block(b, h, 46, 2)).join(""), ` opacity=".55"`);
    s.add("a", block(b, 190, 52, 46) + block(b, 236, 56, 5));
    s.add("b", box(b + 12, 190, 14, 46) + box(b + 13, 236, 15, 5));
    s.add("near", disc(b - 2, 213, 19.4));
    s.add("lit", disc(b - 2, 213, 17.4));
    s.line("near", `M${at(b - 2, 213)}L${at(b - 2, 226)}M${at(b - 2, 213)}L${at(b - 10, 208)}`, 2.1, ` stroke-linecap="round"`);
    s.add("near", [...Array(12)].map((_, i) => disc(b - 2 + Math.sin((i * Math.PI) / 6) * 14.8, 213 + Math.cos((i * Math.PI) / 6) * 14.8, 0.9)).join(""));
    s.add("a", block(b, 241, 44, 22));
    s.add("b", box(b + 9, 241, 13, 22));
    s.add("lit", [-15, -9, -3, 3, 9, 15].map((d) => pointed(b + d, 243, 3.6, 17)).join(""));
    s.add("roof", roof(b, 263, 50, 24, 24) + roof(b, 294, 26, 34, 1.4));
    s.add("a", block(b, 287, 23, 7) + [-24, 24].map((d) => block(b + d, 241, 3.4, 15) + roof(b + d, 256, 4.4, 9)).join(""));
    s.add("lit", block(b, 328, 1.8, 15) + disc(b, 334, 2.3) + [-7, 0, 7].map((d) => pointed(b + d, 268, 3.4, 9)).join(""));
    // Terraces further out, then the river and the bridge.
    s.houses(row(0, 946, terrace(rnd, 3, 5)), "mid", "b", "far");
    s.houses(row(1500, W, terrace(rnd, 3, 5)), "mid", "b", "far");
    s.add("sea", box(0, 0, W, 21));
    let glitter = "";
    for (let i = 0; i < 120; i++) glitter += box(between(rnd, 0, W), between(rnd, 3, 17), between(rnd, 4, 16), 1);
    s.add("lit", glitter, ` opacity=".5"`);
    let spans = "";
    for (let x = -20; x < W; x += 78) spans += `M${at(x, 33)}L${at(x, 0)}L${at(x + 8, 0)}L${at(x + 8, 8)}A33 20 0 0 1 ${at(x + 74, 8)}L${at(x + 78, 0)}L${at(x + 78, 33)}Z`;
    s.add("near", spans + box(0, 31, W, 5));
    let lamp = "";
    let glow = "";
    for (let x = -16; x < W; x += 78) {
      lamp += block(x, 36, 2, 20) + block(x, 52, 11, 1.6);
      glow += disc(x - 5, 56, 2.7) + disc(x + 5, 56, 2.7) + disc(x, 60, 2.7);
    }
    s.add("near", lamp);
    s.add("lit", glow);
    const bus = 1124;
    s.add("pop", `M${at(bus, 38)}L${at(bus + 52, 38)}L${at(bus + 52, 66)}Q${at(bus + 52, 70)} ${at(bus + 48, 70)}L${at(bus + 4, 70)}Q${at(bus, 70)} ${at(bus, 66)}Z`);
    s.add("lit", [0, 1, 2, 3, 4, 5].map((i) => box(bus + 4 + i * 7.6, 57, 6, 7.6)).join("") + [0, 1, 2, 3, 4].map((i) => box(bus + 4 + i * 7.6, 44, 6, 7)).join("") + disc(bus + 51, 41.6, 1.7));
    s.add("near", disc(bus + 12, 38.6, 4.4) + disc(bus + 41, 38.6, 4.4));
    return s.toString();
  },

  /** Golden domes, the bell tower of the Lavra and sunflowers. */
  kyiv() {
    const s = scene();
    const rnd = chance(102);
    s.add("sun", disc(C + 148, 300, 32));
    s.add("far", hill(-200, 760, 104) + hill(560, 1240, 86) + hill(1160, 1800, 118, 0.42) + hill(1640, 2600, 98));
    s.houses(row(0, W, tiled(rnd, 38, 76)), "mid", "mid", null, FAINT);
    const gold = (x, h, w, t, cross = 15) => {
      s.add("gold", onion(x, h, w, t));
      s.add("gold2", `M${at(x + w * 0.1, h)}C${at(x + w * 0.3, h + t * 0.2)} ${at(x + w * 0.24, h + t * 0.5)} ${at(x, h + t)}C${at(x + w * 0.04, h + t * 0.86)} ${at(x + w * 0.1, h + t * 0.75)} ${at(x + w * 0.24, h + t * 0.66)}C${at(x + w * 0.56, h + t * 0.46)} ${at(x + w * 0.62, h + t * 0.16)} ${at(x + w * 0.34, h)}Z`);
      s.add("lit", `M${at(x - w * 0.34, h + t * 0.2)}C${at(x - w * 0.4, h + t * 0.38)} ${at(x - w * 0.3, h + t * 0.52)} ${at(x - w * 0.18, h + t * 0.62)}C${at(x - w * 0.22, h + t * 0.48)} ${at(x - w * 0.3, h + t * 0.36)} ${at(x - w * 0.24, h + t * 0.2)}Z`, ` opacity=".75"`);
      const k = cross / 15;
      s.add("gold", disc(x, h + t + 1.4 * k, 2 * k) + block(x, h + t, 1.9 * k, cross) + block(x, h + t + cross * 0.6, 8.4 * k, 1.9 * k) + block(x, h + t + cross * 0.34, 5 * k, 1.5 * k));
    };
    const drum = (x, h, w, t) => {
      s.add("a", block(x, h, w, t) + block(x, h + t - 3, w + 4, 4));
      s.add("b", box(x + w * 0.16, h, w * 0.34, t) + box(x + w * 0.16, h + t - 3, w * 0.34 + 2, 4));
      const k = w / 30;
      s.add("lit", [-9, 0, 9].map((d) => arch(x + d * k, h + 4, 4.2 * k, t - 11)).join(""));
    };
    // The bell tower of the Lavra, four storeys, each slimmer than the one below.
    const t = 1016;
    for (const [w, h, rise] of [[66, 0, 74], [56, 74, 50], [47, 124, 44], [36, 168, 34]]) {
      s.add("a", block(t, h, w, rise) + block(t, h + rise - 4, w + 7, 5));
      s.add("b", box(t + w * 0.14, h, w * 0.36, rise) + box(t + w * 0.14, h + rise - 4, w * 0.36 + 3.5, 5));
      s.add("lit", arch(t - w * 0.14, h + 8, w * 0.17, rise * 0.62) + arch(t + w * 0.3, h + 8, w * 0.13, rise * 0.62));
      s.add("b", [-0.42, -0.28, 0.02].map((d) => block(t + w * d, h + 3, 2.2, rise - 8)).join(""), ` opacity=".5"`);
    }
    gold(t, 202, 34, 36, 14);
    // The cathedral: blue and white walls under seven domes.
    const c = C + 42;
    drum(c - 62, 106, 24, 32);
    gold(c - 62, 138, 31, 40, 12);
    drum(c + 62, 106, 24, 32);
    gold(c + 62, 138, 31, 40, 12);
    drum(c, 116, 40, 46);
    s.add("blue", block(c, 0, 218, 92));
    s.add("b", box(c + 78, 0, 31, 92), ` opacity=".45"`);
    s.add("a", block(c, 88, 226, 6) + [-106, -70, -34, 34, 70, 106].map((d) => block(c + d, 0, 7, 90)).join("") + block(c, 0, 62, 112) + dome(c, 112, 62, 20) + [-88, 88].map((d) => dome(c + d, 94, 40, 17)).join(""));
    s.add("b", box(c + 18, 0, 13, 112));
    s.add("near", arch(c, 0, 26, 50), ` opacity=".7"`);
    s.add("lit", arch(c, 0, 20, 45) + arch(c, 64, 12, 32) + [-88, -52, 52, 88].map((d) => arch(c + d, 44, 12, 30)).join("") + [-88, -52, 52, 88].map((d) => arch(c + d, 14, 9, 17)).join(""));
    drum(c - 92, 106, 17, 20);
    gold(c - 92, 126, 22, 28, 9);
    drum(c + 92, 106, 17, 20);
    gold(c + 92, 126, 22, 28, 9);
    gold(c, 162, 54, 64, 18);
    // Trees, and a field of sunflowers in front.
    let trees = "";
    for (let x = 14; x < W; x += between(rnd, 34, 60)) if (x < 974 || x > 1356 || (x > 1066 && x < 1118)) trees += tree(x, between(rnd, 46, 74), between(rnd, 42, 58));
    s.add("trees", trees);
    let stems = ground(15);
    let petals = "";
    let seeds = "";
    for (let x = 6; x < W; x += between(rnd, 15, 27)) {
      const h = between(rnd, 20, 46);
      const r = between(rnd, 5, 7.6);
      stems += block(x, 0, 2, h) + `M${at(x, h * 0.45)}Q${at(x + 7, h * 0.72)} ${at(x + 13, h * 0.56)}Q${at(x + 7, h * 0.4)} ${at(x, h * 0.45)}Z` + `M${at(x, h * 0.3)}Q${at(x - 7, h * 0.56)} ${at(x - 13, h * 0.42)}Q${at(x - 7, h * 0.25)} ${at(x, h * 0.3)}Z`;
      const rim = (i, k) => at(x + Math.cos((i / 9) * Math.PI + x) * r * k, h + Math.sin((i / 9) * Math.PI + x) * r * k);
      petals += `M${rim(0, 0.8)}${[...Array(9)].map((_, i) => `Q${rim(i * 2 + 1, 2)} ${rim(i * 2 + 2, 0.8)}`).join("")}Z`;
      seeds += disc(x, h, r * 0.78);
    }
    s.add("near", stems);
    s.add("pop", petals);
    s.add("seed", seeds);
    return s.toString();
  },
};

/**
 * From the horizon to the front: far, mid, near. The sights have a sunny side (a) and a shady side (b), `lit` is
 * everything that glows and `pop` a dash of colour.
 */
const colors = {
  marrakech: { sun: "#fff1cf", far: "#3f6f7c", mid: "#9a4a35", near: "#1c1a2b", a: "#e0825a", b: "#8d3b30", lit: "#ffd98a", pop: "#1f8f86" },
  rome: { sun: "#ffe3a6", far: "#b5593f", mid: "#7d3330", near: "#22161f", a: "#f0c08e", b: "#9c5440", lit: "#ffe2a0" },
  paris: { far: "#5a63a0", mid: "#2c3470", near: "#0c1130", a: "#c9a06a", b: "#1b2354", lit: "#ffe6a3" },
  valencia: { sun: "#fff0b8", far: "#c9583a", mid: "#9c3b33", near: "#2a1420", a: "#f3c795", b: "#a9573f", lit: "#ffe9a8", pop: "#2f7f9e", pop2: "#ff9a1f" },
  athens: { sun: "#fdf6dc", far: "#4c93b8", mid: "#3577a0", near: "#0b2338", a: "#f7ead0", b: "#5f86a0", rock: "#8fb0bd", walls: "#dfe9ea", lit: "#ffcf6b", pop: "#1f63b0" },
  merida: { sun: "#ffe58f", far: "#b53a62", mid: "#8f2a5c", near: "#2a0f33", a: "#f0c48f", b: "#a85c63", rock: "#f8d9a8", lit: "#fff0a8", pop: "#f2b01e", pop2: "#19a7a0" },
  rio: { sun: "#fff3bd", far: "#3a8f79", mid: "#1b5f58", near: "#08262c", a: "#fff6e0", b: "#0f4045", rock: "#4b7f70", walls: "#e9d9b4", sea: "#0e4d57", lit: "#ffe694", pop: "#e5502e" },
  london: { sun: "#f7ecd9", far: "#8a7296", mid: "#4d3f6b", near: "#171433", a: "#dcae78", b: "#8a5f5e", roof: "#3b4a63", wheel: "#d9c9d8", sea: "#2c2650", lit: "#ffe7a1", pop: "#d92414" },
  kyiv: { sun: "#fff6d8", far: "#6d9cc4", mid: "#456f9f", near: "#1d2a1f", a: "#fbf5e6", b: "#7f9dbb", blue: "#5fa4d6", gold: "#efac25", gold2: "#c07a12", trees: "#244a46", seed: "#4a2a12", lit: "#ffe79a", pop: "#ffc21a" },
};

const svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>\n`;
function save(folder, id, text) {
  fs.mkdirSync(`assets/${folder}`, { recursive: true });
  fs.writeFileSync(`assets/${folder}/${id}.svg`, text);
  console.log(`${folder}/${id}.svg ${(text.length / 1024).toFixed(1)} kB`);
}

for (const [id, draw] of Object.entries(cities)) {
  const drawing = draw().replace(/var\(--(\w+)\)/g, (_, name) => {
    if (!colors[id][name]) throw new Error(`${id} has no colour called ${name}`);
    return colors[id][name];
  });
  save("cities", id, svg(W, H, drawing));
}

/* ---------- A pattern from each country, as a strip that repeats sideways ---------- */

const fill = (color, d, more = "") => `<path d="${d}" fill="${color}"${more}/>`;
const stroke = (color, d, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"${more}/>`;
const round = (x, y, r) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
const plain = (color, w, h) => fill(color, `M0 0h${w}v${h}H0Z`);
/** An eight-pointed star: two squares on top of each other. */
const star = (x, y, r) => {
  const k = r * Math.SQRT1_2;
  return `M${n(x - k)} ${n(y - k)}h${n(2 * k)}v${n(2 * k)}h${n(-2 * k)}Z` + `M${n(x)} ${n(y - r)}L${n(x + r)} ${n(y)}L${n(x)} ${n(y + r)}L${n(x - r)} ${n(y)}Z`;
};

const patterns = {
  /** Zellige tiles. */
  marrakech() {
    const corners = (r) => [[0, 0], [48, 0], [0, 48], [48, 48]].map(([x, y]) => star(x, y, r)).join("");
    return [48, 48, plain("#1f8f86", 48, 48) + stroke("#f8e7c6", "M24 0v48M0 24h48", 2) + fill("#f8e7c6", star(24, 24, 19)) + fill("#d8623d", star(24, 24, 14)) + fill("#f8e7c6", star(24, 24, 7.4)) + fill("#153a54", star(24, 24, 4.4)) + fill("#f8e7c6", corners(13)) + fill("#153a54", corners(9.4)) + fill("#f0b13a", corners(4))];
  },
  /** The tablecloth of every trattoria. */
  rome: () => [24, 24, plain("#fffaf0", 24, 24) + fill("#d92414", "M0 0h12v24H0Z", ` opacity=".5"`) + fill("#d92414", "M0 0h24v12H0Z", ` opacity=".5"`)],
  /** Fans, as on the tiles of an old bistro. */
  paris() {
    const fan = (x, y) => fill("#16235c", round(x, y, 24)) + [23, 16, 9].map((r) => stroke("#e5bd73", round(x, y, r), 1.6)).join("") + fill("#e5bd73", round(x, y, 3.4));
    return [48, 24, plain("#16235c", 48, 24) + [[24, 0], [0, 12], [48, 12], [24, 24], [0, 36], [48, 36]].map(([x, y]) => fan(x, y)).join("")];
  },
  /** Painted azulejo tiles. */
  valencia() {
    const petals = [45, 135, 225, 315].map((deg) => `<ellipse cx="24" cy="12.5" rx="5" ry="9" fill="#1f62ab" transform="rotate(${deg} 24 24)"/>`).join("");
    const corners = (r) => [[0, 0], [48, 0], [0, 48], [48, 48]].map(([x, y]) => round(x, y, r)).join("");
    return [48, 48, plain("#fdf6e4", 48, 48) + stroke("#1f62ab", corners(16), 3.6) + fill("#f2a71e", corners(8)) + fill("#fdf6e4", corners(3.6)) + petals + [0, 90, 180, 270].map((deg) => `<path d="M24 3.5l3.6 5.4-3.6 5.4-3.6-5.4Z" fill="#f2a71e" transform="rotate(${deg} 24 24)"/>`).join("") + fill("#f2a71e", round(24, 24, 5.4)) + fill("#c8442a", round(24, 24, 2.3))];
  },
  /** The Greek key. */
  athens: () => [32, 32, plain("#f7f3e8", 32, 32) + stroke("#1a5f9e", "M0 2.5h32M0 29.5h32", 2) + stroke("#1a5f9e", "M0 24.5H32M4 24.5V7.5H27V19H11.5V13H20.5", 3.4)],
  /** Papel picado, the paper flags of a fiesta. */
  merida() {
    const flag = (x, color) => {
      const c = x + 20;
      const petals = [0, 60, 120, 180, 240, 300].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return round(c + Math.sin(a) * 6.4, 20 - Math.cos(a) * 6.4, 2.6);
      });
      const holes = petals.join("") + round(c, 20, 2) + [7, 33].map((d) => round(x + d, 11, 2) + round(x + d, 30, 2)).join("") + [13, 20, 27].map((d) => `M${x + d} 31l2.4 3.4-2.4 3.4-2.4-3.4Z`).join("") + [9, 31].map((d) => `M${x + d} 16l2.2 4-2.2 4-2.2-4Z`).join("");
      return fill(color, `M${x} 2h40v39q-4 6-8 0t-8 0t-8 0t-8 0t-8 0Z${holes}`, ` fill-rule="evenodd"`);
    };
    return [176, 48, ["#e0357a", "#19a7a0", "#f2b01e", "#7a3596"].map((color, i) => flag(2 + i * 44, color)).join("") + fill("#4a1050", "M0 1h176v1.8H0Z")];
  },
  /** The pavement along Copacabana. */
  rio() {
    const wave = (y) => `M0 ${y + 9}C12 ${y - 9} 24 ${y - 9} 36 ${y + 9}S60 ${y + 27} 72 ${y + 9}V${y + 27}C60 ${y + 45} 48 ${y + 45} 36 ${y + 27}S12 ${y + 9} 0 ${y + 27}Z`;
    return [72, 36, plain("#f8f2e2", 72, 36) + fill("#16302f", [-36, 0, 36].map(wave).join(""))];
  },
  /** A tweed check. */
  london() {
    const bars = (d) => fill("#b3241a", d(6, 7), ` opacity=".85"`) + fill("#e9dcc2", d(20, 1.6)) + fill("#4d7a68", d(27, 9), ` opacity=".7"`) + fill("#e9dcc2", d(42, 1.6));
    return [48, 48, plain("#232a4d", 48, 48) + bars((at, w) => `M${at} 0h${w}v48h${-w}Z`) + bars((at, w) => `M0 ${at}h48v${w}H0Z`)];
  },
  /** Embroidery in red and black on linen. */
  kyiv() {
    const rows = ["r......r......", ".k....rrr....k", "..k..rr.rr..k.", ".k..rr.k.rr..k", "k..rr.kkk.rr..", ".k..rr.k.rr..k", "..k..rr.rr..k.", ".k....rrr....k", "r......r......"];
    const stitch = (color) => rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === color ? `M${n(x * 4 + 0.4)} ${n(y * 4 + 0.4)}h3.2v3.2h-3.2Z` : []))).join("");
    return [56, 36, plain("#fbf6ea", 56, 36) + fill("#c3271f", stitch("r")) + fill("#1f1a1a", stitch("k"))];
  },
};

for (const [id, draw] of Object.entries(patterns)) save("patterns", id, svg(...draw()));
