import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { AiError } from "@/lib/ai";
import { requestUser } from "@/lib/auth-server";
import { spotFoods } from "@/lib/fridge-ai";
import { FRIDGE_PHOTO, type PhotoError, type PhotoLine } from "@/lib/fridge-photo";
import { cleanJpeg } from "@/lib/jpeg";
import { takeBurst, takeQuota, visitorKey } from "@/lib/quota";

/**
 * The camera on "What can I cook with what I have?": POST a JPEG, and the foods in it come back one by one, a line of
 * JSON each (see lib/fridge-photo.ts). The photo goes to the AI and nowhere else: it is not saved.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

const PER_MINUTE = 6;
/** Smaller than this there is nothing to see. */
const SMALLEST = 120;

const fail = (status: number, error: PhotoError) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return fail(503, "unavailable");

  if (Number(req.headers.get("content-length") ?? 0) > FRIDGE_PHOTO.size) return fail(413, "file");
  const bytes = new Uint8Array(await req.arrayBuffer());
  const photo = bytes.length <= FRIDGE_PHOTO.size ? cleanJpeg(bytes) : null;
  if (!photo || Math.min(photo.width, photo.height) < SMALLEST || Math.max(photo.width, photo.height) > FRIDGE_PHOTO.side) return fail(400, "file");

  // An editor's photos are not counted, only how close together they come.
  const user = await requestUser(req);
  const who = user ? `fridge-user:${user.id}` : `fridge:${visitorKey(req)}`;
  if (!takeBurst(who, PER_MINUTE)) return fail(429, "busy");
  if (user?.role !== "editor") {
    if (!(await takeQuota(who, user ? FRIDGE_PHOTO.member : FRIDGE_PHOTO.guest))) return fail(429, user ? "limit" : "limitGuest");
    if (!(await takeQuota("fridge-all", FRIDGE_PHOTO.all))) return fail(429, "full");
  }

  const abort = new AbortController();
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: PhotoLine) => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
      try {
        for await (const food of spotFoods({ jpeg: photo.bytes, width: photo.width, height: photo.height }, abort.signal)) send(food);
        send({ done: true });
      } catch (err) {
        if (abort.signal.aborted) return;
        send({ error: codeOf(err) });
      }
      controller.close();
    },
    cancel() {
      abort.abort();
    },
  });
  return new Response(body, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Content-Type-Options": "nosniff" },
  });
}

function codeOf(err: unknown): PhotoError {
  if (err instanceof Anthropic.RateLimitError) return "busy";
  if (err instanceof Anthropic.AuthenticationError) {
    console.error("fridge-photo: the Anthropic API key was rejected");
    return "unavailable";
  }
  if (err instanceof Anthropic.BadRequestError) {
    console.error("fridge-photo: photo rejected", err.message);
    return "file";
  }
  if (err instanceof Anthropic.APIError) {
    console.error("fridge-photo: Anthropic API error", err.status, err.message);
    return err.status === 529 ? "busy" : "failed";
  }
  console.error("fridge-photo:", err instanceof AiError ? err.message : err);
  return "failed";
}
