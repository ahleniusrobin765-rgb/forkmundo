"use client";

import { useEffect, useState } from "react";
import { businessDict } from "@/lib/i18n-business";
import type { Locale } from "@/lib/i18n";
import { showToast } from "./ShopBits";

/** Who this visitor follows, newest first, with how many recipes each had when they last looked. No account needed. */
const KEY = "fm:following";
export type Followed = { username: string; seen: number };

export function readFollowed(): Followed[] {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(v)) return [];
    return v.filter((f): f is Followed => typeof f?.username === "string" && typeof f?.seen === "number");
  } catch {
    return [];
  }
}

function write(list: Followed[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false; // Storage is blocked or full.
  }
}

export function ProfileActions({ locale, username, name, count }: { locale: Locale; username: string; name: string; count: number }) {
  const t = businessDict(locale).profile;
  const [on, setOn] = useState(false);

  useEffect(() => {
    const list = readFollowed();
    const mine = list.find((f) => f.username === username);
    setOn(Boolean(mine));
    // Being here counts as having seen what is new.
    if (mine && mine.seen !== count) write(list.map((f) => (f === mine ? { ...f, seen: count } : f)));
  }, [username, count]);

  const toggle = () => {
    const others = readFollowed().filter((f) => f.username !== username);
    if (!write(on ? others : [{ username, seen: count }, ...others])) return;
    setOn(!on);
    if (!on) showToast({ text: t.followed(name) });
  };

  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) await navigator.share({ title: name, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast({ text: t.copied });
      }
    } catch {
      /* closed without sharing, or not allowed */
    }
  };

  return (
    <>
      <button type="button" className="btn ghost pf-follow" aria-pressed={on} onClick={toggle}>
        {on ? t.following : t.follow}
      </button>
      <button type="button" className="btn ghost pf-share" onClick={() => void share()} aria-label={t.share} title={t.share}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5" />
        </svg>
      </button>
    </>
  );
}
