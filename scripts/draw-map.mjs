/**
 * Draws the world map: assets/world.svg (one shape for all land and one per country in lib/countries.ts) and
 * lib/world.ts (where on the map each country is). Run it again after adding a country:
 *
 *   npm i --no-save world-atlas@2 topojson-client@3 topojson-server@3 topojson-simplify@3 d3-geo@3 d3-geo-projection@4
 *   node scripts/draw-map.mjs
 *
 * The shapes are Natural Earth's (public domain), 1:50 million, simplified to what shows on a 1,200 px wide map.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoArea, geoCentroid, geoNaturalEarth1, geoPath } from "d3-geo";
import { geoProject } from "d3-geo-projection";
import { feature, merge } from "topojson-client";
import { topology } from "topojson-server";
import { presimplify, simplify } from "topojson-simplify";

const atlas = createRequire(import.meta.url)("world-atlas/countries-50m.json");
const WIDTH = 5000;
/** Smaller triangles than this are smoothed away, and smaller islands left out (square units of the map). */
const DETAIL = 40;
const ISLAND = 225;

/** Called something else in Natural Earth than in lib/countries.ts. */
const NAMES = {
  "united-states": "United States of America",
  "bosnia-and-herzegovina": "Bosnia and Herz.",
  "north-macedonia": "Macedonia",
  "dominican-republic": "Dominican Rep.",
  "ivory-coast": "Côte d'Ivoire",
  "south-korea": "South Korea",
};
const LEFT_OUT = new Set(["Antarctica", "Fr. S. Antarctic Lands", "Falkland Is.", "S. Geo. and the Is.", "Heard I. and McDonald Is."]);
/** Overseas parts do not light up with these. */
const MAINLAND_ONLY = new Set(["france", "netherlands"]);

/** [longitude, latitude] where the middle of the largest part is not a good place for a pin. */
const PINS = {
  france: [2.3, 46.8], norway: [9, 61.2], "united-states": [-98, 39.5], chile: [-71, -33], canada: [-105, 56], russia: [60, 60],
  sweden: [15.5, 61], finland: [26, 63.2], croatia: [16, 45.3], vietnam: [107.5, 15], malaysia: [102.3, 4.2], indonesia: [113.5, -1],
  "new-zealand": [172.5, -42], philippines: [121.8, 12.5], portugal: [-8.2, 39.6], italy: [12.5, 42.8], japan: [138.3, 36.5],
  greece: [22.3, 39.3], israel: [34.9, 31.2], "united-kingdom": [-1.6, 52.8], morocco: [-6.5, 32], netherlands: [5.4, 52.3],
  azerbaijan: [47.8, 40.3], denmark: [9.4, 56], thailand: [101, 15.5], fiji: [178, -17.8],
  // Regions, for dishes that name no country ("Middle Eastern").
  europe: [15, 50], asia: [95, 30], mena: [44, 30.5], africa: [5, 12], americas: [-80, 12], oceania: [150, -25],
};

const source = fs.readFileSync("lib/countries.ts", "utf8");
const rows = source.slice(source.indexOf("const rows"), source.indexOf("];", source.indexOf("const rows")));
const countries = [...rows.matchAll(/^\s+\["([a-z-]+)", "\w+", "[^"]*", "([^"|]+)/gm)].map(([, id, name]) => ({ id, name: NAMES[id] ?? name }));

atlas.objects.countries.geometries = atlas.objects.countries.geometries.filter((g) => !LEFT_OUT.has(g.properties.name));
const world = feature(atlas, atlas.objects.countries);
const projection = geoNaturalEarth1().rotate([-11, 0]).fitWidth(WIDTH, world);
const [[x0, y0]] = geoPath(projection).bounds(world);
const [tx, ty] = projection.translate();
projection.translate([tx - x0, ty - y0]);

// Project first (this cuts what crosses the edge of the map), then find the shared borders, then simplify.
const flat = topology({ countries: geoProject(world, projection) }, 1e5);
const { scale, translate } = flat.transform;
flat.arcs = flat.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
  });
});
delete flat.transform;
const topo = simplify(presimplify(flat), DETAIL);

const areaOf = ([ring]) => Math.abs(ring.reduce((a, [x, y], i) => { const [px, py] = ring.at(i - 1); return a + (px + x) * (py - y); }, 0) / 2);
const middleOf = ([ring]) => [0, 1].map((k) => ring.reduce((a, p) => a + p[k], 0) / ring.length);
const polygons = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates);

/** Polygons as one path with whole, relative numbers, which is small and packs well. */
function pathOf(parts) {
  let d = "";
  let [cx, cy] = [0, 0];
  for (const ring of parts.flat()) {
    const pts = ring.map(([x, y]) => [Math.round(x), Math.round(y)]).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
    if (pts.length > 1 && pts[0].join() === pts.at(-1).join()) pts.pop();
    if (pts.length < 3) continue;
    const steps = pts.slice(1).map((p, i) => `${p[0] - pts[i][0]} ${p[1] - pts[i][1]}`);
    d += `m${pts[0][0] - cx} ${pts[0][1] - cy}l${steps.join(" ")}z`;
    [cx, cy] = pts[0];
  }
  return d.replace(/ -/g, "-").replace(/^m/, "M");
}

const shapes = topo.objects.countries.geometries;
const land = merge(topo, shapes).coordinates.filter((p) => areaOf(p) > ISLAND);
const pins = {};
const paths = countries.map(({ id, name }) => {
  const shape = shapes.find((g) => g.properties.name === name);
  if (!shape) throw new Error(`No shape for ${id}: add its Natural Earth name to NAMES`);
  let parts = polygons(feature(topo, shape).geometry).sort((a, b) => areaOf(b) - areaOf(a));
  const main = middleOf(parts[0]);
  if (MAINLAND_ONLY.has(id)) parts = parts.filter((p) => Math.hypot(middleOf(p)[0] - main[0], middleOf(p)[1] - main[1]) < 250);
  parts = parts.filter((p, i) => !i || areaOf(p) > ISLAND);
  const round = polygons(world.features.find((f) => f.properties.name === name).geometry).map((coordinates) => ({ type: "Polygon", coordinates }));
  const [x, y] = projection(geoCentroid(round.sort((a, b) => geoArea(b) - geoArea(a))[0]));
  pins[id] = [x, y];
  // Singapore and the like are drawn as a dot.
  const r = 16;
  const d = areaOf(parts[0]) < ISLAND ? `M${Math.round(x) - r} ${Math.round(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z` : pathOf(parts);
  return `<path id="${id}" d="${d}"/>`;
});
for (const [id, place] of Object.entries(PINS)) pins[id] = projection(place);

const height = Math.ceil(Math.max(...land.flatMap(([ring]) => ring.map((p) => p[1]))));
fs.writeFileSync("assets/world.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}"><path id="land" d="${pathOf(land)}"/>${paths.join("")}</svg>\n`);
fs.writeFileSync(
  "lib/world.ts",
  `/** Drawn by scripts/draw-map.mjs together with assets/world.svg. Do not edit by hand. */
export const WORLD = { width: ${WIDTH}, height: ${height} };

/** Where on the map each country and region in lib/countries.ts has its pin. */
export const pins: Record<string, [x: number, y: number]> = {
${Object.entries(pins).map(([id, p]) => `  ${/-/.test(id) ? `"${id}"` : id}: [${p.map(Math.round).join(", ")}],`).join("\n")}
};
`,
);
console.log(`${countries.length} countries, ${Math.round(fs.statSync("assets/world.svg").size / 1024)} kB`);
