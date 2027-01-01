import Image from "next/image";
import { isUpload } from "@/lib/uploads";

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
  if (isUpload(src)) {
    return <Image src={src} alt={alt} sizes={sizes} width={width} height={height} priority={priority} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={priority ? undefined : "lazy"} />;
}
