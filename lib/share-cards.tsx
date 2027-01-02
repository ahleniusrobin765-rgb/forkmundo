/**
 * Share images for the tools and the evenings: 1200×630, drawn once when the site is built (app/api/og). Only our own
 * drawings and no photos, so that they never cost any traffic from Supabase. Server only.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOGO_CREAM, LOGO_PATH, LOGO_RED, LOGO_VIEWBOX } from "@/components/Logo";
import { evenings, type Evening } from "./evenings";
import { SITE_NAME, type Locale } from "./i18n";
import { eveningsDict } from "./i18n-evenings";
import { fridgeDict } from "./i18n-fridge";
import { matchDict } from "./i18n-match";
import { weekDict } from "./i18n-week";
import { pathText } from "./path";
import { tools } from "./tools";
import { WORLD, pins } from "./world";

export const CARD = { width: 1200, height: 630 };
/** Every card there is: the four tools, the cooking path with its guides, and one for each evening, by the country's id. */
export const cardNames: string[] = [...tools, "learn", "eggs", "knife", "pasta", ...evenings.map((e) => e.id)];

const CREAM = "#fff6e3";
const INK = "#1b2620";

const asset = (path: string) => readFile(join(process.cwd(), "assets", path));
export const cardFont = () => asset("fonts/gentium-book-plus-700.woff");

const picture = (svg: string | Buffer) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const drawing = async (path: string) => picture(await asset(path));

/** Some of the drawings in assets/foods.svg as pictures. */
async function foodPics(ids: string[]): Promise<string[]> {
  const sheet = (await asset("foods.svg")).toString();
  return ids.map((id) => {
    const inside = new RegExp(`<symbol id="${id}"[^>]*>(.*?)</symbol>`, "s").exec(sheet)![1];
    return picture(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${inside}</svg>`);
  });
}

/** The world map in two colours, with some countries in colours of their own. */
async function worldPic(land: string, lit: Record<string, string>, extra = ""): Promise<string> {
  const sheet = (await asset("world.svg")).toString();
  const shape = (id: string) => new RegExp(`id="${id}" d="([^"]+)"`).exec(sheet)?.[1] ?? "";
  const countries = Object.entries(lit).map(([id, color]) => `<path d="${shape(id)}" fill="${color}"/>`);
  return picture(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WORLD.width} ${WORLD.height}" width="2000" height="${(2000 * WORLD.height) / WORLD.width}"><path d="${shape("land")}" fill="${land}"/>${countries.join("")}${extra}</svg>`,
  );
}

/** A colour between two others. */
function mix(a: string, b: string, share: number): string {
  const part = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(part(a, i) * (1 - share) + part(b, i) * share).toString(16).padStart(2, "0")).join("")}`;
}

/** Keeps the last two words together, so that a name is not left alone on a line. */
const tidy = (text: string) => text.replace(/ (\S+)$/, "\u00a0$1");

function Brand({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color }}>
      <svg width={46} height={46} viewBox={LOGO_VIEWBOX}>
        <rect x="60" y="60" width="1134" height="1134" rx="150" fill={LOGO_RED} />
        <path d={LOGO_PATH} fill={LOGO_CREAM} stroke={LOGO_CREAM} strokeWidth={14} strokeLinejoin="round" />
      </svg>
      {SITE_NAME}
    </div>
  );
}

const fill = { display: "flex", position: "relative", width: "100%", height: "100%", overflow: "hidden" } as const;

/** A country's pattern along the top of its poster. */
async function strip(city: string, width: number, height: number) {
  const tile = (await asset(`patterns/${city}.svg`)).toString();
  const side = (name: string) => Number(new RegExp(`${name}="(\\d+)"`).exec(tile)![1]);
  const step = (side("width") / side("height")) * height;
  return (
    <div style={{ display: "flex", flexShrink: 0, width, height }}>
      {Array.from({ length: Math.ceil(width / step) }, (_, i) => (
        <img key={i} src={picture(tile)} alt="" width={step} height={height} />
      ))}
    </div>
  );
}

/** The city with the country's pattern above it, like the posters on the page. */
async function eveningCard(e: Evening, locale: Locale) {
  const city = await drawing(`cities/${e.city}.svg`);
  const [high, middle, low] = e.look.sky;
  return (
    <div style={{ ...fill, flexDirection: "column", background: `linear-gradient(${high}, ${mix(high, middle, 0.62)} 52%, ${middle} 68%, ${low} 95%)`, color: CREAM }}>
      <img src={city} alt="" width={2280} height={380} style={{ position: "absolute", left: 850 - 1140, bottom: -2 }} />
      {await strip(e.city, CARD.width, 44)}
      <div style={{ display: "flex", flexDirection: "column", width: 860, padding: "36px 72px" }}>
        <Brand color={CREAM} />
        <div style={{ marginTop: 30, fontSize: 84, lineHeight: 1.04, letterSpacing: -1.5 }}>{tidy(eveningsDict(locale).evenings[e.id].title)}</div>
        <div style={{ marginTop: 20, fontSize: 30, lineHeight: 1.35, color: "#ffdc9a" }}>{e.courses.map((c) => c.name[locale]).join(", ")}</div>
      </div>
    </div>
  );
}

/** Five posters on a wall. */
async function eveningsCard(locale: Locale) {
  const t = eveningsDict(locale);
  const wall = await Promise.all(
    ["rome", "merida", "marrakech", "paris", "rio"].map(async (city) => ({ e: evenings.find((e) => e.city === city)!, art: await drawing(`cities/${city}.svg`), strip: await strip(city, 197, 18) })),
  );
  return (
    <div style={{ ...fill, flexDirection: "column", padding: "44px 64px", background: "#f4eee4", color: INK }}>
      <Brand color={INK} />
      <div style={{ marginTop: 22, fontSize: 72, lineHeight: 1.08, letterSpacing: -1.2 }}>{t.title}</div>
      <div style={{ display: "flex", gap: 22, marginTop: 36 }}>
        {wall.map(({ e, art, strip }) => (
          <div key={e.id} style={{ display: "flex", flexDirection: "column", position: "relative", alignItems: "center", width: 197, height: 340, overflow: "hidden", borderRadius: 12, background: `linear-gradient(${e.look.sky[0]}, ${e.look.sky[1]} 52%, ${e.look.sky[2]} 88%)`, color: CREAM, fontSize: 32 }}>
            <img src={art} alt="" width={1350} height={225} style={{ position: "absolute", left: 98 - 675, bottom: 0 }} />
            {strip}
            <div style={{ marginTop: 18 }}>{t.evenings[e.id].city}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const LIT = "peru brazil argentina morocco italy spain france greece turkey georgia india thailand vietnam japan south-korea ethiopia nigeria hungary united-kingdom china indonesia lebanon iran".split(" ");

/** The world that lights up, and what is in the fridge on a shelf below. */
async function fridgeCard(locale: Locale) {
  const map = await worldPic("#b91c0f", Object.fromEntries(LIT.map((id) => [id, "#f0b13a"])));
  const shelf = await foodPics(["chicken", "onion", "tomato", "eggs", "lemon", "carrot", "garlic", "fish", "cheese"]);
  return (
    <div style={{ ...fill, flexDirection: "column", padding: "44px 64px", background: "#d92414", color: CREAM }}>
      <img src={map} alt="" width={1060} height={469} style={{ position: "absolute", left: 300, top: 84 }} />
      <Brand color={CREAM} />
      <div style={{ marginTop: 24, width: 640, fontSize: 76, lineHeight: 1.06, letterSpacing: -1.2 }}>{tidy(fridgeDict(locale).title)}</div>
      <div style={{ display: "flex", position: "absolute", left: 64, right: 64, bottom: 52, justifyContent: "space-between" }}>
        {shelf.map((src) => (
          <img key={src} src={src} alt="" width={92} height={92} />
        ))}
      </div>
      <div style={{ display: "flex", position: "absolute", left: 40, right: 40, bottom: 36, height: 12, borderRadius: 4, background: "#fbe6c0" }} />
    </div>
  );
}

/** Five countries and the way between them, and one bag with all of it. */
async function weekCard(locale: Locale) {
  const stops: [string, string][] = [["mexico", "#d92414"], ["morocco", "#f0a92e"], ["georgia", "#3d7d4c"], ["india", "#1f6c8c"], ["vietnam", "#84355f"]];
  const spots = stops.map(([id]) => pins[id]);
  // In units of the map, which is drawn at a fifth of its size.
  const way = spots.map(([x, y], i) => (i ? `Q${(spots[i - 1][0] + x) / 2} ${(spots[i - 1][1] + y) / 2 - 90 - Math.abs(x - spots[i - 1][0]) * 0.18} ${x} ${y}` : `M${x} ${y}`)).join("");
  const dots = spots.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="48" fill="#fffdf8"/><circle cx="${x}" cy="${y}" r="32" fill="${stops[i][1]}"/>`).join("");
  const map = await worldPic("#faf2e0", Object.fromEntries(stops), `<path d="${way}" fill="none" stroke="${INK}" stroke-width="13" stroke-dasharray="2 34" stroke-linecap="round"/>${dots}`);
  const [bread, carrot, onion, tomato, lemon, corn] = await foodPics(["bread", "springonion", "carrot", "tomato", "lemon", "corn"]);
  const inBag: [string, number, number, number, number][] = [[carrot, 54, 0, 190, -12], [bread, 148, 34, 176, 14], [corn, 6, 62, 150, -22], [onion, 196, 74, 150, 24], [tomato, 52, 116, 118, 0], [lemon, 134, 122, 108, 8]];
  return (
    <div style={{ ...fill, flexDirection: "column", padding: "44px 64px", background: "#cbe3dd", color: INK }}>
      <img src={map} alt="" width={1010} height={447} style={{ position: "absolute", left: -34, top: 186 }} />
      <Brand color={INK} />
      <div style={{ marginTop: 24, width: 700, fontSize: 84, lineHeight: 1.04, letterSpacing: -1.5 }}>{tidy(weekDict(locale).title)}</div>
      <div style={{ display: "flex", position: "absolute", right: 64, bottom: 0, width: 336, height: 470 }}>
        {inBag.map(([src, x, y, w, turn]) => (
          <img key={src} src={src} alt="" width={w} height={w} style={{ position: "absolute", left: x, top: y, transform: `rotate(${turn}deg)` }} />
        ))}
        <svg width={336} height={290} viewBox="0 0 336 290" style={{ position: "absolute", left: 0, bottom: 0 }}>
          <path d="M8 14 24 0l16 14L56 0l16 14L88 0l16 14L120 0l16 14L152 0l16 14L184 0l16 14L216 0l16 14L248 0l16 14L280 0l16 14L312 0l16 14v276H8Z" fill="#c99a5e" />
          <path d="M264 14 280 0l16 14L312 0l16 14v276h-64Z" fill="#b38347" />
          <path d="M8 52h320" stroke="#b38347" strokeWidth="3" />
        </svg>
        <div style={{ display: "flex", position: "absolute", left: 92, bottom: 84 }}>
          <svg width={100} height={100} viewBox={LOGO_VIEWBOX}>
            <path d={LOGO_PATH} fill="#7d5527" stroke="#7d5527" strokeWidth={14} strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** Two cards, one yes and one no. */
async function matchCard(locale: Locale) {
  const [front, back] = await foodPics(["tomato", "aubergine"]);
  const card = { display: "flex", position: "absolute", alignItems: "center", justifyContent: "center", width: 300, height: 390, borderRadius: 30, background: "#fffdf8", boxShadow: "0 22px 50px rgba(80, 45, 0, 0.32)" } as const;
  const button = { display: "flex", position: "absolute", alignItems: "center", justifyContent: "center", width: 108, height: 108, borderRadius: 54, boxShadow: "0 10px 26px rgba(80, 45, 0, 0.3)" } as const;
  return (
    <div style={{ ...fill, flexDirection: "column", padding: "44px 64px", background: "#f0b13a", color: INK }}>
      <Brand color={INK} />
      <div style={{ marginTop: 92, width: 640, fontSize: 88, lineHeight: 1.04, letterSpacing: -1.5 }}>{tidy(matchDict(locale).title)}</div>
      <div style={{ ...card, left: 676, top: 92, transform: "rotate(-10deg)" }}>
        <img src={back} alt="" width={190} height={190} style={{ marginRight: 46 }} />
      </div>
      <div style={{ ...card, left: 852, top: 92, transform: "rotate(7deg)" }}>
        <img src={front} alt="" width={220} height={220} />
      </div>
      <div style={{ ...button, left: 760, top: 466, background: "#fffdf8" }}>
        <svg width={44} height={44} viewBox="0 0 44 44">
          <path d="M8 8l28 28M36 8 8 36" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ ...button, left: 1008, top: 466, background: "#d92414" }}>
        <svg width={58} height={58} viewBox="0 0 24 24">
          <path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1Z" fill={CREAM} />
        </svg>
      </div>
    </div>
  );
}

const LESSON_CARDS = {
  learn: { foods: ["eggs", "onion", "cheese"], color: "#fbe3a6" },
  eggs: { foods: ["eggs"], color: "#f9dfa4" },
  knife: { foods: ["onion"], color: "#cbe3dd" },
  pasta: { foods: ["pasta"], color: "#f6c9ba" },
} as const;

/** Food on plates along a road, for the cooking path and its guides. */
async function learnCard(name: keyof typeof LESSON_CARDS, locale: Locale) {
  const t = pathText(locale);
  const { foods, color } = LESSON_CARDS[name];
  const pics = await foodPics([...foods]);
  const size = pics.length > 1 ? 210 : 400;
  return (
    <div style={{ ...fill, flexDirection: "column", padding: "44px 64px", background: color, color: INK }}>
      <Brand color={INK} />
      <div style={{ marginTop: 50, width: 640, fontSize: 84, lineHeight: 1.05, letterSpacing: -1.5 }}>{tidy(name === "learn" ? t.title : t.chapters[name].guide.title)}</div>
      {pics.map((src, i) => (
        <div
          key={src}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", position: "absolute", left: pics.length > 1 ? [900, 760, 920][i] : 744, top: pics.length > 1 ? 24 + i * 194 : 115, width: size, height: size, borderRadius: size, background: "#fffdf8", border: `${size / 16}px solid #d92414` }}
        >
          <img src={src} alt="" width={size * 0.62} height={size * 0.62} />
        </div>
      ))}
    </div>
  );
}

export async function shareCard(name: string, locale: Locale) {
  const evening = evenings.find((e) => e.id === name);
  if (evening) return eveningCard(evening, locale);
  if (name in LESSON_CARDS) return learnCard(name as keyof typeof LESSON_CARDS, locale);
  if (name === "fridge") return fridgeCard(locale);
  if (name === "week") return weekCard(locale);
  if (name === "match") return matchCard(locale);
  return eveningsCard(locale);
}
