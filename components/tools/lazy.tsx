"use client";

/** The tools in files of their own, so that no other page loads them. They are still part of the page's HTML. */
import dynamic from "next/dynamic";

export const Fridge = dynamic(() => import("./Fridge").then((m) => m.Fridge));
