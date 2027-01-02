"use client";

import { useEffect, useRef, useState } from "react";
import world from "@/assets/world.svg";
import { Pic } from "@/components/Pic";
import { MAP_RATIO, placePins, spotOf, viewBox } from "@/lib/map-pins";
import { isCountry } from "@/lib/countries";
import { FoodPic } from "./FoodPic";

export type MapDish = {
  id: string;
  title: string;
  image?: string;
  place: { id: string; name: string };
  /** The country and the edge of its photo in this colour instead of the map's own. */
  color?: string;
};

/** The way from country to country as arcs, in pixels. */
function routeOf(places: string[], width: number): string {
  const stops = places.flatMap((id) => spotOf(id) ?? []).map((s) => ({ x: s.x * width, y: (s.y * width) / MAP_RATIO }));
  const at = (n: number) => Math.round(n * 10) / 10;
  return stops
    .map((s, i) => {
      if (!i) return `M${at(s.x)} ${at(s.y)}`;
      const from = stops[i - 1];
      const far = Math.hypot(s.x - from.x, s.y - from.y);
      return `Q${at((from.x + s.x) / 2)} ${at((from.y + s.y) / 2 - Math.min(width * 0.13, 10 + far * 0.3))} ${at(s.x)} ${at(s.y)}`;
    })
    .join("");
}

/**
 * The world with countries lit up. Each lit country gets the photo of its first dish as a pin where there is room,
 * and a dot where there is not. The pins are placed in the browser, which knows how wide the map is.
 */
export function WorldMap({
  dishes,
  active,
  onPick,
  label,
  route = false,
}: {
  /** Best first: one dish per country. */
  dishes: MapDish[];
  active?: string | null;
  onPick?: (id: string) => void;
  label: string;
  /** Draws the way from the first country to the last. */
  route?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const small = width < 560;
  const size = small ? 34 : 48;
  const placed = width ? placePins(dishes.map((d) => d.place.id), width, size, small ? 9 : 13) : [];
  const byPlace = new Map(dishes.map((d) => [d.place.id, d]));
  const withPhoto = new Set(placed.map((p) => p.id));
  const way = route && width ? routeOf(dishes.map((d) => d.place.id), width) : "";
  const tint = (d: MapDish) => (d.color ? ({ "--lit": d.color, "--pin": d.color } as React.CSSProperties) : undefined);

  return (
    <div className="world" ref={box} role="group" aria-label={label}>
      <svg viewBox={viewBox} className="world-map" aria-hidden="true" focusable="false">
        <use href={`${world.src}#land`} className="world-land" />
        {dishes.map((d) =>
          isCountry(d.place.id) ? (
            <use key={d.place.id} href={`${world.src}#${d.place.id}`} className={`world-lit${active === d.id ? " on" : ""}`} style={tint(d)} />
          ) : null,
        )}
      </svg>
      {way ? (
        <svg className="world-route" width={width} height="100%" aria-hidden="true" focusable="false">
          <path d={way} />
        </svg>
      ) : null}
      {dishes.map((d) => {
        const s = spotOf(d.place.id);
        return s && !withPhoto.has(d.place.id) ? (
          <button
            key={d.place.id}
            type="button"
            className="world-dot"
            style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
            onClick={() => onPick?.(d.id)}
            aria-label={`${d.place.name}: ${d.title}`}
            tabIndex={onPick ? undefined : -1}
          />
        ) : null;
      })}
      {width ? (
        <svg className="world-lines" width={width} height="100%" aria-hidden="true" focusable="false">
          {placed.map((p) => (
            <g key={p.id} style={tint(byPlace.get(p.id)!)}>
              <line x1={p.ax} y1={p.ay} x2={p.x} y2={p.y} />
              <circle cx={p.ax} cy={p.ay} r={small ? 2.5 : 3.5} />
            </g>
          ))}
        </svg>
      ) : null}
      {placed.map((p) => {
        const d = byPlace.get(p.id)!;
        return (
          <button
            key={p.id}
            type="button"
            className={`world-pin${active === d.id ? " on" : ""}`}
            style={{ left: p.x, top: p.y, width: size, height: size, ...tint(d) }}
            onClick={() => onPick?.(d.id)}
            aria-label={`${d.place.name}: ${d.title}`}
            title={d.place.name}
          >
            {d.image ? <Pic src={d.image} alt="" sizes="48px" /> : <FoodPic id="jar" />}
          </button>
        );
      })}
      {way ? (
        <span key={way} className="world-plane" style={{ offsetPath: `path("${way}")` }} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" focusable="false">
            <path d="M22 12c0-.8-.9-1.4-2-1.4h-5.2L9.6 3H7.4l2.6 7.6H5.2L3.6 8.4H2L3 12l-1 3.6h1.6l1.6-2.2H10L7.4 21h2.2l5.2-7.6H20c1.1 0 2-.6 2-1.4Z" />
          </svg>
        </span>
      ) : null}
    </div>
  );
}
