/** Cook profile links and look: shared by the public profile page and the studio. */

export type ProfileLink = { label: string; url: string };
export type LinkKind = "instagram" | "tiktok" | "youtube" | "facebook" | "x" | "pinterest" | "threads" | "bluesky" | "web";

export const MAX_LINKS = 6;

const hosts: [LinkKind, RegExp][] = [
  ["instagram", /(^|\.)instagram\.com$/],
  ["tiktok", /(^|\.)tiktok\.com$/],
  ["youtube", /(^|\.)(youtube\.com|youtu\.be)$/],
  ["facebook", /(^|\.)(facebook\.com|fb\.com)$/],
  ["x", /(^|\.)(x\.com|twitter\.com)$/],
  ["pinterest", /(^|\.)pinterest\.[a-z.]+$/],
  ["threads", /(^|\.)threads\.(net|com)$/],
  ["bluesky", /(^|\.)bsky\.app$/],
];

const kindNames: Record<LinkKind, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
  x: "X",
  pinterest: "Pinterest",
  threads: "Threads",
  bluesky: "Bluesky",
  web: "Website",
};

/** Adds https:// when missing. Returns null for anything that is not a plain http(s) web address. */
export function cleanUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function linkKind(url: string): LinkKind {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return hosts.find(([, re]) => re.test(host))?.[0] ?? "web";
  } catch {
    return "web";
  }
}

/** What a link shows: the cook's own label, else the network's name, else the bare domain. */
export function linkLabel(l: ProfileLink): string {
  if (l.label.trim()) return l.label.trim();
  const kind = linkKind(l.url);
  if (kind !== "web") return kindNames[kind];
  try {
    return new URL(l.url).hostname.replace(/^www\./, "");
  } catch {
    return kindNames.web;
  }
}

/** Keeps only valid links, whatever was stored. */
export function readLinks(raw: unknown): ProfileLink[] {
  if (!Array.isArray(raw)) return [];
  const out: ProfileLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const url = cleanUrl(String((item as { url?: unknown }).url ?? ""));
    if (!url) continue;
    out.push({ url, label: String((item as { label?: unknown }).label ?? "").slice(0, 40) });
    if (out.length === MAX_LINKS) break;
  }
  return out;
}

/** Stored image URL, only if it is https. */
export function readImage(raw: unknown): string | null {
  return typeof raw === "string" && raw.startsWith("https://") ? raw : null;
}

/** A stable colour per cook, used for the default banner and the initials avatar. */
export function cookHue(username: string): number {
  let h = 0;
  for (const ch of username) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

export function initials(name: string): string {
  const parts = name.trim().split(/[\s-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}
