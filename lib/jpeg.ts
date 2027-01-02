/**
 * Reads a JPEG and keeps only the picture: where and when it was taken, the phone, texts, thumbnails and anything
 * after the end are left out. Null if it is not a JPEG.
 */
export function cleanJpeg(bytes: Uint8Array): { bytes: Uint8Array<ArrayBuffer>; width: number; height: number } | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const kept: Uint8Array[] = [bytes.subarray(0, 2)];
  let size: { width: number; height: number } | null = null;
  let at = 2;
  const word = (i: number) => bytes[i] * 256 + bytes[i + 1];
  while (at + 1 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    if (marker === 0xff) {
      at++;
      continue;
    }
    if (marker === 0xd9) {
      kept.push(bytes.subarray(at, at + 2));
      return size && { bytes: join(kept), ...size };
    }
    const end = at + 2 + word(at + 2);
    if (!(end > at + 3 && end <= bytes.length)) return null;
    // Start of frame: the size of the picture. C4, C8 and CC are something else.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      size = { height: word(at + 5), width: word(at + 7) };
    }
    // APP1 to APP15 and comments hold the rest. APP14 says how the colours are stored, so it stays.
    const aside = (marker >= 0xe1 && marker <= 0xef && marker !== 0xee) || marker === 0xfe;
    if (!aside) kept.push(bytes.subarray(at, end));
    at = end;
    if (marker !== 0xda) continue;
    // The picture itself goes on until the next marker that is not part of it.
    const start = at;
    while (at + 1 < bytes.length && !(bytes[at] === 0xff && bytes[at + 1] !== 0 && !(bytes[at + 1] >= 0xd0 && bytes[at + 1] <= 0xd7))) at++;
    kept.push(bytes.subarray(start, at));
  }
  return null;
}

function join(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
