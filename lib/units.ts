import type { Locale } from "./i18n";
import type { Unit } from "./recipes";

export type UnitSystem = "metric" | "us";

const FRACTIONS: [number, string][] = [
  [0, ""],
  [1 / 8, "⅛"],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [1 / 2, "½"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
  [1, ""],
];

/** 1.5 → "1 ½", 0.33 → "⅓", 2 → "2". Rounds to the nearest common kitchen fraction. */
export function toFraction(value: number): string {
  let whole = Math.floor(value);
  const rest = value - whole;
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) {
    if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f;
  }
  if (best[0] === 1) {
    whole += 1;
    best = FRACTIONS[0];
  }
  if (whole === 0 && !best[1]) return value > 0 ? "⅛" : "0";
  if (whole === 0) return best[1];
  return best[1] ? `${whole} ${best[1]}` : String(whole);
}

function formatDecimal(value: number, locale: Locale, maxDigits = 1): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: maxDigits }).format(value);
}

function roundWeight(g: number): number {
  if (g < 20) return Math.round(g);
  if (g < 1000) return Math.round(g / 5) * 5;
  return Math.round(g / 10) * 10;
}

type Labels = { one: string; many: string };
const unitLabels: Record<Locale, Partial<Record<Unit | "cup" | "oz" | "lb", Labels>>> = {
  en: {
    tsp: { one: "tsp", many: "tsp" },
    tbsp: { one: "tbsp", many: "tbsp" },
    clove: { one: "clove", many: "cloves" },
    pinch: { one: "pinch", many: "pinches" },
    can: { one: "can", many: "cans" },
    bunch: { one: "bunch", many: "bunches" },
    slice: { one: "slice", many: "slices" },
    cup: { one: "cup", many: "cups" },
    oz: { one: "oz", many: "oz" },
    lb: { one: "lb", many: "lb" },
  },
  es: {
    tsp: { one: "cdta.", many: "cdtas." },
    tbsp: { one: "cda.", many: "cdas." },
    clove: { one: "diente", many: "dientes" },
    pinch: { one: "pizca", many: "pizcas" },
    can: { one: "lata", many: "latas" },
    bunch: { one: "manojo", many: "manojos" },
    slice: { one: "rebanada", many: "rebanadas" },
  },
  fr: {
    tsp: { one: "c. à café", many: "c. à café" },
    tbsp: { one: "c. à soupe", many: "c. à soupe" },
    clove: { one: "gousse", many: "gousses" },
    pinch: { one: "pincée", many: "pincées" },
    can: { one: "boîte", many: "boîtes" },
    bunch: { one: "botte", many: "bottes" },
    slice: { one: "tranche", many: "tranches" },
  },
  de: {
    tsp: { one: "TL", many: "TL" },
    tbsp: { one: "EL", many: "EL" },
    clove: { one: "Zehe", many: "Zehen" },
    pinch: { one: "Prise", many: "Prisen" },
    can: { one: "Dose", many: "Dosen" },
    bunch: { one: "Bund", many: "Bund" },
    slice: { one: "Scheibe", many: "Scheiben" },
  },
};

/** Words that join a unit and the ingredient name ("2 cloves garlic" vs "2 dientes de ajo"). */
const joiner: Record<Locale, string> = { en: "", es: "de", fr: "de", de: "" };

function label(locale: Locale, unit: Unit | "cup" | "oz" | "lb", value: number): string {
  const l = unitLabels[locale][unit] ?? unitLabels.en[unit];
  if (!l) return unit;
  return value > 1 ? l.many : l.one;
}

export type FormattedAmount = { amount: string; joiner: string };

/**
 * Formats a quantity for display. Returns the amount text ("350 g", "1 ½ cups", "2 cloves")
 * and an optional connecting word for es/fr ("de").
 */
export function formatAmount(
  qty: number | null,
  unit: Unit | null,
  scale: number,
  locale: Locale,
  system: UnitSystem,
): FormattedAmount {
  if (qty === null) return { amount: "", joiner: "" };
  const v = qty * scale;
  const useUs = system === "us" && locale === "en";
  const join = (u: Unit | null) => (u && u !== "pc" ? joiner[locale] : "");

  switch (unit) {
    case "g":
    case "kg": {
      const grams = unit === "kg" ? v * 1000 : v;
      if (useUs) {
        const oz = grams / 28.35;
        if (oz >= 16) {
          const lb = Math.round((oz / 16) * 4) / 4;
          return { amount: `${toFraction(lb)} ${label(locale, "lb", lb)}`, joiner: "" };
        }
        const rounded = oz < 4 ? Math.round(oz * 2) / 2 : Math.round(oz);
        return { amount: `${toFraction(Math.max(rounded, 0.25))} oz`, joiner: "" };
      }
      if (grams >= 1000) return { amount: `${formatDecimal(grams / 1000, locale, 2)} kg`, joiner: join("g") };
      return { amount: `${roundWeight(grams)} g`, joiner: join("g") };
    }
    case "ml":
    case "l": {
      const ml = unit === "l" ? v * 1000 : v;
      if (useUs) {
        if (ml >= 60) {
          const cups = ml / 240;
          return { amount: `${toFraction(cups)} ${label(locale, "cup", cups)}`, joiner: "" };
        }
        if (ml >= 15) {
          const tbsp = ml / 15;
          return { amount: `${toFraction(tbsp)} tbsp`, joiner: "" };
        }
        const tsp = ml / 5;
        return { amount: `${toFraction(tsp)} tsp`, joiner: "" };
      }
      if (ml >= 1000) return { amount: `${formatDecimal(ml / 1000, locale, 2)} l`, joiner: join("ml") };
      const rounded = ml < 50 ? Math.round(ml) : Math.round(ml / 5) * 5;
      return { amount: `${rounded} ml`, joiner: join("ml") };
    }
    case null:
    case "pc":
      return { amount: toFraction(v), joiner: "" };
    default:
      return { amount: `${toFraction(v)} ${label(locale, unit, v)}`, joiner: join(unit) };
  }
}

/** Oven temperature: °C → rounded °F (nearest 25). */
export function cToF(c: number): number {
  return Math.round(((c * 9) / 5 + 32) / 25) * 25;
}

/** Replaces {{t:200}} and {{cm:23}} tokens in step text. */
export function renderStepTokens(text: string, locale: Locale, system: UnitSystem): string {
  return text
    .replace(/\{\{t:(\d+)\}\}/g, (_, c: string) => {
      const n = Number(c);
      if (locale !== "en") return `${n} °C`;
      return system === "us" ? `${cToF(n)}°F (${n}°C)` : `${n}°C (${cToF(n)}°F)`;
    })
    .replace(/\{\{cm:(\d+)(?:x(\d+))?\}\}/g, (_, a: string, b?: string) => {
      const cm = b ? `${a} × ${b} cm` : `${a} cm`;
      if (locale !== "en") return cm;
      const inch = (n: string) => Math.round(Number(n) / 2.54);
      const inches = b ? `${inch(a)} × ${inch(b)} in` : `${inch(a)} in`;
      return system === "us" ? `${inches} (${cm})` : `${cm} (${inches})`;
    });
}

/** Plain-text ingredient line in metric, used for structured data. */
export function ingredientLine(
  qty: number | null,
  unit: Unit | null,
  name: string,
  locale: Locale,
): string {
  const { amount, joiner: j } = formatAmount(qty, unit, 1, locale, "metric");
  if (!amount) return name;
  const needsElision = locale === "fr" && j === "de" && /^[aeiouyhâêéèîôûœ]/i.test(name);
  const link = needsElision ? "d’" : j ? `${j} ` : "";
  return `${amount} ${link}${name}`.trim();
}
