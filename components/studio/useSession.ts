"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { browserSupabase } from "@/lib/supabase";

export type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  role: "member" | "editor";
  avatar_url?: string | null;
  banner_url?: string | null;
  links?: unknown;
};

/** Current Supabase session in the browser. `ready` is false until the stored session has been read. */
export function useSession(): { db: SupabaseClient | null; session: Session | null; ready: boolean } {
  const db = browserSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!db) {
      setReady(true);
      return;
    }
    db.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [db]);
  return { db, session, ready };
}

/** POST to one of our API routes as the signed-in user. */
export async function apiPost<T>(session: Session, path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

/** Ask the site to rebuild its pages so a change shows at once (best effort). */
export function refreshSite(session: Session) {
  apiPost(session, "/api/revalidate", {}).catch(() => undefined);
}
