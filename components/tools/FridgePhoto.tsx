"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { keyOf, type Find } from "@/lib/fridge";
import type { PhotoError } from "@/lib/fridge-photo";
import type { FridgeDoorDict } from "@/lib/i18n-fridge-door";
import type { Locale } from "@/lib/i18n";
import { pictureOf } from "@/lib/kitchen/places";
import { placeLabels } from "@/lib/label-spots";
import { FoodPic } from "./FoodPic";
import type { Shot } from "./usePhotos";

/** A food on the photo. */
export type Pointed = Find & { x: number; y: number; on: boolean };

/** How wide a name gets, in pixels: the stickers are placed before they are drawn. */
let pen: CanvasRenderingContext2D | null = null;
function widthOf(name: string, font: string): number {
  pen ??= document.createElement("canvas").getContext("2d");
  if (!pen) return name.length * 8;
  pen.font = font;
  return pen.measureText(name).width;
}

/** What is worth another try with the same photo. */
const PASSING: PhotoError[] = ["failed", "busy", "network"];

/** A photo with a magnet. Each food in it has a sticker with its drawing or its name, which ticks it on and off. */
export function FridgePhoto({
  shot,
  foods,
  t,
  locale,
  onToggle,
  onAgain,
  onRemove,
}: {
  shot: Shot;
  foods: Pointed[];
  t: FridgeDoorDict;
  locale: Locale;
  onToggle: (food: Pointed) => void;
  onAgain: () => void;
  onRemove: () => void;
}) {
  const print = useRef<HTMLDivElement>(null);
  const [{ width, height, font }, setSize] = useState({ width: 0, height: 0, font: "" });
  useLayoutEffect(() => {
    const el = print.current!;
    // The font of .photo-sticker.
    const size = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.8;
    const font = `700 ${size}px ${getComputedStyle(el).fontFamily}`;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight, font });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const { state } = shot;
  const busy = state === "opening" || state === "reading";
  // Smaller on a small photo, but never so small that a finger misses them.
  const round = Math.round(Math.max(30, Math.min(44, Math.sqrt(width * height) / 8.8)));
  const stickers = foods.map((food) => {
    const pic = pictureOf(food);
    return {
      food,
      pic,
      x: food.x * width,
      y: food.y * height,
      width: pic ? round : Math.min(width * 0.6, Math.ceil(widthOf(food.name, font)) + 24),
      height: pic ? round : 28,
    };
  });
  const places = placeLabels(stickers, width, height);

  return (
    <figure className={`door-photo ${state}`}>
      <figcaption>
        <p role="status">
          {busy ? (
            <>
              <strong>{t.photo.looking}</strong> {t.photo.kept}
            </>
          ) : state !== "done" ? (
            t.photo.errors[state]
          ) : foods.length ? (
            <>
              <strong>{t.found(foods.length)}</strong> {t.photo.wrong}
            </>
          ) : (
            t.photo.none
          )}
        </p>
        {PASSING.some((e) => e === state) ? (
          <button type="button" onClick={onAgain}>
            {t.photo.again}
          </button>
        ) : state === "limitGuest" ? (
          <a href={`/${locale}/studio`} rel="nofollow">
            {t.photo.logIn}
          </a>
        ) : null}
      </figcaption>
      <div className="photo-print" ref={print} style={{ "--w": shot.width, "--h": shot.height } as React.CSSProperties}>
        {shot.src ? (
          // The visitor's own photo, which is only in this browser.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shot.src} alt={t.photo.alt} />
        ) : null}
        {width ? (
          <>
            <svg className="photo-lines" width={width} height={height} aria-hidden="true">
              {stickers.map((s, i) => (
                <g key={keyOf(s.food)} className={s.food.on ? undefined : "off"}>
                  <line x1={s.x} y1={s.y} x2={places[i].x} y2={places[i].y} />
                  <circle cx={s.x} cy={s.y} r="4.5" />
                </g>
              ))}
            </svg>
            {stickers.map((s, i) => (
              <button
                key={keyOf(s.food)}
                type="button"
                className={`photo-sticker${s.pic ? "" : " word"}`}
                style={{ left: places[i].x, top: places[i].y, width: s.width, height: s.height }}
                aria-pressed={s.food.on}
                aria-label={s.food.name}
                title={s.food.name}
                onClick={() => onToggle(s.food)}
              >
                {s.pic ? <FoodPic id={s.pic} /> : <span>{s.food.name}</span>}
              </button>
            ))}
          </>
        ) : null}
      </div>
      <button type="button" className="kitchen-close" onClick={onRemove} aria-label={t.photo.remove}>
        ×
      </button>
    </figure>
  );
}
