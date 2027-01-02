"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

/**
 * A list that is swiped sideways. A mouse cannot swipe, so a computer gets two arrows above the list. The keyboard and
 * screen readers do not need them: the list follows whatever is in focus.
 */
export function Swipe(props: ComponentPropsWithoutRef<"ul">) {
  const row = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ before: false, after: false });

  const look = () => {
    const el = row.current!;
    const before = el.scrollLeft > 4;
    const after = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    if (before !== more.before || after !== more.after) setMore({ before, after });
  };
  const latest = useRef(look);
  useEffect(() => {
    latest.current = look;
    look();
  });
  useEffect(() => {
    const watch = new ResizeObserver(() => latest.current());
    watch.observe(row.current!);
    return () => watch.disconnect();
  }, []);

  // Whole things, and none is skipped. Not with scroll snapping: that holds on to what it showed when something new comes
  // in before it.
  const go = (way: -1 | 1) => {
    const el = row.current!;
    const { left, right } = el.getBoundingClientRect();
    const things = [...el.children].map((li) => li.getBoundingClientRect());
    const from = things[0].left;
    const next = way > 0 ? things.find((r) => r.right > right + 1) : things.find((r) => r.left > left - el.clientWidth);
    if (next) el.scrollTo({ left: next.left - from, behavior: "smooth" });
  };

  const arrow = (way: -1 | 1, on: boolean) => (
    <button type="button" tabIndex={-1} disabled={!on} onClick={() => go(way)}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d={way < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  return (
    <div className="swipe">
      <ul {...props} ref={row} onScroll={look} />
      {more.before || more.after ? (
        <div className="swipe-arrows" aria-hidden="true">
          {arrow(-1, more.before)}
          {arrow(1, more.after)}
        </div>
      ) : null}
    </div>
  );
}
