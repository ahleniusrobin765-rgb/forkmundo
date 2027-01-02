/**
 * Shops near the visitor. Runs in the browser only: the position never leaves the device. The browser works out which
 * squares of one degree are close, loads the lists of shops for those (public/stores, made by scripts/stores/build.py)
 * and measures the distances itself.
 */
import chainData from "@/content/store-chains.json";
import type { Locale } from "./i18n";

export type Chain = { name: string; offers?: string; discount?: boolean };
const chains = chainData as Record<string, Record<string, Chain>>;

export type Point = { lat: number; lon: number };
export type Store = Point & { street: string; town: string; metres: number };
/** One chain with its shops nearby, nearest first. */
export type ChainNearby = Chain & { id: string; country: string; stores: Store[] };
export type Place = Point & { label: string; country: string; region: string };

type StoreRow = [country: string, chain: string, lat: number, lon: number, street: string, town: string];
type PlaceRow = [key: string, label: string, country: string, region: string, lat: number, lon: number, shops: number];

export const RADIUS = 25_000;
const MAX_PLACES = 6;
/** Where people who read a language are most likely to be. */
const HOME: Record<Locale, string[]> = {
  en: ["US", "GB", "CA", "AU", "IE", "NZ"],
  es: ["ES", "MX", "US"],
  fr: ["FR", "BE", "CA", "CH", "LU"],
  de: ["DE", "AT", "CH"],
};

/** A file that does not exist means that we know nothing there. Anything else that goes wrong is an error. */
async function load<T>(path: string): Promise<T[]> {
  const res = await fetch(`/stores/${path}.json`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as T[];
}

function metresBetween(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(h));
}

export async function chainsNear(at: Point): Promise<ChainNearby[]> {
  const dLat = RADIUS / 111_000;
  const dLon = dLat / Math.cos((at.lat * Math.PI) / 180);
  const squares: string[] = [];
  for (let la = Math.floor(at.lat - dLat); la <= Math.floor(at.lat + dLat); la++)
    for (let lo = Math.floor(at.lon - dLon); lo <= Math.floor(at.lon + dLon); lo++) squares.push(`c/${la}_${lo}`);
  const rows = (await Promise.all(squares.map((s) => load<StoreRow>(s)))).flat();

  const found = new Map<string, ChainNearby>();
  for (const [country, id, lat, lon, street, town] of rows) {
    const chain = chains[country]?.[id];
    const metres = metresBetween(at, { lat, lon });
    if (!chain || metres > RADIUS) continue;
    const key = `${country}:${id}`;
    const entry = found.get(key) ?? { ...chain, id: key, country, stores: [] };
    entry.stores.push({ lat, lon, street, town, metres });
    found.set(key, entry);
  }
  const all = [...found.values()];
  for (const c of all) c.stores.sort((a, b) => a.metres - b.metres);
  return all.sort((a, b) => a.stores[0].metres - b.stores[0].metres);
}

/** As norm() in scripts/stores/build.py. */
const norm = (s: string) =>
  s
    .replace(/ß/g, "ss")
    .replace(/[’'´]/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** "SW1A 1AA" → "sw1a", "M5V 3L9" → "m5v", "10115 Berlin" → "10115": the part of a postcode that the files know. */
function searchKey(text: string): string {
  const q = norm(text);
  const british = q.match(/^([a-z]{1,2}\d[a-z\d]?) ?\d[a-z]{2}$/);
  if (british) return british[1];
  const canadianOrIrish = q.match(/^([a-z]\d[a-z\d]) ?[a-z\d]{3,4}$/);
  if (canadianOrIrish) return canadianOrIrish[1];
  return q.match(/^\d{4,5}\b/)?.[0] ?? q;
}

/** Towns and postcodes that fit what the visitor typed, the likeliest first. */
export async function findPlaces(text: string, locale: Locale): Promise<Place[]> {
  const q = searchKey(text);
  if (q.length < 2) return [];
  const rows = (await load<PlaceRow>(`p/${q.slice(0, 2).replace(" ", "_")}`)).filter(([key]) => key.startsWith(q));
  const exact = rows.filter(([key]) => key === q);
  const score = ([, , country, , , , shops]: PlaceRow) => shops * (HOME[locale].includes(country) ? 20 : 1);
  return (exact.length ? exact : rows)
    .sort((a, b) => score(b) - score(a))
    .slice(0, MAX_PLACES)
    .map(([, label, country, region, lat, lon]) => ({ label, country, region, lat, lon }));
}

export function formatDistance(metres: number, country: string, locale: Locale): string {
  const miles = country === "US" || country === "GB";
  const n = metres / (miles ? 1609.34 : 1000);
  if (!miles && n < 0.95) return `${Math.max(50, Math.round(metres / 50) * 50)} m`;
  return `${n.toLocaleString(locale, { maximumFractionDigits: n < 10 ? 1 : 0 })} ${miles ? "mi" : "km"}`;
}

export const directionsHref = (s: Point) => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`;
