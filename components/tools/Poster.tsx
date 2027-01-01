"use client";

import Link from "next/link";
import "./tools.css";
import "./poster.css";

export type PosterProps = {
  href: string;
  city: string;
  country: string;
  dishes: string[];
  /** From high up down to the horizon. */
  sky: [string, string, string];
  art: string;
  pattern: string;
};

/** The colours of an evening, for everything below it. */
export const skyStyle = (sky: string[], pattern: string) => ({ "--sky-1": sky[0], "--sky-2": sky[1], "--sky-3": sky[2], "--pattern": `url(${pattern})` }) as React.CSSProperties;

/** A dinner party menu as an old travel poster. */
export function Poster({ href, city, country, dishes, sky, art, pattern }: PosterProps) {
  return (
    <Link href={href} className="poster" style={skyStyle(sky, pattern)} prefetch={false}>
      <span className="poster-art">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art} alt="" width={2400} height={400} loading="lazy" decoding="async" />
        <strong>{city}</strong>
        <small>{country}</small>
      </span>
      <span className="poster-dishes">
        {dishes.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
    </Link>
  );
}

export function Posters({ posters, row = false }: { posters: PosterProps[]; row?: boolean }) {
  return (
    <ul className={row ? "posters row" : "posters"}>
      {posters.map((p) => (
        <li key={p.href}>
          <Poster {...p} />
        </li>
      ))}
    </ul>
  );
}
