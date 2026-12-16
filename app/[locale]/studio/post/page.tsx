import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Shell } from "@/components/Shell";
import { PostEditor } from "@/components/studio/PostEditor";
import { isLocale, locales, type Locale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Edit blog post", robots: { index: false, follow: false } };

const alternates = Object.fromEntries(locales.map((l) => [l, `/${l}/studio/post`])) as Record<Locale, string>;

export default async function EditPostPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <Shell locale={locale} alternates={alternates} current="studio">
      <div className="wrap studio">
        <Suspense fallback={<p className="muted">Loading…</p>}>
          <PostEditor locale={locale} />
        </Suspense>
      </div>
    </Shell>
  );
}
