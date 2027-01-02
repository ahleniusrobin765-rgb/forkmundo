"use client";

/** The road in a file of its own, so that no other page loads it. It is still part of the page's HTML. */
import dynamic from "next/dynamic";

export const Road = dynamic(() => import("./Road").then((m) => m.Road));
