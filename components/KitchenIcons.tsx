import type { DrinkKind } from "@/lib/drinks";

/** The four-point star used for everything the AI does. */
export function Sparkle({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} focusable="false">
      <path
        d="M12 1.8c.5 4.6 2.1 7.4 4.3 8.6 1.4.8 3.3 1.2 5.9 1.6-2.6.4-4.5.8-5.9 1.6-2.2 1.2-3.8 4-4.3 8.6-.5-4.6-2.1-7.4-4.3-8.6C6.3 12.8 4.4 12.4 1.8 12c2.6-.4 4.5-.8 5.9-1.6C9.9 9.2 11.5 6.4 12 1.8Z"
        fill="currentColor"
      />
      <path
        d="M19.6 2.4c.2 1.5.7 2.4 1.4 2.8.4.3 1 .4 1.8.5-.8.1-1.4.2-1.8.5-.7.4-1.2 1.3-1.4 2.8-.2-1.5-.7-2.4-1.4-2.8-.4-.3-1-.4-1.8-.5.8-.1 1.4-.2 1.8-.5.7-.4 1.2-1.3 1.4-2.8Z"
        fill="currentColor"
        opacity=".7"
      />
    </svg>
  );
}

export function SwapIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RemoveIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6 12h12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function CloseIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Liquid colour and soft background for each kind of drink. */
export const drinkColors: Record<DrinkKind, { liquid: string; tint: string }> = {
  redWine: { liquid: "#8e1f33", tint: "#f9e4e7" },
  whiteWine: { liquid: "#e3c75c", tint: "#fbf3d8" },
  roseWine: { liquid: "#ef94a0", tint: "#fde8eb" },
  sparkling: { liquid: "#ecc94f", tint: "#fcf3d6" },
  beer: { liquid: "#df9a2f", tint: "#fcefd6" },
  cider: { liquid: "#cfb043", tint: "#f5f1d8" },
  cocktail: { liquid: "#e2577a", tint: "#fce4ea" },
  spirit: { liquid: "#b0662a", tint: "#f6e7d8" },
  soft: { liquid: "#86c79b", tint: "#e2f3e7" },
  tea: { liquid: "#c48543", tint: "#f5ead9" },
  coffee: { liquid: "#6b432b", tint: "#f0e6dc" },
};

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** A small drawing of the glass or cup for a kind of drink. */
export function DrinkGlass({ kind, size = 44 }: { kind: DrinkKind; size?: number }) {
  const liquid = drinkColors[kind].liquid;
  let art: React.ReactNode;
  switch (kind) {
    case "redWine":
    case "whiteWine":
    case "roseWine":
      art = (
        <>
          <path d="M13.6 14h20.8c-.7 6.4-3.6 11.3-10.4 12.6-6.8-1.3-9.7-6.2-10.4-12.6Z" fill={liquid} />
          <path d="M13 5h22c.6 9-1.2 19.6-11 21.2C14.2 24.6 12.4 14 13 5Z" {...stroke} />
          <path d="M24 26.2V41M16.5 42.5h15" {...stroke} />
          <path d="M16.5 8.5c-.2 3 .1 5.6.9 7.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".7" fill="none" />
        </>
      );
      break;
    case "sparkling":
      art = (
        <>
          <path d="M19.3 10h9.4c.1 6.6-.8 11.4-4.7 13.8-3.9-2.4-4.8-7.2-4.7-13.8Z" fill={liquid} />
          <circle cx="22.4" cy="19" r="1" fill="#fff" />
          <circle cx="25.4" cy="15.6" r=".9" fill="#fff" />
          <circle cx="23" cy="12.6" r=".8" fill="#fff" />
          <path d="M19 4h10c.5 9.2 0 17.4-5 20.3-5-2.9-5.5-11.1-5-20.3Z" {...stroke} />
          <path d="M24 24.3V41M17 42.5h14" {...stroke} />
        </>
      );
      break;
    case "beer":
    case "cider":
      art = (
        <>
          <path d="M15.2 15h17.6l-1.9 24.2a1.8 1.8 0 0 1-1.8 1.6H18.9a1.8 1.8 0 0 1-1.8-1.6L15.2 15Z" fill={liquid} />
          {kind === "beer" ? (
            <path
              d="M13.6 12.8c-.3-2.6 1.6-4.4 3.9-3.9.9-2.1 3.9-2.7 5.6-1.1 1.6-1.6 4.7-1.3 5.7.8 2.3-.6 4.4 1.1 4 4.2-.4 1.6-1.6 2.4-3 2.4H16.4c-1.5 0-2.6-.9-2.8-2.4Z"
              fill="#fff8e8"
              {...{ stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const }}
            />
          ) : (
            <>
              <circle cx="21" cy="30" r="1" fill="#fff" opacity=".9" />
              <circle cx="26" cy="24" r=".9" fill="#fff" opacity=".9" />
              <circle cx="23" cy="20" r=".8" fill="#fff" opacity=".9" />
            </>
          )}
          <path d="M14 8.5h20l-2.6 31a2 2 0 0 1-2 1.8H18.6a2 2 0 0 1-2-1.8L14 8.5Z" {...stroke} />
        </>
      );
      break;
    case "cocktail":
      art = (
        <>
          <path d="M14.2 12.5h19.6L24 23.4 14.2 12.5Z" fill={liquid} />
          <path d="M10 8.5h28L24 24 10 8.5Z" {...stroke} />
          <path d="M24 24v16.5M17 42h14" {...stroke} />
          <path d="M31.5 3.5 25 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <circle cx="28.4" cy="8.6" r="2.6" fill="#7aa04a" stroke="currentColor" strokeWidth="1.4" />
        </>
      );
      break;
    case "spirit":
      art = (
        <>
          <path d="M13.9 27h20.2l-1 11.2a1.8 1.8 0 0 1-1.8 1.6H16.7a1.8 1.8 0 0 1-1.8-1.6l-1-11.2Z" fill={liquid} />
          <rect x="18" y="21" width="9" height="9" rx="1.6" transform="rotate(-12 22.5 25.5)" fill="#eef7fb" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 16h24l-1.9 22.4a2 2 0 0 1-2 1.8H15.9a2 2 0 0 1-2-1.8L12 16Z" {...stroke} />
        </>
      );
      break;
    case "soft":
      art = (
        <>
          <path d="M16.4 17h15.2l-1.6 22a1.8 1.8 0 0 1-1.8 1.6h-8.4a1.8 1.8 0 0 1-1.8-1.6l-1.6-22Z" fill={liquid} />
          <circle cx="21" cy="33" r="1" fill="#fff" />
          <circle cx="25.5" cy="27" r=".9" fill="#fff" />
          <circle cx="22.5" cy="22" r=".8" fill="#fff" />
          <path d="M28.5 3 23.5 31" stroke="#e2577a" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M15 10h18l-2 29.2a2 2 0 0 1-2 1.8h-10a2 2 0 0 1-2-1.8L15 10Z" {...stroke} />
          <circle cx="33" cy="10" r="4.6" fill="#f6d34a" stroke="currentColor" strokeWidth="1.5" />
          <path d="M33 5.8v8.4M29.2 10h7.6" stroke="currentColor" strokeWidth="1" opacity=".5" />
        </>
      );
      break;
    case "tea":
    case "coffee":
      art = (
        <>
          <path d="M11.4 22h21.2v2.4c0 6-4.6 10.6-10.6 10.6s-10.6-4.6-10.6-10.6V22Z" fill={liquid} />
          <path d="M10 19.5h24v5c0 7-5.4 12.5-12 12.5S10 31.5 10 24.5v-5Z" {...stroke} />
          <path d="M34 22.5h2.2a4.3 4.3 0 0 1 0 8.6H33" {...stroke} />
          <path d="M7.5 41h29" {...stroke} />
          {kind === "tea" ? (
            <>
              <path d="M17.5 19.5c-.6-3-1.4-5.4-2.6-7.4" stroke="currentColor" strokeWidth="1.3" fill="none" />
              <rect x="11.4" y="7.2" width="5.6" height="5.4" rx="1" fill="#e8d9a8" stroke="currentColor" strokeWidth="1.4" />
            </>
          ) : (
            <>
              <path d="M18 15c-1.8-1.8 1.8-3.6 0-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" opacity=".6" />
              <path d="M24 15c-1.8-1.8 1.8-3.6 0-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" opacity=".6" />
            </>
          )}
        </>
      );
      break;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {art}
    </svg>
  );
}

/** A simmering pot with rising steam, shown while the AI rewrites a recipe. */
export function SimmeringPot() {
  return (
    <svg className="pot" viewBox="0 0 160 130" aria-hidden="true" focusable="false">
      <g className="pot-steam">
        <path d="M58 44c-8-8 8-14 0-24" />
        <path d="M80 40c-8-8 8-14 0-24" />
        <path d="M102 44c-8-8 8-14 0-24" />
      </g>
      <g className="pot-spark">
        <path d="M128 22c.6 5 2.2 7 6 7.6-3.8.6-5.4 2.6-6 7.6-.6-5-2.2-7-6-7.6 3.8-.6 5.4-2.6 6-7.6Z" />
        <path d="M30 30c.4 3.4 1.5 4.8 4.2 5.2-2.7.4-3.8 1.8-4.2 5.2-.4-3.4-1.5-4.8-4.2-5.2 2.7-.4 3.8-1.8 4.2-5.2Z" />
      </g>
      <g className="pot-lid">
        <path d="M34 62c4-10 22-16 46-16s42 6 46 16Z" />
        <rect x="72" y="38" width="16" height="9" rx="4.5" />
      </g>
      <path className="pot-body" d="M30 64h100v34c0 12-9 20-21 20H51c-12 0-21-8-21-20V64Z" />
      <path className="pot-band" d="M30 76h100" />
      <path className="pot-handle" d="M30 72h-12a6 6 0 0 0 0 12h12M130 72h12a6 6 0 0 1 0 12h-12" />
      <path className="pot-flame" d="M60 126c0-5 4-6 4-11 3 3 5 6 5 11M91 126c0-5 4-6 4-11 3 3 5 6 5 11" />
    </svg>
  );
}
