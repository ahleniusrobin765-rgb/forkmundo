import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/Shell";
import { eveningHref, getEvenings, posterOf } from "@/lib/evening-pages";
import { SITE_NAME, getDict, sectionPath, type Locale } from "@/lib/i18n";
import { eveningsDict } from "@/lib/i18n-evenings";
import { absolute, sectionAlternates } from "@/lib/routes";
import { Posters } from "./lazy";

/** All the dinner party menus, as a wall of travel posters. */
export async function EveningsPage({ locale }: { locale: Locale }) {
  const t = eveningsDict(locale);
  const served = (await getEvenings(locale)).map((e) => e.evening);
  return (
    <Shell locale={locale} alternates={sectionAlternates("evenings")} current="evenings">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${t.name}: ${t.title} | ${SITE_NAME}`,
          description: t.seo.description,
          inLanguage: locale,
          url: absolute(sectionPath(locale, "evenings")),
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: getDict(locale).recipe.breadcrumbHome, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.name },
            ],
          },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: served.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(eveningHref(locale, e)), name: t.kind(t.evenings[e.id].from) })),
          },
        }}
      />
      <div className="wrap">
        <header className="page-head tool-head">
          <h1>
            <small>{t.name}</small> {t.title}
          </h1>
          <p>{t.intro}</p>
        </header>
        {served.length ? <Posters posters={served.map((e) => posterOf(locale, e))} /> : <p className="empty">{t.none}</p>}
      </div>
      <section className="wrap tool-how">
        <h2>{t.how.title}</h2>
        {t.how.text.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
    </Shell>
  );
}
