"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import { localeProblems, publishProblems, type StudioRecipeRow } from "@/lib/draft";
import { getDict, languageNames, locales, type Locale } from "@/lib/i18n";
import { readImage } from "@/lib/profile";
import { refreshSite } from "./useSession";

type PendingRow = StudioRecipeRow & { author: { username: string | null; display_name: string | null } | null };

const t = getDict("en");

/** Photos from other websites could be swapped after the approval, so only uploaded ones can be approved. */
const UPLOADS = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;

/** For editors: members' recipes that wait to be approved or sent back. */
export function ReviewSection({ db, session }: { db: SupabaseClient; session: Session }) {
  const [rows, setRows] = useState<PendingRow[] | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db
      .from("recipes")
      .select("id, author_id, status, data, created_at, updated_at, author:profiles!inner(username, display_name)")
      .eq("status", "pending")
      .order("updated_at");
    if (error) setMsg({ kind: "error", text: error.message });
    setRows((data as unknown as PendingRow[]) ?? []);
  }, [db]);

  useEffect(() => {
    load();
  }, [load]);

  async function review(row: PendingRow, approve: boolean, note: string) {
    setMsg(null);
    const { data: done, error } = await db.rpc("review_recipe", {
      p_id: row.id,
      p_seen: row.updated_at,
      p_approve: approve,
      p_note: note,
    });
    const title = row.data.locales?.en?.title || row.id;
    if (error) setMsg({ kind: "error", text: error.message });
    else if (!done) setMsg({ kind: "error", text: `“${title}” was changed while you were reading it. Read it again below.` });
    else {
      if (approve) refreshSite(session);
      setMsg({ kind: "ok", text: approve ? `“${title}” is approved and published.` : `“${title}” was sent back to its author.` });
    }
    await load();
  }

  return (
    <div className="review">
      <div className="section-head">
        <h2>Waiting for your approval{rows?.length ? ` (${rows.length})` : ""}</h2>
      </div>
      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
      {rows === null ? (
        <p className="muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="empty">Nothing is waiting. Recipes from other cooks show up here before they are published.</p>
      ) : (
        <ul className="studio-list review-list">
          {rows.map((r) => (
            <Guard
              key={`${r.id} ${r.updated_at}`}
              fallback={
                <li>
                  <span className="title">{r.id}</span>
                  <p className="error small">This recipe is damaged and cannot be shown or published.</p>
                  <button className="btn ghost small" onClick={() => review(r, false, "The recipe could not be read. Please check it and send it again.")}>
                    Send back
                  </button>
                </li>
              }
            >
              <PendingRecipe row={r} onReview={review} />
            </Guard>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Members can save any JSON as a recipe, so one that cannot be shown must not take the whole studio down. */
class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function PendingRecipe({
  row,
  onReview,
}: {
  row: PendingRow;
  onReview: (row: PendingRow, approve: boolean, note: string) => Promise<void>;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const d = row.data;
  // Every language that would be public is shown, so nothing gets published unread.
  const langs = locales.filter((l) => localeProblems(d, l).length === 0);
  const problems = publishProblems({ ...d, id: row.id });
  const image = readImage(d.image);
  if (d.image && !d.image.startsWith(UPLOADS)) problems.push("The photo must be uploaded in the studio, not linked from another website.");

  async function send(approve: boolean) {
    setBusy(true);
    await onReview(row, approve, note);
    setBusy(false);
  }

  return (
    <li>
      <details>
        <summary>
          <span className="title">{d.locales.en?.title || row.id}</span>
          <span className="meta">
            by {row.author?.display_name || row.author?.username || "a cook"}, {row.updated_at.slice(0, 10)}
          </span>
        </summary>
        <div className="review-body">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" />
          ) : (
            <p className="muted small">{d.image ? `Photo address: ${d.image}` : "No photo."}</p>
          )}
          <p className="muted small">
            {t.categories[d.category] ?? d.category} · {d.prepMinutes} min prep · {d.cookMinutes} min cooking ·{" "}
            {d.restMinutes ? `${d.restMinutes} min resting · ` : ""}
            {d.servings} servings · {d.nutrition.kcal} kcal, {d.nutrition.protein} g protein, {d.nutrition.carbs} g carbs,{" "}
            {d.nutrition.fat} g fat{d.diets?.length ? ` · ${d.diets.join(", ")}` : ""}
          </p>
          {langs.map((l) =>
            l === "en" ? (
              <RecipeText key={l} row={row} l={l} />
            ) : (
              <details key={l}>
                <summary>{languageNames[l]}</summary>
                <RecipeText row={row} l={l} />
              </details>
            ),
          )}
        </div>
      </details>
      <div className="review-actions">
        <textarea
          rows={2}
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label="Note to the author"
          placeholder="Note to the author if you send it back (optional)"
        />
        {problems.length ? <p className="error small">Cannot be published yet: {problems.join(" ")}</p> : null}
        <div className="row">
          <button className="btn small" disabled={busy || problems.length > 0} onClick={() => send(true)}>
            Approve and publish
          </button>
          <button className="btn ghost small" disabled={busy} onClick={() => send(false)}>
            Send back
          </button>
        </div>
      </div>
    </li>
  );
}

function RecipeText({ row, l }: { row: PendingRow; l: Locale }) {
  const c = row.data.locales[l]!;
  return (
    <div lang={l}>
      <h3>{c.title}</h3>
      <p>
        <strong>{c.description}</strong>
      </p>
      <p>{c.intro}</p>
      <ul>
        {row.data.ingredients.map((ing, i) =>
          "group" in ing ? (
            <li key={i}>
              <strong>{ing.group[l]}</strong>
            </li>
          ) : (
            <li key={i}>{[ing.qty, ing.unit, ing[l]].filter((x) => x !== null && x !== undefined).join(" ")}</li>
          ),
        )}
      </ul>
      <ol>
        {c.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {c.tips.length ? <p>Tips: {c.tips.join(" ")}</p> : null}
      {c.drinks ? (
        <p>
          Drinks: {c.drinks.intro} {c.drinks.drinks.map((x) => `${x.name} (${x.style}): ${x.why}`).join(" ")}
        </p>
      ) : null}
      <p className="muted small">
        {c.cuisine} · {c.keywords.join(", ")} · /{c.slug}
      </p>
    </div>
  );
}
