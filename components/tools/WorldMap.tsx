"use client";

import { useEffect, useRef, useState } from "react";
import world from "@/assets/world.svg";
import { Pic } from "@/components/Pic";
import { placePins, spotOf, viewBox } from "@/lib/map-pins";
import { isCountry } from "@/lib/countries";
import { FoodPic } from "./FoodPic";

export type MapDish = { id: string; title: string; image?: string; place: { id: string; name: string } };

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
  const stops = route ? dishes.flatMap((d) => spotOf(d.place.id) ?? []) : [];

  return (
    <div className="world" ref={box} role="group" aria-label={label}>
      <svg viewBox={viewBox} className="world-map" aria-hidden="true" focusable="false">
        <use href={`${world.src}#land`} className="world-land" />
        {dishes.map((d) =>
          isCountry(d.place.id) ? (
            <use key={d.place.id} href={`${world.src}#${d.place.id}`} className={`world-lit${active === d.id ? " on" : ""}`} />
          ) : null,
        )}
      </svg>
      {stops.length > 1 ? (
        <svg className="world-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {stops.slice(1).map((s, i) => {
            const from = stops[i];
            const lift = Math.min(18, 6 + Math.abs(s.x - from.x) * 30);
            return (
              <path
                key={`${i}-${s.x}`}
                d={`M${from.x * 100} ${from.y * 100}Q${(from.x + s.x) * 50} ${Math.min(from.y, s.y) * 100 - lift} ${s.x * 100} ${s.y * 100}`}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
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
            <g key={p.id}>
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
            style={{ left: p.x, top: p.y, width: size, height: size }}
            onClick={() => onPick?.(d.id)}
            aria-label={`${d.place.name}: ${d.title}`}
            title={d.place.name}
          >
            {d.image ? <Pic src={d.image} alt="" sizes="48px" /> : <FoodPic id="jar" />}
          </button>
        );
      })}
    </div>
  );
}
