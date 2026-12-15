import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requestUser } from "@/lib/auth-server";

/** Called by the studio after a recipe is published, changed or removed, so the site shows it at once. */
export async function POST(req: Request) {
  const user = await requestUser(req);
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  revalidatePath("/[locale]", "layout");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}
