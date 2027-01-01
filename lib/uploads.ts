/** Uploaded photos live here. Only these are resized by next/image (see next.config.ts). */
const UPLOADS = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/`
  : null;

export const isUpload = (src: string): boolean => Boolean(UPLOADS && src.startsWith(UPLOADS));

/**
 * The address of a photo for link previews (og:image). Preview bots fetch it over and over, so they get the 1200 px
 * version that the site itself keeps, not the original from Supabase, where traffic is limited.
 */
export const shareImage = (src: string): string =>
  isUpload(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75` : src;
