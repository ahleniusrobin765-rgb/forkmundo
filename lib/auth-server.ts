import { userSupabase } from "./supabase";

export type RequestUser = { id: string; role: "member" | "editor" };

/** Reads the Supabase access token from "Authorization: Bearer ..." and returns the user, or null. */
export async function requestUser(req: Request): Promise<RequestUser | null> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const db = userSupabase(token);
  if (!db) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: profile } = await db.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return { id: data.user.id, role: profile?.role === "editor" ? "editor" : "member" };
}
