import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requestUser } from "@/lib/auth-server";
import { dataTags } from "@/lib/supabase";

/**
 * Called by the studio after a recipe is published, changed or removed, so the site shows it at once: every page that
 * lists or shows recipes, posts or cooks carries these tags. Do not use revalidatePath here. It would also throw away
 * the content of all unchanged recipes (see lib/recipes.ts) and download several MB from Supabase each time.
 */
export async function POST(req: Request) {
  const user = await requestUser(req);
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  for (const tag of Object.values(dataTags)) revalidateTag(tag);
  return NextResponse.json({ ok: true });
}
