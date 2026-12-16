"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { localeProblems, publishProblems, slugify, type StudioRecipeRow } from "@/lib/draft";
import { locales, sections, type Locale } from "@/lib/i18n";
import { readyPostLanguages, type StudioPostRow } from "@/lib/post-draft";
import { refreshSite, useSession, type Profile } from "./useSession";

export function StudioApp({ locale }: { locale: Locale }) {
  const { db, session, ready } = useSession();
  if (!ready) return <p className="muted">Loading…</p>;
  if (!db) {
    return (
      <div className="notice">
        <strong>Accounts are not switched on yet.</strong> Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and redeploy.
      </div>
    );
  }
  if (!session) return <SignIn db={db} />;
  return <Dashboard db={db} session={session} locale={locale} />;
}

function SignIn({ db }: { db: SupabaseClient }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const redirect = typeof window !== "undefined" ? window.location.href : undefined;
    const { data, error } =
      mode === "signin"
        ? await db.auth.signInWithPassword({ email, password })
        : await db.auth.signUp({ email, password, options: { emailRedirectTo: redirect } });
    setBusy(false);
    if (error) return setMessage({ kind: "error", text: error.message });
    if (mode === "signup" && !data.session) {
      setMessage({ kind: "ok", text: "Check your inbox and click the link to confirm your email, then sign in." });
    }
  }

  async function magicLink() {
    if (!email) return setMessage({ kind: "error", text: "Enter your email first." });
    setBusy(true);
    const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } });
    setBusy(false);
    setMessage(error ? { kind: "error", text: error.message } : { kind: "ok", text: "We sent you a sign-in link." });
  }

  return (
    <form className="studio-card auth" onSubmit={submit}>
      <h2>{mode === "signin" ? "Sign in" : "Create your account"}</h2>
      <p className="muted">
        {mode === "signin"
          ? "Sign in to write recipes and edit your profile."
          : "A free account lets you write recipes and show them on your own cook profile."}
      </p>
      <label>
        Email
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Password
        <input
          type="password"
          required
          minLength={8}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {message ? <p className={message.kind === "error" ? "error" : "ok"}>{message.text}</p> : null}
      <div className="row">
        <button className="btn" disabled={busy}>
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
        {mode === "signin" ? (
          <button type="button" className="btn ghost" onClick={magicLink} disabled={busy}>
            Email me a link instead
          </button>
        ) : null}
      </div>
      <p className="muted small">
        {mode === "signin" ? "New here? " : "Already have an account? "}
        <button type="button" className="linklike" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </form>
  );
}

function Dashboard({ db, session, locale }: { db: SupabaseClient; session: Session; locale: Locale }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recipes, setRecipes] = useState<StudioRecipeRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [p, r] = await Promise.all([
      db.from("profiles").select("id, username, display_name, bio, role").eq("id", session.user.id).maybeSingle(),
      db
        .from("recipes")
        .select("id, author_id, status, data, created_at, updated_at")
        .eq("author_id", session.user.id)
        .order("updated_at", { ascending: false }),
    ]);
    if (p.error || r.error) setError((p.error || r.error)!.message);
    setProfile((p.data as Profile) ?? null);
    setRecipes((r.data as StudioRecipeRow[]) ?? []);
  }, [db, session.user.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: string, title: string) {
    if (!window.confirm(`Delete “${title || id}”? This cannot be undone.`)) return;
    const { error } = await db.from("recipes").delete().eq("id", id);
    if (error) return setError(error.message);
    refreshSite(session);
    load();
  }

  return (
    <div className="studio-grid">
      <section>
        <div className="section-head">
          <h2>My recipes</h2>
          <Link className="btn small" href={`/${locale}/studio/edit`}>
            New recipe
          </Link>
        </div>
        {error ? <p className="error">{error}</p> : null}
        {recipes === null ? (
          <p className="muted">Loading…</p>
        ) : recipes.length === 0 ? (
          <p className="empty">No recipes yet. Start with “New recipe”.</p>
        ) : (
          <ul className="studio-list">
            {recipes.map((r) => {
              const en = r.data.locales.en;
              const ready = publishProblems({ ...r.data, id: r.id }).length === 0;
              const langs = locales.filter((l) => localeProblems(r.data, l).length === 0);
              return (
                <li key={r.id}>
                  <div>
                    <Link href={`/${locale}/studio/edit?id=${encodeURIComponent(r.id)}`} className="title">
                      {en?.title || r.id}
                    </Link>
                    <div className="meta">
                      <span className={`pill ${r.status}`}>{r.status === "published" ? "Published" : "Draft"}</span>
                      <span>Languages: {langs.length ? langs.join(", ").toUpperCase() : "none yet"}</span>
                      {!ready && r.status === "draft" ? <span>Not ready to publish</span> : null}
                    </div>
                  </div>
                  <div className="row">
                    {r.status === "published" && en?.slug ? (
                      <Link className="btn ghost small" href={`/en/${sections.recipes.en}/${en.slug}`} target="_blank">
                        View
                      </Link>
                    ) : null}
                    <Link className="btn ghost small" href={`/${locale}/studio/edit?id=${encodeURIComponent(r.id)}`}>
                      Edit
                    </Link>
                    <button className="btn ghost small" onClick={() => remove(r.id, en?.title ?? "")}>
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {profile?.role === "editor" ? <PostsSection db={db} session={session} locale={locale} /> : null}
      </section>
      <aside>
        {profile ? <ProfileForm db={db} profile={profile} session={session} onSaved={load} locale={locale} /> : null}
        <p className="muted small">
          Signed in as {session.user.email}.{" "}
          <button className="linklike" onClick={() => db.auth.signOut()}>
            Sign out
          </button>
        </p>
      </aside>
    </div>
  );
}

function ProfileForm({
  db,
  profile,
  session,
  onSaved,
  locale,
}: {
  db: SupabaseClient;
  profile: Profile;
  session: Session;
  onSaved: () => void;
  locale: Locale;
}) {
  const [username, setUsername] = useState(profile.username ?? "");
  const [displayName, setDisplayName] = useState(profile.display_name ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const clean = slugify(username);
    if (clean.length < 3) return setMsg({ kind: "error", text: "Username: at least 3 letters or digits." });
    setBusy(true);
    const { error } = await db
      .from("profiles")
      .update({ username: clean, display_name: displayName.trim() || null, bio: bio.trim() || null })
      .eq("id", profile.id);
    setBusy(false);
    if (error) {
      const taken = error.code === "23505";
      return setMsg({ kind: "error", text: taken ? "That username is taken." : error.message });
    }
    setUsername(clean);
    setMsg({ kind: "ok", text: "Profile saved." });
    refreshSite(session);
    onSaved();
  }

  return (
    <form className="studio-card" onSubmit={save}>
      <h2>My profile</h2>
      {!profile.username ? (
        <p className="notice">Pick a username. Your recipes can only be published once you have one.</p>
      ) : (
        <p className="muted small">
          Public page:{" "}
          <Link href={`/${locale}/${sections.cooks[locale]}/${profile.username}`} target="_blank">
            /{sections.cooks[locale]}/{profile.username}
          </Link>
        </p>
      )}
      <label>
        Username
        <input value={username} onChange={(e) => setUsername(e.target.value)} maxLength={30} placeholder="e.g. anna-cooks" />
      </label>
      <label>
        Name shown on recipes
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} />
      </label>
      <label>
        About you
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} rows={4} />
      </label>
      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
      <button className="btn small" disabled={busy}>
        Save profile
      </button>
      <p className="muted small">
        Role: <strong>{profile.role}</strong>
        {profile.role === "editor"
          ? ". Your recipes are listed on the site and you can use the AI tools."
          : ". Your published recipes show on your profile. Editors also get the AI tools and site listing."}
      </p>
    </form>
  );
}

function PostsSection({ db, session, locale }: { db: SupabaseClient; session: Session; locale: Locale }) {
  const [posts, setPosts] = useState<StudioPostRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db
      .from("posts")
      .select("id, author_id, status, data, created_at, updated_at")
      .eq("author_id", session.user.id)
      .order("updated_at", { ascending: false });
    if (error) {
      const missing = error.code === "42P01" || /relation .*posts|could not find the table/i.test(error.message);
      setError(missing ? "The blog table is missing in the database. Run supabase/migrations/0003_blog_posts.sql in Supabase." : error.message);
    }
    setPosts((data as StudioPostRow[]) ?? []);
  }, [db, session.user.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: string, title: string) {
    if (!window.confirm(`Delete the post “${title || id}”? This cannot be undone.`)) return;
    const { error } = await db.from("posts").delete().eq("id", id);
    if (error) return setError(error.message);
    refreshSite(session);
    load();
  }

  return (
    <div style={{ marginTop: 40 }}>
      <div className="section-head">
        <h2>Blog posts</h2>
        <Link className="btn small" href={`/${locale}/studio/post`}>
          New post
        </Link>
      </div>
      {error ? <p className="error">{error}</p> : null}
      {posts === null ? (
        <p className="muted">Loading…</p>
      ) : posts.length === 0 ? (
        <p className="empty">No posts yet. Start with “New post”.</p>
      ) : (
        <ul className="studio-list">
          {posts.map((p) => {
            const en = p.data.locales.en;
            const langs = readyPostLanguages(p.data);
            const href = `/${locale}/studio/post?id=${encodeURIComponent(p.id)}`;
            return (
              <li key={p.id}>
                <div>
                  <Link href={href} className="title">
                    {en?.title || p.id}
                  </Link>
                  <div className="meta">
                    <span className={`pill ${p.status}`}>{p.status === "published" ? "Published" : "Draft"}</span>
                    <span>Languages: {langs.length ? langs.join(", ").toUpperCase() : "none yet"}</span>
                  </div>
                </div>
                <div className="row">
                  {p.status === "published" && en?.slug ? (
                    <Link className="btn ghost small" href={`/en/${sections.blog.en}/${en.slug}`} target="_blank">
                      View
                    </Link>
                  ) : null}
                  <Link className="btn ghost small" href={href}>
                    Edit
                  </Link>
                  <button className="btn ghost small" onClick={() => remove(p.id, en?.title ?? "")}>
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
