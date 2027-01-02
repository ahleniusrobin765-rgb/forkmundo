"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Find } from "@/lib/fridge";
import { readFridge, shrinkForReading, type PhotoError, type Spotted } from "@/lib/fridge-photo";

/** A photo on the fridge door. */
export type Shot = {
  key: number;
  /** Empty until the photo has been opened. */
  src: string;
  width: number;
  height: number;
  state: "opening" | "reading" | "done" | PhotoError;
  spotted: Spotted[];
};

type Work = { stop: AbortController; blob?: Blob; src?: string };

/** Photos that are read one by one. Every food goes on the shelves as soon as it is found and `findOf` knows it. */
export function usePhotos(findOf: (id: string) => Find | null, put: (add: Find[]) => void) {
  const [shots, setShots] = useState<Shot[]>([]);
  const work = useRef(new Map<number, Work>());
  const count = useRef(0);
  /** What has been put on the shelves already, so that it stays away when the visitor takes it out. */
  const done = useRef(new Set<string>());

  const change = useCallback((key: number, to: (shot: Shot) => Partial<Shot>) => {
    setShots((now) => now.map((s) => (s.key === key ? { ...s, ...to(s) } : s)));
  }, []);

  const read = useCallback(
    async (key: number) => {
      const job = work.current.get(key);
      if (!job?.blob) return;
      change(key, () => ({ state: "reading", spotted: [] }));
      const wrong = await readFridge(job.blob, job.stop.signal, (food) => change(key, (s) => ({ spotted: [...s.spotted, food] })));
      if (!job.stop.signal.aborted) change(key, () => ({ state: wrong ?? "done" }));
    },
    [change],
  );

  const add = useCallback(
    (file: File) => {
      const key = ++count.current;
      const job: Work = { stop: new AbortController() };
      work.current.set(key, job);
      setShots((now) => [{ key, src: "", width: 3, height: 4, state: "opening", spotted: [] }, ...now]);
      shrinkForReading(file).then(
        ({ blob, width, height }) => {
          if (job.stop.signal.aborted) return;
          job.blob = blob;
          job.src = URL.createObjectURL(blob);
          change(key, () => ({ src: job.src, width, height }));
          void read(key);
        },
        () => change(key, () => ({ state: "file" })),
      );
    },
    [change, read],
  );

  const remove = useCallback((key: number) => {
    const job = work.current.get(key);
    job?.stop.abort();
    if (job?.src) URL.revokeObjectURL(job.src);
    work.current.delete(key);
    setShots((now) => now.filter((s) => s.key !== key));
  }, []);

  useEffect(() => {
    const open = work.current;
    return () => {
      for (const job of open.values()) {
        job.stop.abort();
        if (job.src) URL.revokeObjectURL(job.src);
      }
    };
  }, []);

  useEffect(() => {
    const add = shots.flatMap((shot) =>
      shot.spotted.flatMap(({ id }) => {
        const find = done.current.has(`${shot.key} ${id}`) ? null : findOf(id);
        if (!find) return [];
        done.current.add(`${shot.key} ${id}`);
        return [find];
      }),
    );
    if (add.length) put(add);
  }, [shots, findOf, put]);

  return { shots, add, again: read, remove };
}
