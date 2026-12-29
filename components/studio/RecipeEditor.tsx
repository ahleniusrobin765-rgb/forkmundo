"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { EnglishRecipe, Translation } from "@/lib/ai";
import {
  diets,
  emptyDraft,
  localeProblems,
  publishProblems,
  readyLanguages,
  slugify,
  statusLabels,
  units,
  type DraftIngredient,
  type DraftRecipe,
  type RecipeStatus,
} from "@/lib/draft";
import { categories, getDict, languageNames, locales, sections, type Locale } from "@/lib/i18n";
import type { RecipeLocaleContent, Unit } from "@/lib/recipes";
import { ImageField } from "./ImageField";
import { apiPost, refreshSite, useSession, type Profile } from "./useSession";

type Draft = DraftRecipe & { translatedFrom?: string };
type HouseKeys = { ids: string[]; slugs: Record<Locale, string[]> };

const OTHER: Locale[] = ["es", "fr", "de"];
const t = getDict("en");

/** Short fingerprint of the English text, to tell when translations are out of date. */
function englishFingerprint(d: Draft): string {
  const en = d.locales.en;
  const text = JSON.stringify([en, d.ingredients.map((i) => ("group" in i ? i.group.en : `${i.qty}${i.unit}${i.en}`))]);
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return String(h >>> 0);
}

export function RecipeEditor({ locale }: { locale: Locale }) {
  const { db, session, ready } = useSession();
  const id = useSearchParams().get("id");
  if (!ready) return <p className="muted">Loading…</p>;
  if (!db || !session) {
    return (
      <p className="notice">
        Please <Link href={`/${locale}/studio`}>sign in</Link> first.
      </p>
    );
  }
  return <Editor db={db} session={session} id={id} locale={locale} />;
}

function Editor({
  db,
  session,
  id: idFromUrl,
  locale,
}: {
  db: SupabaseClient;
  session: Session;
  id: string | null;
  locale: Locale;
}) {
  // The URL gets ?id= after the first save; that must not reload the editor.
  const [id] = useState(idFromUrl);
  const [rowId, setRowId] = useState<string | null>(id);
  const [draft, setDraft] = useState<Draft | null>(id ? null : emptyDraft());
  const [status, setStatus] = useState<RecipeStatus>("draft");
  const [note, setNote] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [house, setHouse] = useState<HouseKeys | null>(null);
  const [undo, setUndo] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [instruction, setInstruction] = useState("");
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonText, setJsonText] = useState("");

  useEffect(() => {
    db.from("profiles")
      .select("id, username, display_name, bio, role")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data as Profile));
    fetch("/api/house-slugs")
      .then((r) => r.json())
      .then(setHouse)
      .catch(() => undefined);
    if (!id) return;
    db.from("recipes")
      .select("id, status, data, review_note")
      .eq("id", id)
      .eq("author_id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) return setMsg({ kind: "error", text: error?.message ?? "Recipe not found." });
        setDraft({ ...(data.data as Draft), id: data.id });
        setStatus(data.status as RecipeStatus);
        setNote(data.review_note);
      });
  }, [db, id, session.user.id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const problems = useMemo(() => {
    if (!draft) return [];
    const p = publishProblems({ ...draft, id: rowId ?? slugify(draft.locales.en?.title ?? "") });
    if (house) {
      const myId = rowId ?? slugify(draft.locales.en?.title ?? "");
      if (!rowId && house.ids.includes(myId)) p.push("A house recipe already uses this title. Pick another title.");
      for (const l of locales) {
        const slug = draft.locales[l]?.slug;
        if (slug && house.slugs[l].includes(slug)) p.push(`${l}: the slug “${slug}” is already used by a house recipe.`);
      }
    }
    if (!profile?.username) p.push("Pick a username on your profile first.");
    return p;
  }, [draft, house, profile, rowId]);

  if (!draft) return msg ? <p className="error">{msg.text}</p> : <p className="muted">Loading…</p>;

  const en: RecipeLocaleContent = draft.locales.en ?? emptyDraft().locales.en!;
  const stale = Boolean(draft.translatedFrom) && draft.translatedFrom !== englishFingerprint(draft);
  const isEditor = profile?.role === "editor";

  function update(fn: (d: Draft) => Draft) {
    setDraft((d) => (d ? fn(structuredClone(d)) : d));
    setDirty(true);
  }
  const setEn = (patch: Partial<RecipeLocaleContent>) =>
    update((d) => {
      const cur = d.locales.en ?? emptyDraft().locales.en!;
      const next = { ...cur, ...patch };
      if (patch.title !== undefined && (!cur.slug || cur.slug === slugify(cur.title))) next.slug = slugify(patch.title);
      d.locales.en = next;
      return d;
    });
  const setIng = (i: number, patch: Partial<{ qty: number | null; unit: Unit | null; name: string }>) =>
    update((d) => {
      const ing = d.ingredients[i];
      if ("group" in ing) {
        if (patch.name !== undefined) ing.group.en = patch.name;
      } else {
        if (patch.qty !== undefined) ing.qty = patch.qty;
        if (patch.unit !== undefined) ing.unit = patch.unit;
        if (patch.name !== undefined) ing.en = patch.name;
      }
      return d;
    });
  const move = <T,>(list: T[], i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return list;
    [list[i], list[j]] = [list[j], list[i]];
    return list;
  };

  async function save(nextStatus: RecipeStatus) {
    if (!draft) return;
    setMsg(null);
    const title = draft.locales.en?.title?.trim();
    if (!title) return setMsg({ kind: "error", text: "Give the recipe an English title first." });
    if (nextStatus === "published" && problems.length) {
      return setMsg({ kind: "error", text: "Fix the items under “Before you can publish” first." });
    }
    setBusy("save");
    const recipeId = rowId ?? slugify(title);
    const data: Draft = { ...draft, id: recipeId };
    if (nextStatus === "published" && status !== "published") data.published = new Date().toISOString().slice(0, 10);
    // The database decides: a member's recipe comes back as "pending" instead of "published".
    const { data: saved, error } = await (rowId
      ? db.from("recipes").update({ data, status: nextStatus }).eq("id", rowId)
      : db.from("recipes").insert({ id: recipeId, data, status: nextStatus })
    )
      .select("status, review_note")
      .single();
    setBusy(null);
    if (error) {
      const text = error.code === "23505" ? "Another recipe already has this title. Change the title a little." : error.message;
      return setMsg({ kind: "error", text });
    }
    const savedStatus = saved.status as RecipeStatus;
    setDraft(data);
    setStatus(savedStatus);
    setNote(saved.review_note);
    setDirty(false);
    if (!rowId) {
      setRowId(recipeId);
      window.history.replaceState(null, "", `/${locale}/studio/edit?id=${encodeURIComponent(recipeId)}`);
    }
    if (savedStatus === "published" || status === "published") refreshSite(session);
    setMsg({
      kind: "ok",
      text:
        savedStatus === "pending"
          ? "Sent for approval. It shows on the site once an editor has approved it."
          : savedStatus === "published"
          ? `Published in ${readyLanguages(data).map((l) => languageNames[l]).join(", ")}. The site updates within a minute.`
          : "Saved as draft.",
    });
  }

  async function runAi(mode: "edit" | "translate") {
    if (!draft) return;
    setMsg(null);
    setBusy(mode);
    try {
      if (mode === "edit") {
        const { english } = await apiPost<{ english: EnglishRecipe }>(session, "/api/ai", {
          mode,
          draft,
          instruction,
        });
        setUndo(draft);
        update((d) => applyEnglish(d, english));
        setInstruction("");
        setMsg({ kind: "ok", text: "Done. Check the changes below, then save. You can undo." });
      } else {
        const { translation } = await apiPost<{ translation: Translation }>(session, "/api/ai", { mode, draft });
        setUndo(draft);
        update((d) => applyTranslation(d, translation));
        setMsg({ kind: "ok", text: "Spanish, French and German are written. Check them, then save." });
      }
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  const publicHref = status === "published" && en.slug ? `/en/${sections.recipes.en}/${en.slug}` : null;

  return (
    <div className="editor">
      <div className="editor-bar">
        <Link href={`/${locale}/studio`} className="linklike">
          ← My recipes
        </Link>
        <span className={`pill ${status}`}>{statusLabels[status]}</span>
        {dirty ? <span className="muted small">Unsaved changes</span> : null}
        <div className="row">
          {publicHref ? (
            <Link className="btn ghost small" href={publicHref} target="_blank">
              View on site
            </Link>
          ) : null}
          {status === "published" ? (
            <>
              <button className="btn ghost small" disabled={!!busy} onClick={() => save("draft")}>
                Unpublish
              </button>
              <button className="btn small" disabled={!!busy} onClick={() => save("published")}>
                Save changes
              </button>
            </>
          ) : status === "pending" ? (
            <>
              <button className="btn ghost small" disabled={!!busy} onClick={() => save("draft")}>
                Withdraw to draft
              </button>
              <button className="btn small" disabled={!!busy || problems.length > 0} onClick={() => save("published")}>
                Save changes
              </button>
            </>
          ) : (
            <>
              <button className="btn ghost small" disabled={!!busy} onClick={() => save("draft")}>
                Save draft
              </button>
              <button className="btn small" disabled={!!busy || problems.length > 0} onClick={() => save("published")}>
                {isEditor ? "Publish" : "Send for approval"}
              </button>
            </>
          )}
        </div>
      </div>
      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
      {note && status === "draft" ? (
        <p className="notice review-note">
          <strong>Sent back by an editor:</strong> {note}
        </p>
      ) : null}
      {profile && !isEditor && status === "published" ? (
        <p className="notice small">If you change this recipe it leaves the site until an editor has approved the new version.</p>
      ) : null}

      <section className="studio-card ai">
        <h2>Edit with AI</h2>
        {isEditor ? (
          <>
            <p className="muted small">
              {en.title
                ? "Describe a change, e.g. “make it vegetarian”, “halve the sugar”, “add a tip about freezing”, “rewrite the steps more clearly”."
                : "Describe the recipe you want, e.g. “a quick weeknight chicken traybake with lemon and potatoes for 4”."}
            </p>
            <textarea
              rows={3}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder={en.title ? "What should change?" : "What should the recipe be?"}
            />
            <div className="row">
              <button className="btn small" disabled={!!busy || !instruction.trim()} onClick={() => runAi("edit")}>
                {busy === "edit" ? "Working… (up to a minute)" : en.title ? "Apply change" : "Write recipe"}
              </button>
              {undo ? (
                <button
                  className="btn ghost small"
                  disabled={!!busy}
                  onClick={() => {
                    setDraft(undo);
                    setUndo(null);
                    setDirty(true);
                  }}
                >
                  Undo AI change
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <p className="muted small">The AI tools are available to editors. Ask the site owner to make you an editor.</p>
        )}
      </section>

      <div className="editor-grid">
        <section className="studio-card">
          <h2>Recipe (English)</h2>
          <label>
            Title
            <input value={en.title} onChange={(e) => setEn({ title: e.target.value })} />
          </label>
          <label>
            URL slug <span className="muted small">/en/recipes/{en.slug || "…"}</span>
            <input value={en.slug} onChange={(e) => setEn({ slug: slugify(e.target.value) })} />
          </label>
          <label>
            Description <span className="muted small">({en.description.length}/155, shown in Google and on cards)</span>
            <textarea rows={2} value={en.description} onChange={(e) => setEn({ description: e.target.value })} />
          </label>
          <label>
            Intro
            <textarea rows={3} value={en.intro} onChange={(e) => setEn({ intro: e.target.value })} />
          </label>
          <div className="fields">
            <label>
              Category
              <select
                value={draft.category}
                onChange={(e) => update((d) => ({ ...d, category: e.target.value as Draft["category"] }))}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {t.categories[c]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Cuisine
              <input value={en.cuisine} onChange={(e) => setEn({ cuisine: e.target.value })} placeholder="e.g. Italian" />
            </label>
          </div>
          <div className="checks">
            {diets.map((diet) => (
              <label key={diet} className="check">
                <input
                  type="checkbox"
                  checked={draft.diets?.includes(diet) ?? false}
                  onChange={(e) =>
                    update((d) => ({
                      ...d,
                      diets: e.target.checked ? [...(d.diets ?? []), diet] : (d.diets ?? []).filter((x) => x !== diet),
                    }))
                  }
                />
                {diet === "glutenFree" ? "Gluten-free" : diet[0].toUpperCase() + diet.slice(1)}
              </label>
            ))}
          </div>
          <div className="fields four">
            <NumberField label="Prep (min)" value={draft.prepMinutes} onChange={(v) => update((d) => ({ ...d, prepMinutes: v }))} />
            <NumberField label="Cook (min)" value={draft.cookMinutes} onChange={(v) => update((d) => ({ ...d, cookMinutes: v }))} />
            <NumberField
              label="Resting (min)"
              value={draft.restMinutes ?? 0}
              onChange={(v) => update((d) => ({ ...d, restMinutes: v }))}
            />
            <NumberField label="Servings" value={draft.servings} onChange={(v) => update((d) => ({ ...d, servings: v }))} />
          </div>
          <label>
            Keywords <span className="muted small">(comma separated)</span>
            <input
              value={en.keywords.join(", ")}
              onChange={(e) => setEn({ keywords: e.target.value.split(",").map((k) => k.trimStart()) })}
              onBlur={() => setEn({ keywords: en.keywords.map((k) => k.trim()).filter(Boolean) })}
            />
          </label>

          <h3>Ingredients</h3>
          <p className="muted small">Metric only; US cups are worked out on the site. Leave amount empty for “salt, to taste”.</p>
          <ol className="ing-edit">
            {draft.ingredients.map((ing, i) => (
              <li key={i} className={"group" in ing ? "is-group" : undefined}>
                {"group" in ing ? (
                  <input
                    className="grow"
                    value={ing.group.en ?? ""}
                    placeholder="Heading, e.g. For the sauce"
                    onChange={(e) => setIng(i, { name: e.target.value })}
                  />
                ) : (
                  <>
                    <input
                      className="qty"
                      type="number"
                      step="any"
                      min="0"
                      value={ing.qty ?? ""}
                      aria-label="Amount"
                      onChange={(e) => setIng(i, { qty: e.target.value === "" ? null : Number(e.target.value) })}
                    />
                    <select
                      value={ing.unit ?? ""}
                      aria-label="Unit"
                      onChange={(e) => setIng(i, { unit: (e.target.value || null) as Unit | null })}
                    >
                      <option value="">–</option>
                      {units.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                    <input
                      className="grow"
                      value={ing.en ?? ""}
                      placeholder="e.g. onion, finely chopped"
                      onChange={(e) => setIng(i, { name: e.target.value })}
                    />
                  </>
                )}
                <RowTools
                  onUp={() => update((d) => ({ ...d, ingredients: move(d.ingredients, i, -1) }))}
                  onDown={() => update((d) => ({ ...d, ingredients: move(d.ingredients, i, 1) }))}
                  onRemove={() => update((d) => ({ ...d, ingredients: d.ingredients.filter((_, j) => j !== i) }))}
                />
              </li>
            ))}
          </ol>
          <div className="row">
            <button
              className="btn ghost small"
              onClick={() => update((d) => ({ ...d, ingredients: [...d.ingredients, { qty: null, unit: null, en: "" }] }))}
            >
              + Ingredient
            </button>
            <button
              className="btn ghost small"
              onClick={() => update((d) => ({ ...d, ingredients: [...d.ingredients, { group: { en: "" } }] }))}
            >
              + Heading
            </button>
          </div>

          <h3>Method</h3>
          <p className="muted small">
            Write oven temperatures as <code>{"{{t:200}}"}</code> (°C) and tin sizes as <code>{"{{cm:23}}"}</code>; the
            site converts them for US readers.
          </p>
          <ol className="step-edit">
            {en.steps.map((step, i) => (
              <li key={i}>
                <textarea
                  rows={3}
                  value={step}
                  onChange={(e) => setEn({ steps: en.steps.map((s, j) => (j === i ? e.target.value : s)) })}
                />
                <RowTools
                  onUp={() => setEn({ steps: move([...en.steps], i, -1) })}
                  onDown={() => setEn({ steps: move([...en.steps], i, 1) })}
                  onRemove={() => setEn({ steps: en.steps.filter((_, j) => j !== i) })}
                />
              </li>
            ))}
          </ol>
          <button className="btn ghost small" onClick={() => setEn({ steps: [...en.steps, ""] })}>
            + Step
          </button>

          <h3>Tips and swaps</h3>
          <label>
            <span className="muted small">One tip per line</span>
            <textarea
              rows={4}
              value={en.tips.join("\n")}
              onChange={(e) => setEn({ tips: e.target.value.split("\n") })}
            />
          </label>

          <h3>Nutrition per serving (approximate)</h3>
          <div className="fields four">
            {(["kcal", "protein", "carbs", "fat"] as const).map((k) => (
              <NumberField
                key={k}
                label={k === "kcal" ? "Calories" : `${k[0].toUpperCase()}${k.slice(1)} (g)`}
                value={draft.nutrition[k]}
                onChange={(v) => update((d) => ({ ...d, nutrition: { ...d.nutrition, [k]: v } }))}
              />
            ))}
          </div>
        </section>

        <aside>
          <section className="studio-card">
            <h2>Photo</h2>
            {db && (
              <ImageField
                db={db}
                userId={session.user.id}
                value={draft.image}
                alt={en.title}
                onChange={(url) =>
                  update((d) => {
                    if (url) d.image = url;
                    else delete d.image;
                    return d;
                  })
                }
              />
            )}
          </section>
          <section className="studio-card">
            <h2>Languages</h2>
            <p className="muted small">
              English is required. The other languages are optional: the recipe shows up in a language once that
              translation is complete.
            </p>
            <ul className="lang-status">
              {locales.map((l) => {
                const p = localeProblems(draft, l);
                const added = Boolean(draft.locales[l]);
                return (
                  <li key={l}>
                    <strong>{languageNames[l]}</strong>{" "}
                    {l === "en" ? (
                      p.length ? <span className="bad">required</span> : <span className="good">ready</span>
                    ) : !added ? (
                      <span className="muted small">not added</span>
                    ) : p.length ? (
                      <span className="warn">incomplete, not shown</span>
                    ) : stale ? (
                      <span className="warn">out of date</span>
                    ) : (
                      <span className="good">ready</span>
                    )}
                    {l !== "en" && added ? (
                      <button
                        type="button"
                        className="linklike small"
                        style={{ marginLeft: 8 }}
                        onClick={() =>
                          update((d) => {
                            delete d.locales[l];
                            d.ingredients = d.ingredients.map((ing) => {
                              if ("group" in ing) delete ing.group[l];
                              else delete ing[l];
                              return ing;
                            });
                            return d;
                          })
                        }
                      >
                        Remove
                      </button>
                    ) : null}
                    {l !== "en" && draft.locales[l]?.title ? <div className="muted small">{draft.locales[l]!.title}</div> : null}
                  </li>
                );
              })}
            </ul>
            {stale ? (
              <p className="notice small">You changed the English text after translating. Translate again so all languages match.</p>
            ) : null}
            {isEditor ? (
              <button className="btn small" disabled={!!busy || !en.title} onClick={() => runAi("translate")}>
                {busy === "translate" ? "Translating… (up to a minute)" : "Translate to ES, FR and DE with AI (optional)"}
              </button>
            ) : (
              <p className="muted small">Translations can be added under “Edit as JSON”.</p>
            )}
          </section>

          <section className="studio-card">
            <h2>Before you can publish</h2>
            {problems.length ? (
              <ul className="problems">
                {problems.slice(0, 12).map((p) => (
                  <li key={p}>{p}</li>
                ))}
                {problems.length > 12 ? <li>…and {problems.length - 12} more</li> : null}
              </ul>
            ) : (
              <p className="good">Everything is ready.</p>
            )}
          </section>

          <section className="studio-card">
            <h2>Edit as JSON</h2>
            <p className="muted small">For fine-tuning translations. Same format as the recipe files in the repository.</p>
            {jsonOpen ? (
              <>
                <textarea className="code" rows={18} value={jsonText} onChange={(e) => setJsonText(e.target.value)} />
                <div className="row">
                  <button
                    className="btn small"
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(jsonText) as Draft;
                        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.ingredients) || !parsed.locales) {
                          throw new Error("This does not look like a recipe.");
                        }
                        update(() => ({ ...parsed, id: draft.id }));
                        setJsonOpen(false);
                      } catch (e) {
                        setMsg({ kind: "error", text: `JSON: ${(e as Error).message}` });
                      }
                    }}
                  >
                    Apply JSON
                  </button>
                  <button className="btn ghost small" onClick={() => setJsonOpen(false)}>
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <button
                className="btn ghost small"
                onClick={() => {
                  setJsonText(JSON.stringify(draft, null, 2));
                  setJsonOpen(true);
                }}
              >
                Open JSON
              </button>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label>
      {label}
      <input type="number" min="0" step="1" value={Number.isFinite(value) ? value : 0} onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </label>
  );
}

function RowTools({ onUp, onDown, onRemove }: { onUp: () => void; onDown: () => void; onRemove: () => void }) {
  return (
    <span className="row-tools">
      <button type="button" onClick={onUp} aria-label="Move up">
        ↑
      </button>
      <button type="button" onClick={onDown} aria-label="Move down">
        ↓
      </button>
      <button type="button" onClick={onRemove} aria-label="Remove">
        ×
      </button>
    </span>
  );
}

/** Puts the AI's English recipe into the draft. Other languages keep their text until translated again. */
function applyEnglish(d: Draft, e: EnglishRecipe): Draft {
  const sameShape =
    d.ingredients.length === e.ingredients.length &&
    d.ingredients.every((ing, i) => ("group" in ing ? "group" : "item") === e.ingredients[i].kind);
  const ingredients: DraftIngredient[] = e.ingredients.map((line, i) => {
    const old = sameShape ? d.ingredients[i] : undefined;
    const keep = (l: Locale) => (old ? ("group" in old ? old.group[l] : old[l]) : undefined);
    const others = Object.fromEntries(OTHER.map((l) => [l, keep(l)]).filter(([, v]) => v)) as Partial<Record<Locale, string>>;
    return line.kind === "group"
      ? { group: { ...others, en: line.name } }
      : { qty: line.qty, unit: line.unit as Unit | null, ...others, en: line.name };
  });
  const prevSlug = d.locales.en?.slug;
  const autoSlug = !prevSlug || prevSlug === slugify(d.locales.en?.title ?? "");
  return {
    ...d,
    category: e.category,
    diets: e.diets,
    prepMinutes: e.prepMinutes,
    cookMinutes: e.cookMinutes,
    restMinutes: e.restMinutes || undefined,
    servings: e.servings,
    nutrition: e.nutrition,
    ingredients,
    locales: {
      ...d.locales,
      en: {
        slug: autoSlug ? slugify(e.title) : prevSlug!,
        title: e.title,
        description: e.description,
        intro: e.intro,
        cuisine: e.cuisine,
        keywords: e.keywords,
        steps: e.steps,
        tips: e.tips,
      },
    },
  };
}

function applyTranslation(d: Draft, tr: Translation): Draft {
  const next: Draft = { ...d, locales: { ...d.locales } };
  for (const l of OTHER) {
    const v = tr[l as "es" | "fr" | "de"];
    next.locales[l] = {
      slug: slugify(v.slug || v.title),
      title: v.title,
      description: v.description,
      intro: v.intro,
      cuisine: v.cuisine,
      keywords: v.keywords,
      steps: v.steps,
      tips: v.tips,
    };
  }
  next.ingredients = d.ingredients.map((ing, i) => {
    const names = Object.fromEntries(OTHER.map((l) => [l, tr[l as "es" | "fr" | "de"].ingredients[i]]));
    return "group" in ing ? { group: { ...ing.group, ...names } } : { ...ing, ...names };
  });
  next.translatedFrom = englishFingerprint(next);
  return next;
}
