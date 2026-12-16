"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EnglishPost, PostTranslation } from "@/lib/ai";
import { slugify, today } from "@/lib/draft";
import { languageNames, locales, sections, type Locale } from "@/lib/i18n";
import { Markdown } from "@/lib/markdown";
import {
  emptyPost,
  postFingerprint,
  postLocaleProblems,
  postPublishProblems,
  readingMinutes,
  readyPostLanguages,
  type PostData,
  type PostLocaleContent,
  type PostStatus,
} from "@/lib/post-draft";
import { ImageField, uploadPhoto } from "./ImageField";
import { apiPost, refreshSite, useSession, type Profile } from "./useSession";

const OTHER = ["es", "fr", "de"] as const;
type RecipeRef = { id: string; title: string };

export function PostEditor({ locale }: { locale: Locale }) {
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

function Editor({ db, session, id: idFromUrl, locale }: { db: SupabaseClient; session: Session; id: string | null; locale: Locale }) {
  const [id] = useState(idFromUrl);
  const [rowId, setRowId] = useState<string | null>(id);
  const [post, setPost] = useState<PostData | null>(id ? null : emptyPost());
  const [status, setStatus] = useState<PostStatus>("draft");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recipes, setRecipes] = useState<RecipeRef[]>([]);
  const [undo, setUndo] = useState<PostData | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [instruction, setInstruction] = useState("");
  const [view, setView] = useState<Locale | null>(null);
  const [preview, setPreview] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    db.from("profiles")
      .select("id, username, display_name, bio, role")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data as Profile));
    fetch("/api/recipe-list")
      .then((r) => r.json())
      .then((j: { recipes: RecipeRef[] }) => setRecipes(j.recipes ?? []))
      .catch(() => undefined);
    if (!id) return;
    db.from("posts")
      .select("id, status, data")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) return setMsg({ kind: "error", text: error?.message ?? "Post not found." });
        setPost({ ...(data.data as PostData), id: data.id });
        setStatus(data.status as PostStatus);
      });
  }, [db, id, session.user.id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const problems = useMemo(() => {
    if (!post) return [];
    const p = postPublishProblems({ ...post, id: rowId ?? slugify(post.locales.en?.title ?? "") });
    if (!profile?.username) p.push("Pick a username on your profile first.");
    if (profile && profile.role !== "editor") p.push("Only editors can publish blog posts.");
    return p;
  }, [post, profile, rowId]);

  if (profile && profile.role !== "editor") {
    return (
      <p className="notice">
        The blog is written by editors. <Link href={`/${locale}/studio`}>Back to the studio</Link>
      </p>
    );
  }
  if (!post) return msg ? <p className="error">{msg.text}</p> : <p className="muted">Loading…</p>;

  const en: PostLocaleContent = post.locales.en ?? emptyPost().locales.en!;
  const stale = Boolean(post.translatedFrom) && post.translatedFrom !== postFingerprint(post);
  const recipeTitles = new Map(recipes.map((r) => [r.id, r.title]));

  function update(fn: (d: PostData) => PostData) {
    setPost((d) => (d ? fn(structuredClone(d)) : d));
    setDirty(true);
  }
  const setLocale = (l: Locale, patch: Partial<PostLocaleContent>) =>
    update((d) => {
      const cur = d.locales[l] ?? { slug: "", title: "", description: "", body: "" };
      const next = { ...cur, ...patch };
      if (patch.title !== undefined && (!cur.slug || cur.slug === slugify(cur.title))) next.slug = slugify(patch.title);
      d.locales[l] = next;
      return d;
    });

  /** Inserts a block (on its own lines) at the cursor in the English text. */
  function insertBlock(text: string) {
    const el = bodyRef.current;
    const body = en.body;
    const at = el ? el.selectionStart : body.length;
    const before = body.slice(0, at).replace(/\s*$/, "");
    const after = body.slice(at).replace(/^\s*/, "");
    setLocale("en", { body: `${before}${before ? "\n\n" : ""}${text}\n\n${after}`.replace(/\n+$/, "\n") });
  }

  async function insertPhoto(file: File) {
    setBusy("photo");
    setMsg(null);
    try {
      const url = await uploadPhoto(db, session.user.id, file);
      const alt = window.prompt("Short description of the photo (shown as caption and read by screen readers):", "") ?? "";
      insertBlock(`![${alt.replace(/[\[\]]/g, "")}](${url})`);
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
      if (photoInput.current) photoInput.current.value = "";
    }
  }

  async function save(nextStatus: PostStatus) {
    if (!post) return;
    setMsg(null);
    const title = post.locales.en?.title?.trim();
    if (!title) return setMsg({ kind: "error", text: "Give the post an English title first." });
    if (nextStatus === "published" && problems.length) {
      return setMsg({ kind: "error", text: "Fix the items under “Before you can publish” first." });
    }
    setBusy("save");
    const postId = rowId ?? slugify(title);
    const data: PostData = { ...post, id: postId };
    if (nextStatus === "published" && status !== "published") data.published = today();
    const { error } = rowId
      ? await db.from("posts").update({ data, status: nextStatus }).eq("id", rowId)
      : await db.from("posts").insert({ id: postId, data, status: nextStatus });
    setBusy(null);
    if (error) {
      const text =
        error.code === "23505"
          ? "Another post already has this title. Change the title a little."
          : error.code === "42P01" || /relation .*posts/.test(error.message)
            ? "The blog table is missing in the database. Run supabase/migrations/0003_blog_posts.sql first."
            : error.message;
      return setMsg({ kind: "error", text });
    }
    setPost(data);
    setStatus(nextStatus);
    setDirty(false);
    if (!rowId) {
      setRowId(postId);
      window.history.replaceState(null, "", `/${locale}/studio/post?id=${encodeURIComponent(postId)}`);
    }
    if (nextStatus === "published" || status === "published") refreshSite(session);
    setMsg({
      kind: "ok",
      text:
        nextStatus === "published"
          ? `Published in ${readyPostLanguages(data).map((l) => languageNames[l]).join(", ")}. The site updates within a minute.`
          : "Saved as draft.",
    });
  }

  async function runAi(mode: "edit-post" | "translate-post") {
    if (!post) return;
    setMsg(null);
    setBusy(mode);
    const english: EnglishPost = { title: en.title, description: en.description, body: en.body };
    try {
      if (mode === "edit-post") {
        const { english: out } = await apiPost<{ english: EnglishPost }>(session, "/api/ai", { mode, post: english, instruction });
        setUndo(post);
        setLocale("en", { title: out.title, description: out.description, body: out.body });
        setInstruction("");
        setMsg({ kind: "ok", text: "Done. Read it through, then save. You can undo." });
      } else {
        const { translation } = await apiPost<{ translation: PostTranslation }>(session, "/api/ai", { mode, post: english });
        setUndo(post);
        update((d) => {
          for (const l of OTHER) {
            const v = translation[l];
            d.locales[l] = { slug: slugify(v.slug || v.title), title: v.title, description: v.description, body: v.body };
          }
          d.translatedFrom = postFingerprint(d);
          return d;
        });
        setMsg({ kind: "ok", text: "Spanish, French and German are written. Check them, then save." });
      }
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  const publicHref = status === "published" && en.slug ? `/en/${sections.blog.en}/${en.slug}` : null;
  const shown = view && post.locales[view] ? view : null;

  return (
    <div className="editor">
      <div className="editor-bar">
        <Link href={`/${locale}/studio`} className="linklike">
          ← Studio
        </Link>
        <span className={`pill ${status}`}>{status === "published" ? "Published" : "Draft"}</span>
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
          ) : (
            <>
              <button className="btn ghost small" disabled={!!busy} onClick={() => save("draft")}>
                Save draft
              </button>
              <button className="btn small" disabled={!!busy || problems.length > 0} onClick={() => save("published")}>
                Publish
              </button>
            </>
          )}
        </div>
      </div>
      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}

      <section className="studio-card ai">
        <h2>Write with AI</h2>
        <p className="muted small">
          {en.title
            ? "Describe a change, e.g. “make it shorter”, “add a section on storing leftovers”, “show two of our curry recipes”."
            : "Describe the post you want, e.g. “a guide to the five spices every beginner should own, with a recipe for each”."}
        </p>
        <textarea
          rows={3}
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder={en.title ? "What should change?" : "What should the post be about?"}
        />
        <div className="row">
          <button className="btn small" disabled={!!busy || !instruction.trim()} onClick={() => runAi("edit-post")}>
            {busy === "edit-post" ? "Writing… (up to a minute)" : en.title ? "Apply change" : "Write post"}
          </button>
          {undo ? (
            <button
              className="btn ghost small"
              disabled={!!busy}
              onClick={() => {
                setPost(undo);
                setUndo(null);
                setDirty(true);
              }}
            >
              Undo AI change
            </button>
          ) : null}
        </div>
      </section>

      <div className="editor-grid">
        <section className="studio-card">
          <h2>Post (English)</h2>
          <label>
            Title
            <input value={en.title} onChange={(e) => setLocale("en", { title: e.target.value })} />
          </label>
          <label>
            URL slug <span className="muted small">/en/blog/{en.slug || "…"}</span>
            <input value={en.slug} onChange={(e) => setLocale("en", { slug: slugify(e.target.value) })} />
          </label>
          <label>
            Description <span className="muted small">({en.description.length}/155, shown in Google and on cards)</span>
            <textarea rows={2} value={en.description} onChange={(e) => setLocale("en", { description: e.target.value })} />
          </label>

          <div className="section-head" style={{ marginTop: 18 }}>
            <h3 style={{ margin: 0 }}>
              Text <span className="muted small">({readingMinutes(en.body)} min read)</span>
            </h3>
            <div className="row">
              <button type="button" className={`btn ghost small`} aria-pressed={!preview} onClick={() => setPreview(false)}>
                Write
              </button>
              <button type="button" className={`btn ghost small`} aria-pressed={preview} onClick={() => setPreview(true)}>
                Preview
              </button>
            </div>
          </div>
          {preview ? (
            <div className="md-preview prose post-body">
              <Markdown source={en.body} renderRecipe={(rid) => <RecipeStub title={recipeTitles.get(rid)} id={rid} />} />
            </div>
          ) : (
            <>
              <textarea
                ref={bodyRef}
                className="body"
                rows={22}
                value={en.body}
                onChange={(e) => setLocale("en", { body: e.target.value })}
                placeholder={"Start with a short intro paragraph.\n\n## A heading\n\nMore text…"}
              />
              <div className="row">
                <button type="button" className="btn ghost small" disabled={!!busy} onClick={() => photoInput.current?.click()}>
                  {busy === "photo" ? "Uploading…" : "+ Photo in text"}
                </button>
                <select
                  aria-label="Insert a recipe card"
                  value=""
                  onChange={(e) => e.target.value && insertBlock(`{{recipe:${e.target.value}}}`)}
                  style={{ maxWidth: 280 }}
                >
                  <option value="">+ Recipe card…</option>
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void insertPhoto(f);
                  }}
                />
              </div>
            </>
          )}
          <p className="md-help">
            <code>## Heading</code> <code>### Smaller heading</code> <code>- list</code> <code>1. numbered</code>{" "}
            <code>&gt; quote</code> <code>**bold**</code> <code>*italic*</code> <code>[text](/en/recipes/…)</code>. Leave a blank
            line between paragraphs. A recipe card line shows the recipe in the reader’s language.
          </p>
        </section>

        <aside>
          <section className="studio-card">
            <h2>Cover photo</h2>
            <ImageField
              db={db}
              userId={session.user.id}
              value={post.image}
              alt={en.title}
              onChange={(url) =>
                update((d) => {
                  if (url) d.image = url;
                  else delete d.image;
                  return d;
                })
              }
            />
          </section>

          <section className="studio-card">
            <h2>Languages</h2>
            <p className="muted small">
              English is enough to publish. A translation shows on the site once it is complete.
            </p>
            <ul className="lang-status">
              {locales.map((l) => {
                const p = postLocaleProblems(post, l);
                const added = Boolean(post.locales[l]);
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
                      <>
                        <button type="button" className="linklike small" style={{ marginLeft: 8 }} onClick={() => setView(view === l ? null : l)}>
                          {view === l ? "Close" : "Edit"}
                        </button>
                        <button
                          type="button"
                          className="linklike small"
                          style={{ marginLeft: 8 }}
                          onClick={() =>
                            update((d) => {
                              delete d.locales[l];
                              return d;
                            })
                          }
                        >
                          Remove
                        </button>
                      </>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {stale ? (
              <p className="notice small">You changed the English text after translating. Translate again so all languages match.</p>
            ) : null}
            <button className="btn small" disabled={!!busy || !en.title || !en.body.trim()} onClick={() => runAi("translate-post")}>
              {busy === "translate-post" ? "Translating… (up to a minute)" : "Translate to ES, FR and DE with AI (optional)"}
            </button>
          </section>

          {shown ? (
            <section className="studio-card">
              <h2>{languageNames[shown]}</h2>
              <label>
                Title
                <input value={post.locales[shown]!.title} onChange={(e) => setLocale(shown, { title: e.target.value })} />
              </label>
              <label>
                URL slug
                <input value={post.locales[shown]!.slug} onChange={(e) => setLocale(shown, { slug: slugify(e.target.value) })} />
              </label>
              <label>
                Description
                <textarea rows={3} value={post.locales[shown]!.description} onChange={(e) => setLocale(shown, { description: e.target.value })} />
              </label>
              <label>
                Text
                <textarea className="body" rows={16} value={post.locales[shown]!.body} onChange={(e) => setLocale(shown, { body: e.target.value })} />
              </label>
            </section>
          ) : null}

          <section className="studio-card">
            <h2>Before you can publish</h2>
            {problems.length ? (
              <ul className="problems">
                {problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            ) : (
              <p className="good">Everything is ready.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function RecipeStub({ id, title }: { id: string; title?: string }) {
  return (
    <p className="notice small">
      Recipe card: <strong>{title ?? id}</strong>
      {title ? null : " (not found: check the id)"}
    </p>
  );
}
