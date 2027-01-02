"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CookAvatar, CookBanner, LinkIcon } from "@/components/CookProfileBits";
import { localeProblems, publishProblems, slugify, statusLabels, type StudioRecipeRow } from "@/lib/draft";
import { locales, sections, type Locale } from "@/lib/i18n";
import { MAX_LINKS, cleanUrl, linkKind, readImage, readLinks, type ProfileLink } from "@/lib/profile";
import { uploadImage } from "./ImageField";
import { BusinessEditor } from "./BusinessEditor";
import { ReviewSection } from "./ReviewSection";
import { readyPostLanguages, type StudioPostRow } from "@/lib/post-draft";
import { refreshSite, useSession, type Profile } from "./useSession";

/** True for those who come from the page for businesses. Only used once the session is known, so never on the server. */
const cameForBusiness = () => new URLSearchParams(window.location.search).get("for") === "business";

/** Only editors see it, so nobody else has to load it. */
const BusinessReview = dynamic(() => import("./BusinessReview").then((m) => m.BusinessReview), { ssr: false });
const CookedReview = dynamic(() => import("./CookedReview").then((m) => m.CookedReview), { ssr: false });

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
  const [mode, setMode] = useState<"signin" | "signup">(() => (cameForBusiness() ? "signup" : "signin"));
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
          : cameForBusiness()
            ? "A free account lets you make a page for your food business, with your products and recipes."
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

type RecipeListRow = Pick<StudioRecipeRow, "id" | "status" | "review_note"> & { slug: string | null } & Record<Locale, string | null>;

type RecipeListItem = Pick<StudioRecipeRow, "id" | "status" | "review_note"> & {
  slug: string | null;
  title: string | null;
  /** False when something is missing before it can be published. */
  ready: boolean;
  languages: Locale[];
};

function Dashboard({ db, session, locale }: { db: SupabaseClient; session: Session; locale: Locale }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recipes, setRecipes] = useState<RecipeListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mediaReady, setMediaReady] = useState(true);
  const forBusiness = cameForBusiness();

  const load = useCallback(async () => {
    const profileQuery = (cols: string) => db.from("profiles").select(cols).eq("id", session.user.id).maybeSingle();
    // Published recipes are many and complete, so only their titles are fetched. The whole text is only needed for
    // the others, to tell what is missing.
    const [full, r, unfinished] = await Promise.all([
      profileQuery("id, username, display_name, bio, role, avatar_url, banner_url, links"),
      db
        .from("recipes")
        .select(`id, status, review_note, slug:data->locales->en->>slug, ${locales.map((l) => `${l}:data->locales->${l}->>title`).join(", ")}`)
        .eq("author_id", session.user.id)
        .order("updated_at", { ascending: false }),
      db.from("recipes").select("id, data").eq("author_id", session.user.id).neq("status", "published"),
    ]);
    // Before migration 0003 the picture/banner/links columns do not exist: load the rest and hide those fields.
    const missing = full.error && (full.error.code === "42703" || /column .* does not exist/i.test(full.error.message));
    const p = missing ? await profileQuery("id, username, display_name, bio, role") : full;
    setMediaReady(!missing);
    const failed = p.error || r.error || unfinished.error;
    if (failed) setError(failed.message);
    setProfile((p.data as unknown as Profile) ?? null);
    const drafts = new Map(((unfinished.data ?? []) as Pick<StudioRecipeRow, "id" | "data">[]).map((d) => [d.id, d.data]));
    setRecipes(
      ((r.data ?? []) as unknown as RecipeListRow[]).map((row) => {
        const data = drafts.get(row.id);
        return {
          id: row.id,
          status: row.status,
          review_note: row.review_note,
          slug: row.slug,
          title: row.en,
          ready: !data || publishProblems({ ...data, id: row.id }).length === 0,
          languages: locales.filter((l) => (data ? localeProblems(data, l).length === 0 : row[l])),
        };
      }),
    );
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
        {profile?.role === "editor" ? <ReviewSection db={db} session={session} /> : null}
        {profile?.role === "editor" ? <BusinessReview db={db} session={session} /> : null}
        {profile?.role === "editor" ? <CookedReview session={session} /> : null}
        {profile && forBusiness ? <BusinessEditor db={db} session={session} profile={profile} locale={locale} startOpen /> : null}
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
              const langs = r.languages;
              return (
                <li key={r.id}>
                  <div>
                    <Link href={`/${locale}/studio/edit?id=${encodeURIComponent(r.id)}`} className="title">
                      {r.title || r.id}
                    </Link>
                    <div className="meta">
                      <span className={`pill ${r.status}`}>{statusLabels[r.status]}</span>
                      <span>Languages: {langs.length ? langs.join(", ").toUpperCase() : "none yet"}</span>
                      {!r.ready && r.status === "draft" ? <span>Not ready to publish</span> : null}
                    </div>
                    {r.review_note && r.status === "draft" ? (
                      <p className="small review-note">
                        <strong>Sent back by an editor:</strong> {r.review_note}
                      </p>
                    ) : null}
                  </div>
                  <div className="row">
                    {r.status === "published" && r.slug ? (
                      <Link className="btn ghost small" href={`/en/${sections.recipes.en}/${r.slug}`} target="_blank">
                        View
                      </Link>
                    ) : null}
                    <Link className="btn ghost small" href={`/${locale}/studio/edit?id=${encodeURIComponent(r.id)}`}>
                      Edit
                    </Link>
                    <button className="btn ghost small" onClick={() => remove(r.id, r.title ?? "")}>
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {profile && !forBusiness ? <BusinessEditor db={db} session={session} profile={profile} locale={locale} /> : null}
        {profile?.role === "editor" ? <PostsSection db={db} session={session} locale={locale} /> : null}
      </section>
      <aside>
        {profile ? <ProfileForm db={db} profile={profile} session={session} onSaved={load} locale={locale} mediaReady={mediaReady} /> : null}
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
  mediaReady,
}: {
  db: SupabaseClient;
  profile: Profile;
  session: Session;
  onSaved: () => void;
  locale: Locale;
  mediaReady: boolean;
}) {
  const [username, setUsername] = useState(profile.username ?? "");
  const [displayName, setDisplayName] = useState(profile.display_name ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [avatar, setAvatar] = useState<string | null>(readImage(profile.avatar_url));
  const [banner, setBanner] = useState<string | null>(readImage(profile.banner_url));
  const [links, setLinks] = useState<ProfileLink[]>(() => readLinks(profile.links));
  const [uploading, setUploading] = useState<"avatar" | "banner" | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  async function pick(kind: "avatar" | "banner", file: File | undefined) {
    if (!file) return;
    setUploading(kind);
    setMsg(null);
    try {
      const url = await uploadImage(db, session.user.id, file, { folder: "profile", maxSide: kind === "avatar" ? 600 : 2000 });
      if (kind === "avatar") setAvatar(url);
      else setBanner(url);
      setMsg({ kind: "ok", text: "Picture uploaded. Save the profile to show it." });
    } catch (e) {
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Upload failed." });
    } finally {
      setUploading(null);
      if (avatarInput.current) avatarInput.current.value = "";
      if (bannerInput.current) bannerInput.current.value = "";
    }
  }

  const setLink = (i: number, patch: Partial<ProfileLink>) =>
    setLinks((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const clean = slugify(username);
    if (clean.length < 3) return setMsg({ kind: "error", text: "Username: at least 3 letters or digits." });
    const filled = links.filter((l) => l.url.trim() || l.label.trim());
    const cleanLinks: ProfileLink[] = [];
    for (const l of filled) {
      const url = cleanUrl(l.url);
      if (!url) return setMsg({ kind: "error", text: `“${l.url || l.label}” is not a web address.` });
      cleanLinks.push({ label: l.label.trim().slice(0, 40), url });
    }
    setBusy(true);
    const { error } = await db
      .from("profiles")
      .update({
        username: clean,
        display_name: displayName.trim() || null,
        bio: bio.trim() || null,
        ...(mediaReady ? { avatar_url: avatar, banner_url: banner, links: cleanLinks } : {}),
      })
      .eq("id", profile.id);
    setBusy(false);
    if (error) {
      const taken = error.code === "23505";
      return setMsg({ kind: "error", text: taken ? "That username is taken." : error.message });
    }
    setUsername(clean);
    setLinks(cleanLinks);
    setMsg({ kind: "ok", text: "Profile saved." });
    refreshSite(session);
    onSaved();
  }

  const shownName = displayName.trim() || username || "?";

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

      {mediaReady ? (
        <div className="profile-media">
          <div className="banner-preview">
            <CookBanner username={username || "cook"} src={banner} alt="" />
          </div>
          <CookAvatar name={shownName} username={username || "cook"} src={avatar} size={88} />
          <div className="media-buttons">
            <button type="button" className="btn ghost small" disabled={!!uploading} onClick={() => avatarInput.current?.click()}>
              {uploading === "avatar" ? "Uploading…" : avatar ? "Change picture" : "Add picture"}
            </button>
            <button type="button" className="btn ghost small" disabled={!!uploading} onClick={() => bannerInput.current?.click()}>
              {uploading === "banner" ? "Uploading…" : banner ? "Change banner" : "Add banner"}
            </button>
          </div>
          <input ref={avatarInput} type="file" accept="image/*" hidden onChange={(e) => pick("avatar", e.target.files?.[0])} />
          <input ref={bannerInput} type="file" accept="image/*" hidden onChange={(e) => pick("banner", e.target.files?.[0])} />
        </div>
      ) : (
        <p className="notice small">
          Profile pictures, banners and links switch on once <code>supabase/migrations/0003_profile_media_links.sql</code> has
          been run in Supabase.
        </p>
      )}
      {mediaReady && (avatar || banner) ? (
        <p className="muted small">
          {avatar ? (
            <button type="button" className="linklike small" onClick={() => setAvatar(null)}>
              Remove picture
            </button>
          ) : null}
          {avatar && banner ? " · " : null}
          {banner ? (
            <button type="button" className="linklike small" onClick={() => setBanner(null)}>
              Remove banner
            </button>
          ) : null}
        </p>
      ) : null}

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

      {mediaReady ? (
        <div className="links-edit">
          <strong className="small">Links</strong>
          <p className="muted small">Instagram, TikTok, YouTube, your blog… Up to {MAX_LINKS}.</p>
          {links.length ? (
            <ul className="link-rows">
              {links.map((l, i) => (
                <li key={i}>
                  <LinkIcon kind={linkKind(cleanUrl(l.url) ?? "")} />
                  <input
                    className="link-label"
                    aria-label="Link name"
                    placeholder="Name shown (optional)"
                    value={l.label}
                    maxLength={40}
                    onChange={(e) => setLink(i, { label: e.target.value })}
                  />
                  <input
                    className="link-url"
                    aria-label="Web address"
                    placeholder="instagram.com/you"
                    value={l.url}
                    inputMode="url"
                    onChange={(e) => setLink(i, { url: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn ghost small remove"
                    aria-label="Remove link"
                    onClick={() => setLinks((ls) => ls.filter((_, j) => j !== i))}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {links.length < MAX_LINKS ? (
            <button type="button" className="linklike small" onClick={() => setLinks((ls) => [...ls, { label: "", url: "" }])}>
              + Add a link
            </button>
          ) : null}
        </div>
      ) : null}

      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
      <button className="btn small" disabled={busy || !!uploading}>
        Save profile
      </button>
      <p className="muted small">
        Role: <strong>{profile.role}</strong>
        {profile.role === "editor"
          ? ". Your recipes are listed on the site and you can use the AI tools."
          : ". An editor approves your recipes before they show on your profile. Editors also get the AI tools and site listing."}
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
      setError(missing ? "The blog table is missing in the database. Run supabase/migrations/0004_blog_posts.sql in Supabase." : error.message);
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
