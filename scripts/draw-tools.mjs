/**
 * Draws the pictures on the tool cards (components/tools/ToolCards.tsx): a full fridge, a full bag and two dishes to
 * choose between, all with the food from assets/foods.svg. After a change: node scripts/draw-tools.mjs
 */
import fs from "node:fs";

const sheet = fs.readFileSync("assets/foods.svg", "utf8");
/** One of the foods, `size` wide with its corner in x, y. */
function food(id, x, y, size, turn = 0) {
  const inside = new RegExp(`<symbol id="${id}"[^>]*>(.*?)</symbol>`, "s").exec(sheet)[1];
  const scale = Math.round((size / 64) * 1000) / 1000;
  return `<g transform="translate(${x} ${y}) scale(${scale})${turn ? ` rotate(${turn} 32 32)` : ""}">${inside}</g>`;
}
const box = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

function save(name, width, height, ...parts) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${parts.join("")}</svg>\n`;
  fs.mkdirSync("assets/tools", { recursive: true });
  fs.writeFileSync(`assets/tools/${name}.svg`, svg);
  console.log(name, svg.length);
}

/* The fridge: cream enamel, three glass shelves. It stands on the lower edge of the card. */
{
  const rows = [
    ["chicken", "eggs", "milk"],
    ["lemon", "fish", "cheese"],
    ["tomato", "carrot", "broccoli"],
  ];
  const shelves = rows.flatMap((ids, r) => {
    const floor = 112 + r * 58;
    return [...ids.map((id, i) => food(id, 34 + i * 52, floor - 47, 48)), box(28, floor, 164, 5, 2, "#8fb3b5"), box(28, floor, 164, 1.6, 0.8, "#f4fbfa")];
  });
  save(
    "fridge", 228, 244,
    box(22, 12, 196, 260, 28, "#9d1a10"),
    box(10, 6, 200, 266, 28, "#fbe6c0"),
    box(10, 6, 200, 266, 28, "none").replace('fill="none"', 'fill="none" stroke="#f1d49f" stroke-width="3"'),
    box(146, 26, 44, 8, 4, "#8f9b98"), box(146, 26, 44, 3, 1.5, "#f6f8f7"),
    box(24, 50, 172, 230, 16, "#aecbca"),
    box(28, 54, 164, 230, 13, "#d9ebe9"),
    ...shelves,
  );
}

/* The bag: brown paper with a saw-toothed edge. */
{
  const edge = (from, to, y) => {
    let d = `M${from} ${y + 9}`;
    for (let x = from, up = true; x < to; x += 10, up = !up) d += `L${x + 10} ${up ? y : y + 9}`;
    return d;
  };
  save(
    "week", 228, 244,
    food("springonion", 52, 0, 122, -10), food("bread", 104, 18, 114, 16), food("corn", 8, 36, 96, -24),
    food("carrot", 132, 50, 92, 26), food("tomato", 40, 74, 76), food("lemon", 96, 78, 70, 8),
    shape(`${edge(14, 214, 110)}V250H14Z`, "#c99a5e"),
    shape(`${edge(174, 214, 110)}V250H174Z`, "#b38347"),
    line("M15 144H213", "#b38347", 2),
    // The fork from the logo.
    `<g transform="translate(64 158) scale(.05)">${shape(fs.readFileSync("components/Logo.tsx", "utf8").match(/LOGO_PATH =\s*"([^"]+)"/)[1], "#7d5527")}</g>`,
  );
}

/* Two dishes: one no, one yes. */
{
  const card = (x, y, turn, id, size, paper) =>
    `<g transform="rotate(${turn} ${x + 62} ${y + 82})">${box(x - 1, y + 5, 127, 164, 15, "#3a2500").replace("/>", ' opacity=".17"/>')}${box(x, y, 124, 164, 15, paper)}${food(id, x + 62 - size / 2, y + 74 - size / 2, size)}</g>`;
  const button = (x, y, fill, mark) => `<circle cx="${x}" cy="${y + 4}" r="25" opacity=".16"/><circle cx="${x}" cy="${y}" r="25" fill="${fill}"/>${mark}`;
  save(
    "match", 228, 244,
    card(12, 22, -10, "aubergine", 80, "#f8ecd3"),
    card(94, 18, 7, "tomato", 92, "#fffdf8"),
    button(56, 202, "#fffdf8", line("M47 193l18 18M65 193l-18 18", "#1b2620", 4.4)),
    button(162, 206, "#d92414", `<path transform="translate(145.5 189.5) scale(1.375)" d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1Z" fill="#fff6e3"/>`),
  );
}
