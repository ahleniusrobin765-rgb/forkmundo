"use client";

import { useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

export const IMAGE_BUCKET = "recipe-images";
const MAX_SIDE = 1600;

/** Shrinks a photo to at most `maxSide` px on the longest side and re-encodes it as JPEG. */
async function shrink(file: File, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read the image."))), "image/jpeg", 0.85),
  );
}

/**
 * Shrinks and uploads one picture to the cook's own folder in the public bucket and returns its URL.
 * `folder` is a sub-folder under the user id, e.g. "profile".
 */
export async function uploadImage(
  db: SupabaseClient,
  userId: string,
  file: File,
  { maxSide = MAX_SIDE, folder }: { maxSide?: number; folder?: string } = {},
): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Pick an image file (JPEG, PNG, WebP or HEIC).");
  const blob = await shrink(file, maxSide);
  const path = `${userId}/${folder ? `${folder}/` : ""}${crypto.randomUUID()}.jpg`;
  const { error } = await db.storage
    .from(IMAGE_BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return db.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function ImageField({
  db,
  userId,
  value,
  alt,
  onChange,
}: {
  db: SupabaseClient;
  userId: string;
  value: string | undefined;
  alt: string;
  onChange: (url: string | undefined) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      // The previous photo stays in storage: the saved recipe may still point to it until the cook saves.
      onChange(await uploadImage(db, userId, file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="image-field">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt={alt} />
      ) : (
        <p className="muted small">No photo yet. Until there is one, the recipe shows a drawn placeholder.</p>
      )}
      <div className="row">
        <button type="button" className="btn small" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
        </button>
        {value && !busy && (
          <button type="button" className="linklike small" onClick={() => onChange(undefined)}>
            Remove
          </button>
        )}
      </div>
      <p className="muted small">Landscape works best (4:3). Large photos are shrunk to 1600 px.</p>
      {error && <p className="error small">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
        }}
      />
    </div>
  );
}

/** Shrinks and uploads a photo to the cook's folder; returns its public URL. */
export const uploadPhoto = (db: SupabaseClient, userId: string, file: File) => uploadImage(db, userId, file);
