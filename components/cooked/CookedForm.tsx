"use client";

/** The form where a visitor shows what they have cooked: an empty instant photo to fill in, stars, time and a tip. */
import { useEffect, useRef, useState } from "react";
import { COOKED_LIMITS } from "@/lib/cooked-entry";
import { readMine, writeMine, type Sent } from "@/lib/cooked-mine";
import type { Locale } from "@/lib/i18n";
import { cookedFormDict } from "@/lib/i18n-cooked-form";
import { CloseIcon } from "../KitchenIcons";
import { Stars } from "./Stars";
import "./form.css";

type Photo = {
  /** What is sent, or null for the one that was sent before. */
  blob: Blob | null;
  /** What is shown, and the tiny copy that is kept. */
  src: string;
  thumb: string;
};
type Field = "stars" | "name" | "minutes" | "photo";
type Phase = "form" | "sending" | "thanks";

/** The middle of a photo as a square JPEG, without where and when it was taken. */
async function square(file: File): Promise<Photo> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const from = Math.min(img.naturalWidth, img.naturalHeight);
    if (from < COOKED_LIMITS.smallest) throw new Error("too small");
    const draw = (side: number) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = side;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, side, side);
      ctx.drawImage(img, (img.naturalWidth - from) / 2, (img.naturalHeight - from) / 2, from, from, 0, 0, side, side);
      return canvas;
    };
    const canvas = draw(Math.min(COOKED_LIMITS.side, from));
    for (const quality of [0.82, 0.72, 0.6, 0.45]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      // About 300 kB is enough for a photo of this size. Only very busy ones need more.
      if (blob && blob.size <= (quality > 0.6 ? 320_000 : COOKED_LIMITS.photo)) {
        return { blob, src: URL.createObjectURL(blob), thumb: draw(240).toDataURL("image/jpeg", 0.7) };
      }
    }
    throw new Error("too big");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function CookedForm({
  recipeId,
  locale,
  title,
  open,
  measured,
  onClose,
  onSent,
}: {
  recipeId: string;
  locale: Locale;
  title: string;
  open: boolean;
  /** Minutes from start to finish in cook mode. */
  measured: number | null;
  onClose: () => void;
  onSent: (sent: boolean) => void;
}) {
  const t = cookedFormDict(locale);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const file = useRef<HTMLInputElement>(null);

  // What was sent before, or only the name. The form is never rendered on the server, so this can be read at once.
  const [start] = useState(readMine);
  const [sent, setSent] = useState<Sent | null>(start.sent[recipeId] ?? null);
  const [phase, setPhase] = useState<Phase>(sent ? "thanks" : "form");
  const [photo, setPhoto] = useState<Photo | null>(sent?.thumb ? { blob: null, src: sent.thumb, thumb: sent.thumb } : null);
  const [stars, setStars] = useState(sent?.stars ?? 0);
  const [hover, setHover] = useState(0);
  const [minutes, setMinutes] = useState(sent?.minutes ? String(sent.minutes) : "");
  const [fromCook, setFromCook] = useState(false);
  const [comment, setComment] = useState(sent?.comment ?? "");
  const [name, setName] = useState(sent?.name ?? start.name);
  const [error, setError] = useState<{ field?: Field; text: string } | null>(null);
  const [sure, setSure] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.classList.add("has-dialog");
      setError(null);
      setSure(false);
      if (measured) {
        setMinutes(String(measured));
        setFromCook(true);
        // They come straight from cooking it again.
        setPhase("form");
      }
    } else if (!open && d.open) d.close();
  }, [open, measured]);

  const closed = () => {
    document.documentElement.classList.remove("has-dialog");
    onClose();
  };

  const choose = async (f: File | undefined) => {
    if (!f) return;
    try {
      setPhoto(await square(f));
      setError(null);
    } catch {
      setError({ field: "photo", text: t.errors.photo });
    }
  };

  const fail = (field: Field, text: string) => {
    setError({ field, text });
    dialog.current?.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus();
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const mins = minutes.trim() ? Number(minutes) : null;
    if (!stars) return fail("stars", t.errors.stars);
    if (!name.trim()) return fail("name", t.errors.name);
    if (mins !== null && !(Number.isInteger(mins) && mins >= 1 && mins <= COOKED_LIMITS.minutes)) return fail("minutes", t.errors.minutes);

    const mine = readMine();
    const body = new FormData();
    body.set("recipe", recipeId);
    body.set("locale", locale);
    body.set("key", mine.key);
    body.set("name", name.trim());
    body.set("stars", String(stars));
    if (mins) body.set("minutes", String(mins));
    body.set("comment", comment.trim());
    body.set("website", new FormData(e.currentTarget).get("website") ?? "");
    if (photo?.blob) body.set("photo", photo.blob, "photo.jpg");
    else if (photo) body.set("keep", "1");

    setError(null);
    setPhase("sending");
    try {
      const res = await fetch("/api/cooked", { method: "POST", body });
      if (!res.ok) {
        const code = ((await res.json().catch(() => null)) as { error?: string } | null)?.error;
        throw new Error(code === "limit" || code === "photo" ? t.errors[code] : t.errors.failed);
      }
      const now: Sent = { name: name.trim(), stars, minutes: mins, comment: comment.trim(), thumb: photo?.thumb ?? null, at: Date.now() };
      writeMine(mine, recipeId, now);
      setSent(now);
      onSent(true);
      setPhase("thanks");
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    } catch (err) {
      setPhase("form");
      setError({ text: err instanceof Error && Object.values(t.errors).includes(err.message) ? err.message : t.errors.failed });
    }
  };

  const takeBack = async () => {
    if (!sure) return setSure(true);
    const mine = readMine();
    try {
      const res = await fetch("/api/cooked", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe: recipeId, key: mine.key }),
      });
      if (!res.ok) throw new Error();
      writeMine(mine, recipeId, null);
      setSent(null);
      setPhoto(null);
      setStars(0);
      setMinutes("");
      setComment("");
      onSent(false);
      setPhase("form");
      setSure(false);
      dialog.current?.close();
    } catch {
      setError({ text: t.errors.failed });
    }
  };

  const shownStars = hover || stars;
  return (
    <dialog
      ref={dialog}
      className="changer cooked-dialog"
      aria-labelledby="cooked-form-title"
      onClose={closed}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className="changer-inner">
        <header className="cooked-dialog-head">
          <div>
            <h2 id="cooked-form-title" ref={heading} tabIndex={-1}>
              {phase === "thanks" && sent ? t.thanks(sent.name) : t.title}
            </h2>
            <p>{title}</p>
          </div>
          <button type="button" className="icon-btn" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
        </header>

        {phase === "thanks" && sent ? (
          <div className="cooked-thanks">
            <div className={`snap is-mine${sent.thumb ? "" : " is-note"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {sent.thumb ? <img src={photo?.src ?? sent.thumb} alt="" /> : null}
              {sent.comment ? <p className="snap-tip">{sent.comment}</p> : null}
              <p className="snap-by">
                <span className="snap-name">{sent.name}</span>
                <Stars value={sent.stars} label={t.starNames[sent.stars - 1]} />
              </p>
            </div>
            <div className="cooked-thanks-text">
              <p>{t.thanksText}</p>
              {error ? (
                <p className="changer-error" role="alert">
                  {error.text}
                </p>
              ) : null}
              <div className="cooked-thanks-actions">
                <button type="button" className="btn" onClick={() => dialog.current?.close()}>
                  {t.done}
                </button>
                <button type="button" className="linklike" onClick={() => setPhase("form")}>
                  {t.edit}
                </button>
                <button type="button" className="linklike" onClick={() => void takeBack()}>
                  {sure ? t.sure : t.takeBack}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form className="cooked-form" onSubmit={(e) => void submit(e)} noValidate>
            <div className="cooked-form-in">
              <div className={`snap is-mine${phase === "sending" ? " is-sending" : ""}`}>
                <label className={`cooked-photo${photo ? " has-photo" : ""}`}>
                  <input
                    ref={file}
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    data-field="photo"
                    onChange={(e) => {
                      void choose(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                  {photo ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.src} alt="" />
                      <span className="cooked-photo-change">{t.change}</span>
                    </>
                  ) : (
                    <>
                      <Camera />
                      <strong>{t.photo}</strong>
                      <small>{t.photoHint}</small>
                    </>
                  )}
                </label>
                {photo ? (
                  <button type="button" className="cooked-photo-off" aria-label={t.remove} title={t.remove} onClick={() => setPhoto(null)}>
                    <CloseIcon size={16} />
                  </button>
                ) : null}
                <input
                  className="cooked-name"
                  type="text"
                  autoComplete="given-name"
                  maxLength={COOKED_LIMITS.name}
                  aria-label={t.name}
                  placeholder={t.name}
                  value={name}
                  data-field="name"
                  aria-invalid={error?.field === "name" || undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError(null);
                  }}
                />
              </div>

              <div className="cooked-fields">
                <fieldset className="cooked-stars" onMouseLeave={() => setHover(0)}>
                  <legend>{t.stars}</legend>
                  <div>
                    {t.starNames.map((label, i) => (
                      <label key={label} className={i < shownStars ? "is-on" : undefined} onMouseEnter={() => setHover(i + 1)}>
                        <input
                          type="radio"
                          name="stars"
                          className="visually-hidden"
                          checked={stars === i + 1}
                          data-field={i === 0 ? "stars" : undefined}
                          onChange={() => {
                            setStars(i + 1);
                            setError(null);
                          }}
                        />
                        <span className="visually-hidden">{`${label}: ${t.starWords[i]}`}</span>
                        <Star />
                      </label>
                    ))}
                  </div>
                  <output aria-hidden="true">{shownStars ? t.starWords[shownStars - 1] : ""}</output>
                </fieldset>

                <label className="cooked-field is-minutes">
                  <span>{t.minutes}</span>
                  <span className="cooked-minutes">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={minutes}
                      data-field="minutes"
                      aria-invalid={error?.field === "minutes" || undefined}
                      onChange={(e) => {
                        setMinutes(e.target.value.replace(/\D/g, ""));
                        setFromCook(false);
                        setError(null);
                      }}
                    />{" "}
                    min
                  </span>
                  <small>{fromCook ? t.measured : t.minutesHint}</small>
                </label>

                <label className="cooked-field">
                  <span>
                    {t.comment} <i>{t.optional}</i>
                  </span>
                  <textarea rows={2} maxLength={COOKED_LIMITS.comment} placeholder={t.commentHint} value={comment} onChange={(e) => setComment(e.target.value)} />
                </label>

                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="visually-hidden" />
              </div>
            </div>

            <footer className="cooked-form-foot">
              {error ? (
                <p className="changer-error" role="alert">
                  {error.text}
                </p>
              ) : (
                <small>{t.consent}</small>
              )}
              <button type="submit" className="btn" disabled={phase === "sending"}>
                {phase === "sending" ? t.sending : t.send}
              </button>
            </footer>
          </form>
        )}
      </div>
    </dialog>
  );
}

function Star() {
  return (
    <svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8Z" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function Camera() {
  return (
    <svg width="54" height="54" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M17.5 11.5 20 7.500h8l2.5 4H38a4 4 0 0 1 4 4V36a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V15.500a4 4 0 0 1 4-4Z" fill="#b3241a" />
      <path d="M6 20h36v5H6z" fill="#f0b13a" />
      <circle cx="24" cy="26" r="9.5" fill="#fffdf8" />
      <circle cx="24" cy="26" r="6.5" fill="#1b2620" />
      <circle cx="21.8" cy="23.8" r="1.8" fill="#fffdf8" />
      <circle cx="36.5" cy="16" r="1.8" fill="#fffdf8" />
    </svg>
  );
}
