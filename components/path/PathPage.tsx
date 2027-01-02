import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/Shell";
import { SITE_NAME, getDict, sectionPath, type Locale } from "@/lib/i18n";
import { getPath, pathText } from "@/lib/path";
import { absolute, sectionAlternates } from "@/lib/routes";
import { GuideCards } from "./GuideCards";
import { Road } from "./lazy";
import "./path.css";

/** "Learn to cook": the path, how it works and the guides. */
export async function PathPage({ locale }: { locale: Locale }) {
  const t = pathText(locale);
  const data = await getPath(locale);
  const { minutes, breadcrumbHome } = getDict(locale).recipe;
  const dishes = data.chapters.flatMap((c) => c.dishes);
  return (
    <Shell locale={locale} alternates={sectionAlternates("learn")} current="learn">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${t.title} | ${SITE_NAME}`,
          description: t.seo.description,
          inLanguage: locale,
          url: absolute(sectionPath(locale, "learn")),
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: breadcrumbHome, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.name },
            ],
          },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: dishes.map((d, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(d.href), name: d.name })),
          },
        }}
      />
      <div className="wrap">
        <header className="page-head">
          <ol className="crumbs">
            <li>
              <Link href={`/${locale}`}>{breadcrumbHome}</Link>
            </li>
          </ol>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </header>
        {dishes.length ? <Road data={data} minutes={Object.fromEntries(dishes.map((d) => [d.time, minutes(d.time)]))} /> : null}
      </div>
      <section className="section wrap">
        <div className="section-head">
          <h2>{t.guides}</h2>
        </div>
        <GuideCards locale={locale} />
      </section>
      <section className="section wrap path-how">
        <h2>{t.how.title}</h2>
        {t.how.text.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
    </Shell>
  );
}
