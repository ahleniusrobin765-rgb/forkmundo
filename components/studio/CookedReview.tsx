"use client";

/** For editors: photos, stars and tips that visitors have sent in ("From real kitchens"), to show or delete. */
import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { ReviewEntry } from "@/lib/cooked";
import { languageNames } from "@/lib/i18n";
import { Stars } from "../cooked/Stars";
import "../cooked/cooked.css";
import "./cooked-review.css";

type Entry = ReviewEntry & { recipe: { title: string; href: string | null } };

export function CookedReview({ session }: { session: Session }) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const ask = useCallback(
    async (body?: object) => {
      const res = await fetch("/api/cooked/review", {
        method: body ? "POST" : "GET",
        headers: { Authorization: `Bearer ${session.access_token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body && JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as { entries?: Entry[]; error?: string } | null;
      if (!res.ok || !data) throw new Error(data?.error ?? "That did not work. Try again.");
      return data;
    },
    [session.access_token],
  );

  const load = useCallback(async () => {
    try {
      setEntries((await ask()).entries ?? []);
    } catch (err) {
      setEntries([]);
      setMsg({ kind: "error", text: (err as Error).message });
    }
  }, [ask]);

  useEffect(() => {
    void load();
  }, [load]);

  async function review(e: Entry, show: boolean) {
    if (!show && !window.confirm(`Delete what ${e.name} sent? This cannot be undone.`)) return;
    setBusy(e.id);
    setMsg(null);
    try {
      await ask({ id: e.id, show });
      setMsg({ kind: "ok", text: show ? `${e.name} now shows on “${e.recipe.title}”.` : `What ${e.name} sent is deleted.` });
    } catch (err) {
      setMsg({ kind: "error", text: (err as Error).message });
    }
    await load();
    setBusy(null);
  }

  const waiting = entries?.filter((e) => !e.approved) ?? [];
  const shown = entries?.filter((e) => e.approved) ?? [];
  if (!entries || (!entries.length && !msg)) return null;

  const list = (items: Entry[]) => (
    <ul className="cooked-queue">
      {items.map((e) => (
        <li key={e.id}>
          <div className={`snap${e.photo ? "" : " is-note"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {e.photo ? <img src={e.photo} alt="" loading="lazy" /> : null}
            {e.comment ? (
              <p className="snap-tip" lang={e.locale}>
                {e.comment}
              </p>
            ) : null}
            <p className="snap-by">
              <span className="snap-name">{e.name}</span>
              <Stars value={e.stars} label={`${e.stars} out of 5 stars`} />
              {e.minutes ? <span className="snap-time">{e.minutes} min</span> : null}
            </p>
          </div>
          <p className="meta">
            {e.recipe.href ? <Link href={e.recipe.href}>{e.recipe.title}</Link> : e.recipe.title}, {languageNames[e.locale]}, {e.date}
          </p>
          <div className="row">
            {e.approved ? null : (
              <button type="button" className="btn small" disabled={busy !== null} onClick={() => void review(e, true)}>
                Show it
              </button>
            )}
            <button type="button" className="btn ghost small" disabled={busy !== null} onClick={() => void review(e, false)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="review">
      <div className="section-head">
        <h2>From real kitchens{waiting.length ? ` (${waiting.length})` : ""}</h2>
      </div>
      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
      {waiting.length ? (
        <>
          <p className="muted small">
            Delete adverts, rude words, photos of people and photos that are not of the dish. Show the rest, also with one star: a score is only worth
            something, to visitors and to Google, when it is honest.
          </p>
          {list(waiting)}
        </>
      ) : (
        <p className="empty">Nothing is waiting. What visitors cook and send shows up here before anyone else sees it.</p>
      )}
      {shown.length ? (
        <details className="cooked-shown">
          <summary>On the site now</summary>
          {list(shown)}
        </details>
      ) : null}
    </div>
  );
}
