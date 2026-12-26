"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n";

export type NotFoundTexts = Record<Locale, { title: string; text: string; links: { href: string; label: string }[] }>;

/** A 404 page is not told which language it is in, so the address decides. */
export function NotFoundText({ texts }: { texts: NotFoundTexts }) {
  const first = usePathname()?.split("/")[1] ?? "";
  const t = texts[isLocale(first) ? first : defaultLocale];
  return (
    <main className="wrap" style={{ padding: "96px 20px", textAlign: "center" }}>
      <p>404</p>
      <h1>{t.title}</h1>
      <p>{t.text}</p>
      <p style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
        {t.links.map((l, i) => (
          <Link key={l.href} href={l.href} className={i ? "btn ghost" : "btn"}>
            {l.label} →
          </Link>
        ))}
      </p>
    </main>
  );
}
