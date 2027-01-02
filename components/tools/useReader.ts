"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Kitchen } from "@/lib/kitchen/cook";
import type { Reader } from "@/lib/kitchen/words";

/** Finds foods in text. The words of the language are fetched when they are `wanted`. Null until they are here. */
export function useReader(locale: Locale, kitchen: Kitchen | null, wanted: boolean): Reader | null {
  const [reader, setReader] = useState<Reader | null>(null);
  useEffect(() => {
    if (!wanted || !kitchen) return;
    let gone = false;
    const load = () =>
      import("@/lib/kitchen/words")
        .then(({ getReader }) => getReader(locale, kitchen.items))
        .then((r) => !gone && setReader(() => r))
        .catch(() => setTimeout(() => !gone && load(), 4000));
    load();
    return () => {
      gone = true;
    };
  }, [locale, kitchen, wanted]);
  return reader;
}
