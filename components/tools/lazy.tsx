"use client";

/** The tools in files of their own, so that no other page loads them. They are still part of the page's HTML. */
import dynamic from "next/dynamic";

export const Fridge = dynamic(() => import("./Fridge").then((m) => m.Fridge));
export const Week = dynamic(() => import("./Week").then((m) => m.Week));
export const Match = dynamic(() => import("./Match").then((m) => m.Match));
export const Evening = dynamic(() => import("./Evening").then((m) => m.Evening));
export const Posters = dynamic(() => import("./Poster").then((m) => m.Posters));
