"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { KitchenData } from "@/lib/kitchen/cook";

/** All dishes and what they need, fetched once, when `wanted`. Null until it is here. */
export function useKitchenData(locale: Locale, wanted = true): KitchenData | null {
  const [data, setData] = useState<KitchenData | null>(null);
  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    const load = () =>
      fetch(`/api/kitchen/${locale}`)
        .then((r) => (r.ok ? (r.json() as Promise<KitchenData>) : Promise.reject(new Error(String(r.status)))))
        .then((d) => !gone && setData(d))
        .catch(() => setTimeout(() => !gone && load(), 4000));
    load();
    return () => {
      gone = true;
    };
  }, [locale, wanted]);
  return data;
}
