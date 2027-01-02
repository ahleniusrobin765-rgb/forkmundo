/** A food business and what it sells: shared by the public pages and the studio. Stored in `businesses` (0010). */
import { cleanUrl, readImage } from "./profile";
import type { Locale } from "./i18n";
import { isUpload } from "./uploads";

export const businessKinds = ["producer", "restaurant", "shop", "caterer", "other"] as const;
export type BusinessKind = (typeof businessKinds)[number];

/** What the big button on the page says. It always opens the business's own website. */
export const businessButtons = ["shop", "order", "book", "visit"] as const;
export type BusinessButton = (typeof businessButtons)[number];

export const currencies = ["EUR", "USD", "GBP", "CHF", "CAD", "AUD", "MXN", "SEK", "NOK", "DKK", "PLN", "NZD", "ARS", "COP", "CLP", "JPY", "INR"] as const;
export type Currency = (typeof currencies)[number];

export const MAX_PRODUCTS = 12;

export type Product = {
  name: string;
  /** Size, kind, number of portions, … */
  detail: string;
  price: number | null;
  /** The price before a sale; only kept when it is higher. */
  oldPrice: number | null;
  /** Discount code to use in the business's own shop. */
  code: string;
  /** Where to buy it. Empty means the business's own address. */
  url: string;
  image: string | null;
};

export type Business = {
  name: string;
  kind: BusinessKind;
  about: string;
  /** Town and country, or where meals are picked up. */
  place: string;
  url: string;
  button: BusinessButton;
  currency: Currency;
  products: Product[];
};

export const emptyProduct = (): Product => ({ name: "", detail: "", price: null, oldPrice: null, code: "", url: "", image: null });

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);
const price = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 && v < 10_000_000 ? Math.round(v * 100) / 100 : null);

function readProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = text(r.name, 60);
  if (!name) return null;
  const now = price(r.price);
  const before = price(r.oldPrice);
  const image = readImage(r.image);
  return {
    name,
    detail: text(r.detail, 80),
    price: now,
    oldPrice: now && before && before > now ? before : null,
    code: text(r.code, 24),
    url: cleanUrl(text(r.url, 500)) ?? "",
    // A photo on another website could be swapped after the approval.
    image: image && isUpload(image) ? image : null,
  };
}

/** Keeps only what is valid, whatever was stored. Both the editor's review and the public page read through this. */
export function readBusiness(raw: unknown): Business | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  return {
    name: text(r.name, 60),
    kind: oneOf(businessKinds, r.kind, "other"),
    about: text(r.about, 600),
    place: text(r.place, 80),
    url: cleanUrl(text(r.url, 500)) ?? "",
    button: oneOf(businessButtons, r.button, "visit"),
    currency: oneOf(currencies, r.currency, "EUR"),
    products: (Array.isArray(r.products) ? r.products : []).slice(0, MAX_PRODUCTS).flatMap((p) => readProduct(p) ?? []),
  };
}

/** What is missing before the page can be sent for approval. */
export function businessProblems(b: Business): string[] {
  const out: string[] = [];
  if (b.name.length < 2) out.push("Write the name of the business.");
  if (b.about.length < 40) out.push("Describe the business in at least 40 characters.");
  if (!b.url) out.push("Add the address of your website, shop or booking page.");
  return out;
}

export function formatPrice(amount: number, currency: Currency, locale: Locale): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: Number.isInteger(amount) ? 0 : undefined }).format(amount);
}

/** Whole per cent off, or null when it is too little to mention. */
export function discountOf(p: Pick<Product, "price" | "oldPrice">): number | null {
  if (!p.price || !p.oldPrice) return null;
  const off = Math.round((1 - p.price / p.oldPrice) * 100);
  return off >= 5 ? off : null;
}

const words = (s: string) => new Set((s.toLowerCase().match(/\p{L}{4,}/gu) ?? []).map((w) => w.replace(/(es|s|n)$/, "")));

/** The products for a recipe page: those that the ingredient list mentions first. */
export function productsFor(products: Product[], ingredients: string[], count = 4): Product[] {
  const used = words(ingredients.join(" "));
  const score = (p: Product) => [...words(p.name)].filter((w) => used.has(w)).length;
  return products
    .map((p, i) => ({ p, i, score: score(p) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, count)
    .map(({ p }) => p);
}
