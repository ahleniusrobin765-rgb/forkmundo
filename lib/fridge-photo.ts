/**
 * A photo of a fridge, on its way to /api/fridge-photo and back. Shared by the page and the route.
 *
 * The photo is sent as it is (a JPEG), and the answer comes line by line while the photo is being read, one food a
 * line, so that the foods can appear one by one: {"id":"milk","x":0.31,"y":0.52}. The last line is {"done":true} or
 * {"error":"failed"}.
 */
export const FRIDGE_PHOTO = {
  /** Longest side in pixels. Labels can be read, and the AI sees the photo in exactly this size. */
  side: 1600,
  /** In bytes. */
  size: 1_500_000,
  /** Photos a day: a visitor, a member, and everybody together. */
  guest: 10,
  member: 40,
  all: 200,
};

/** file: not a photo. full: the whole site has used its photos for today. */
export type PhotoError = "file" | "limit" | "limitGuest" | "full" | "busy" | "failed" | "unavailable" | "network";

/** id: a food on the shelves or a thing in the register. x and y: where it is, as a share of the photo. */
export type Spotted = { id: string; x: number; y: number };
export type PhotoLine = Spotted | { done: true } | { error: PhotoError };

/** What the browser sends: small enough to be quick, and without where and when the photo was taken. */
export async function shrinkForReading(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("file"));
      el.src = url;
    });
    const scale = Math.min(1, FRIDGE_PHOTO.side / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.68, 0.5]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= FRIDGE_PHOTO.size) return { blob, width: canvas.width, height: canvas.height };
    }
    throw new Error("file");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** The login, when there is one. The library behind it is only fetched for those who have logged in here. */
async function token(): Promise<string | null> {
  try {
    if (!Object.keys(localStorage).some((k) => k.startsWith("sb-") && k.includes("auth-token"))) return null;
    const { browserSupabase } = await import("./supabase");
    const session = await browserSupabase()?.auth.getSession();
    return session?.data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

/** Sends a photo and calls `onFood` for each food as it is found. Returns what went wrong, or null. */
export async function readFridge(photo: Blob, signal: AbortSignal, onFood: (food: Spotted) => void): Promise<PhotoError | null> {
  let outcome: PhotoError | null = "failed";
  const take = (line: string) => {
    if (!line.trim()) return;
    const it = JSON.parse(line) as PhotoLine;
    if ("error" in it) outcome = it.error;
    else if ("done" in it) outcome = null;
    else onFood(it);
  };
  try {
    const headers: Record<string, string> = { "Content-Type": "image/jpeg" };
    const login = await token();
    if (login) headers.Authorization = `Bearer ${login}`;
    const res = await fetch("/api/fridge-photo", { method: "POST", headers, body: photo, signal });
    if (!res.ok || !res.body) {
      const { error } = (await res.json().catch(() => ({}))) as { error?: PhotoError };
      return error ?? "failed";
    }
    const reader = res.body.getReader();
    const text = new TextDecoder();
    let rest = "";
    for (;;) {
      const { done, value } = await reader.read();
      rest += text.decode(value, { stream: !done });
      const lines = rest.split("\n");
      rest = done ? "" : lines.pop()!;
      lines.forEach(take);
      if (done) return outcome;
    }
  } catch (err) {
    if (signal.aborted) return null;
    return err instanceof TypeError ? "network" : "failed";
  }
}
