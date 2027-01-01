/** The drawings of the dinner party menus (made by scripts/draw-cities.mjs), by the name in lib/evenings.ts. */
import type { StaticImageData } from "next/image";
import athens from "@/assets/cities/athens.svg";
import kyiv from "@/assets/cities/kyiv.svg";
import london from "@/assets/cities/london.svg";
import marrakech from "@/assets/cities/marrakech.svg";
import merida from "@/assets/cities/merida.svg";
import paris from "@/assets/cities/paris.svg";
import rio from "@/assets/cities/rio.svg";
import rome from "@/assets/cities/rome.svg";
import valencia from "@/assets/cities/valencia.svg";
import athensPattern from "@/assets/patterns/athens.svg";
import kyivPattern from "@/assets/patterns/kyiv.svg";
import londonPattern from "@/assets/patterns/london.svg";
import marrakechPattern from "@/assets/patterns/marrakech.svg";
import meridaPattern from "@/assets/patterns/merida.svg";
import parisPattern from "@/assets/patterns/paris.svg";
import rioPattern from "@/assets/patterns/rio.svg";
import romePattern from "@/assets/patterns/rome.svg";
import valenciaPattern from "@/assets/patterns/valencia.svg";

type Art = { city: StaticImageData; pattern: StaticImageData };

export const art: Record<string, Art> = {
  athens: { city: athens, pattern: athensPattern },
  kyiv: { city: kyiv, pattern: kyivPattern },
  london: { city: london, pattern: londonPattern },
  marrakech: { city: marrakech, pattern: marrakechPattern },
  merida: { city: merida, pattern: meridaPattern },
  paris: { city: paris, pattern: parisPattern },
  rio: { city: rio, pattern: rioPattern },
  rome: { city: rome, pattern: romePattern },
  valencia: { city: valencia, pattern: valenciaPattern },
};
