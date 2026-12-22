import { countActivity } from "@/lib/activity";
import { activityKinds, type ActivityKind } from "@/lib/activity-kinds";
import { takeBurst, visitorKey } from "@/lib/quota";
import { getRecipeById } from "@/lib/recipes";

export const runtime = "nodejs";

/** POST /api/activity { id, kind }: counts a recipe being opened, saved or cooked (see lib/activity.ts). */
export async function POST(req: Request) {
  const done = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  const body = (await req.json().catch(() => null)) as { id?: unknown; kind?: unknown } | null;
  const id = body?.id;
  const kind = body?.kind;
  if (typeof id !== "string" || id.length > 200 || !activityKinds.includes(kind as ActivityKind)) return done(400);
  const visitor = visitorKey(req);
  if (!takeBurst(`activity:${visitor}`, 40)) return done(429);
  if (!(await getRecipeById(id))) return done(404);
  await countActivity(id, kind as ActivityKind, visitor);
  return done(204);
}
