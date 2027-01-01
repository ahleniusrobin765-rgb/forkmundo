"use client";

import { useEffect, useState } from "react";
import { reportActivity } from "@/lib/activity-kinds";
import { showToast } from "./ShopBits";

export const SAVED_KEY = "fm:saved";

export function readSaved(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Save and share, as round buttons on the photo. */
export function PhotoActions({
  id,
  title,
  labels,
}: {
  id: string;
  title: string;
  labels: { save: string; saved: string; share: string; copied: string };
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSaved().includes(id));
  }, [id]);

  const toggle = () => {
    const list = readSaved();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    setSaved(next.includes(id));
    if (next.includes(id)) reportActivity(id, "save");
  };

  // The phone's own share sheet where there is one, otherwise the link is copied.
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast({ text: labels.copied });
      }
    } catch {
      /* closed without sharing, or not allowed */
    }
  };

  return (
    <div className="photo-actions no-print">
      <button type="button" onClick={() => void share()} aria-label={labels.share} title={labels.share}>
        <svg {...icon}>
          <path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5" />
        </svg>
      </button>
      <button type="button" className="photo-save" aria-pressed={saved} onClick={toggle} aria-label={labels.save} title={saved ? labels.saved : labels.save}>
        <svg {...icon}>
          <path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1Z" />
        </svg>
      </button>
    </div>
  );
}

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn ghost" onClick={() => window.print()}>
      {label}
    </button>
  );
}

const icon = {
  width: 21,
  height: 21,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
  focusable: false,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
