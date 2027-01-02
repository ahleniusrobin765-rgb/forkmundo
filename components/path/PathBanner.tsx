import Link from "next/link";
import { Pic } from "@/components/Pic";
import { sectionPath, type Locale } from "@/lib/i18n";
import { chapters, getPath, guideHref, pathText } from "@/lib/path";
import "./path.css";

/** The path on the home page, with three of its plates and links to the guides. */
export async function PathBanner({ locale }: { locale: Locale }) {
  const t = pathText(locale);
  const { chapters: shown } = await getPath(locale);
  if (!shown.length) return null;
  const plates = shown.flatMap((c) => c.dishes.filter((d) => d.exam && d.image));
  return (
    <div className="path-banner on-home">
      <div>
        <h2>{t.home.title}</h2>
        <p>{t.home.text}</p>
        <Link href={sectionPath(locale, "learn")} className="btn">
          {t.home.cta}
        </Link>
        <ul>
          {chapters.map((c) => (
            <li key={c.id}>
              <Link href={guideHref(locale, c)} prefetch={false}>
                {t.chapters[c.id].guide.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="path-banner-plates" aria-hidden="true">
        {plates.map((d) => (
          <span key={d.key} className="path-plate">
            <Pic src={d.image!} alt="" sizes="176px" />
          </span>
        ))}
      </div>
    </div>
  );
}
