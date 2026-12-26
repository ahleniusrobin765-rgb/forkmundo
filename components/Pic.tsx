import Image from "next/image";

/** Uploaded photos live here. Only these are resized by next/image (see next.config.ts). */
const UPLOADS = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/`
  : null;

/**
 * A photo in the size the screen needs. Uploads are 1600 px wide and about 500 kB, so they are served
 * smaller, as WebP and with a long cache time. A photo from anywhere else is shown as it is.
 * Fits both server and client components.
 */
export function Pic({
  src,
  alt,
  sizes,
  priority = false,
  width = 1600,
  height = 1200,
}: {
  src: string;
  alt: string;
  /** How wide the photo is shown, as in the HTML sizes attribute. */
  sizes: string;
  /** For the main photo at the top of a page: loaded first instead of when it scrolls into view. */
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  if (UPLOADS && src.startsWith(UPLOADS)) {
    return <Image src={src} alt={alt} sizes={sizes} width={width} height={height} priority={priority} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={priority ? undefined : "lazy"} />;
}
