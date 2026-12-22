"use client";

import { useEffect } from "react";
import { reportActivity } from "@/lib/activity-kinds";

/** Counts a recipe as opened once the visitor has stayed on it for a few seconds. */
export function CountView({ id }: { id: string }) {
  useEffect(() => {
    const timer = window.setTimeout(() => reportActivity(id, "view"), 4000);
    return () => window.clearTimeout(timer);
  }, [id]);
  return null;
}
