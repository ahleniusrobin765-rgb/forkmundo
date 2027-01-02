"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { ProductShelf } from "@/components/ProductShelf";
import { businessProblems, readBusiness } from "@/lib/business";
import { businessDict } from "@/lib/i18n-business";
import { sectionPath } from "@/lib/i18n";
import { readLinks } from "@/lib/profile";
import type { BusinessStatus } from "./BusinessEditor";
import { refreshSite } from "./useSession";
import "./business.css";

type Row = {
  id: string;
  status: BusinessStatus;
  draft: unknown;
  live: unknown;
  updated_at: string;
  author: { username: string | null; links: unknown } | null;
};
type Action = "approve" | "send_back" | "take_down";

const t = businessDict("en");

/** For editors: business pages that wait, and those on the site. Shows nothing until there is one. */
export function BusinessReview({ db, session }: { db: SupabaseClient; session: Session }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db
      .from("businesses")
      .select("id, status, draft, live, updated_at, author:profiles!inner(username, links)")
      .or("status.eq.pending,live.not.is.null")
      .order("updated_at");
    // Before migration 0010 there is no table, and nothing to review.
    if (error && error.code !== "PGRST205" && error.code !== "42P01") setMsg({ kind: "error", text: error.message });
    setRows((data as unknown as Row[]) ?? []);
  }, [db]);

  useEffect(() => {
    load();
  }, [load]);

  async function review(row: Row, action: Action, note: string) {
    setMsg(null);
    const { data: done, error } = await db.rpc("review_business", { p_id: row.id, p_seen: row.updated_at, p_action: action, p_note: note });
    if (error) setMsg({ kind: "error", text: error.message });
    else if (!done) setMsg({ kind: "error", text: "The business changed its page while you were reading. Read it again below." });
    else {
      if (action !== "send_back") refreshSite(session);
      setMsg({ kind: "ok", text: { approve: "The page is approved and on the site.", send_back: "The page was sent back.", take_down: "The page was taken off the site." }[action] });
    }
    await load();
  }

  const waiting = rows.filter((r) => r.status === "pending");
  const live = rows.filter((r) => r.live);
  if (!rows.length && !msg) return null;
  return (
    <div className="review">
      <div className="section-head">
        <h2>Business pages{waiting.length ? ` (${waiting.length} waiting)` : ""}</h2>
      </div>
      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
      <ul className="studio-list review-list">
        {waiting.map((r) => (
          <Waiting key={`${r.id} ${r.updated_at}`} row={r} onReview={review} />
        ))}
        {live.map((r) => (
          <Live key={`live ${r.id} ${r.updated_at}`} row={r} onReview={review} />
        ))}
      </ul>
    </div>
  );
}

type ItemProps = { row: Row; onReview: (row: Row, action: Action, note: string) => Promise<void> };

function Waiting({ row, onReview }: ItemProps) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // The same reading as on the public page, so what is approved is what is shown.
  const b = readBusiness(row.draft);
  const problems = b ? businessProblems(b) : ["The page could not be read."];
  const links = readLinks(row.author?.links);
  const send = async (action: Action) => {
    setBusy(true);
    await onReview(row, action, note);
    setBusy(false);
  };
  const open = (url: string) => (
    <a href={url} target="_blank" rel="noopener noreferrer nofollow">
      {url}
    </a>
  );
  return (
    <li>
      <details>
        <summary>
          <span className="title">{b?.name || row.author?.username || row.id}</span>
          <span className="meta">
            {row.live ? "Changed page" : "New page"}, @{row.author?.username ?? "no username"}, {row.updated_at.slice(0, 10)}
          </span>
        </summary>
        {b ? (
          <div className="review-body">
            <p className="muted small">
              {t.kinds[b.kind]}
              {b.place ? ` · ${b.place}` : ""}
            </p>
            <p className="review-note">{b.about}</p>
            <p className="small">
              {t.buttons[b.button]}: {open(b.url)}
            </p>
            <ProductShelf locale="en" business={b} linked={false} />
            {b.products.some((p) => p.url) ? (
              <ul className="small">
                {b.products.map((p, i) =>
                  p.url ? (
                    <li key={i}>
                      {p.name}: {open(p.url)}
                    </li>
                  ) : null,
                )}
              </ul>
            ) : null}
            {links.length ? (
              <p className="small">
                Links on the profile:{" "}
                {links.map((l) => (
                  <span key={l.url}>{open(l.url)} </span>
                ))}
              </p>
            ) : null}
          </div>
        ) : null}
      </details>
      <div className="review-actions">
        <textarea
          rows={2}
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label="Note to the business"
          placeholder="Note to the business if you send it back (optional)"
        />
        {problems.length ? <p className="error small">Cannot be approved yet: {problems.join(" ")}</p> : null}
        <div className="row">
          <button className="btn small" disabled={busy || problems.length > 0} onClick={() => send("approve")}>
            Approve and show
          </button>
          <button className="btn ghost small" disabled={busy} onClick={() => send("send_back")}>
            Send back
          </button>
        </div>
      </div>
    </li>
  );
}

function Live({ row, onReview }: ItemProps) {
  const b = readBusiness(row.live);
  const name = b?.name || row.id;
  const takeDown = () => {
    const note = window.prompt(`Take “${name}” off the site? You can tell the business why:`, "");
    if (note !== null) void onReview(row, "take_down", note);
  };
  return (
    <li>
      <div>
        <span className="title">{name}</span>
        <div className="meta">
          <span className="pill published">On the site</span>
          {b ? <span>{b.products.length} products</span> : null}
        </div>
      </div>
      <div className="row">
        {row.author?.username ? (
          <a className="btn ghost small" href={`${sectionPath("en", "cooks")}/${row.author.username}`} target="_blank">
            View
          </a>
        ) : null}
        <button className="btn ghost small" onClick={takeDown}>
          Take down
        </button>
      </div>
    </li>
  );
}
