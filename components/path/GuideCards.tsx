import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { chapters, guideHref, pathText } from "@/lib/path";
import type { ChapterId } from "@/lib/path/types";
import { GuideArt } from "./GuideArt";
import "./path.css";

/** The guides as links with their drawings. */
export function GuideCards({ locale, except }: { locale: Locale; except?: ChapterId }) {
  const t = pathText(locale);
  return (
    <ul className="guide-cards">
      {chapters
        .filter((c) => c.id !== except)
        .map((c) => {
          const { title, art, seo } = t.chapters[c.id].guide;
          return (
            <li key={c.id}>
              <Link href={guideHref(locale, c)} prefetch={false}>
                <span className="guide-card-art" aria-hidden="true">
                  <GuideArt id={c.id} art={{ title: "", alt: "", labels: art.labels.slice(0, 3) }} />
                </span>
                <strong>{title}</strong>
                <span>{seo.description}</span>
              </Link>
            </li>
          );
        })}
    </ul>
  );
}
