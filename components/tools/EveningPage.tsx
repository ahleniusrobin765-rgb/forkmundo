import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/Shell";
import { art } from "@/lib/evening-art";
import { dishNames, eveningAlternates, eveningData, eveningHref, getEvenings, posterOf, type ServedEvening } from "@/lib/evening-pages";
import { workOf } from "@/lib/evenings";
import { SITE_NAME, getDict, sectionPath, type Locale } from "@/lib/i18n";
import { eveningsDict } from "@/lib/i18n-evenings";
import { shopDict } from "@/lib/i18n-shop";
import { weekDict } from "@/lib/i18n-week";
import { absolute, cardHref } from "@/lib/routes";
import { Evening, Posters } from "./lazy";

/** One dinner party menu: three courses, one timeline and one shopping list. */
export async function EveningPage({ locale, served }: { locale: Locale; served: ServedEvening }) {
  const { evening } = served;
  const t = eveningsDict(locale);
  const own = t.evenings[evening.id];
  const data = eveningData(served, locale);
  const others = (await getEvenings(locale)).map((e) => e.evening).filter((e) => e.id !== evening.id);
  const url = absolute(eveningHref(locale, evening));
  const index = sectionPath(locale, "evenings");
  const home = getDict(locale).recipe.breadcrumbHome;
  const work = workOf(evening);
  const { city, pattern } = art[evening.city];
  const shop = shopDict(locale);

  return (
    <Shell locale={locale} alternates={await eveningAlternates(evening)} current="evenings">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${t.kind(own.from)}: ${own.title} | ${SITE_NAME}`,
          description: t.seoText(own.from, dishNames(evening, locale).join(", ")),
          inLanguage: locale,
          url,
          image: absolute(cardHref(locale, evening.id)),
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: home, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.name, item: absolute(index) },
              { "@type": "ListItem", position: 3, name: own.title, item: url },
            ],
          },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: data.courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(c.href), name: c.title })),
          },
        }}
      />
      <Evening
        locale={locale}
        data={data}
        ui={t.ui}
        shop={{ openList: shop.openList, undo: shop.undo, groups: weekDict(locale).groups, href: sectionPath(locale, "shopping") }}
        look={{ sky: evening.look.sky, window: evening.look.window, city: city.src, pattern: pattern.src }}
        head={
          <div key="head" className="evening-head">
            <ol className="crumbs">
              <li>
                <Link href={`/${locale}`}>{home}</Link>
              </li>
              <li>
                <Link href={index}>{t.name}</Link>
              </li>
            </ol>
            <h1>
              <small>{t.kind(own.from)}</small> {own.title}
            </h1>
            <p>{own.intro}</p>
            <ul className="evening-facts">
              <li>{t.work(work.day)}</li>
              <li>{work.before ? t.before(work.before) : t.nothingBefore}</li>
            </ul>
          </div>
        }
        mood={
          <section key="mood" className="wrap evening-mood">
            <h2>{t.mood.title}</h2>
            <dl>
              {([["table", CandleIcon], ["glass", GlassIcon], ["music", RecordIcon]] as const).map(([key, Icon]) => (
                <div key={key}>
                  <Icon />
                  <dt>{t.mood[key]}</dt>
                  <dd>{own[key]}</dd>
                </div>
              ))}
            </dl>
          </section>
        }
      />
      {others.length ? (
        <section className="wrap evening-others no-print">
          <div className="section-head">
            <h2>{t.others}</h2>
            <Link href={index}>{t.all} →</Link>
          </div>
          <Posters posters={others.map((e) => posterOf(locale, e))} row />
        </section>
      ) : null}
    </Shell>
  );
}

const icon = { width: 56, height: 56, viewBox: "0 0 56 56", "aria-hidden": true, focusable: false } as const;

function CandleIcon() {
  return (
    <svg {...icon}>
      <path d="M28 5c5 6 7.4 9.4 7.4 13A7.4 7.4 0 0 1 28 25.4a7.4 7.4 0 0 1-7.4-7.4C20.6 14.4 23 11 28 5Z" fill="#f0b13a" />
      <path d="M28 13c2.4 3 3.5 4.6 3.5 6.3a3.5 3.5 0 0 1-7 0c0-1.7 1.1-3.3 3.5-6.3Z" fill="#fff3cf" />
      <path d="M22 28h12v17H22Z" fill="#fffaf0" stroke="#1b2620" strokeWidth="2" />
      <path d="M28 24v5" stroke="#1b2620" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 45h30c0 4-4 6.5-9 6.5H22c-5 0-9-2.5-9-6.5Z" fill="#b3241a" />
    </svg>
  );
}

function GlassIcon() {
  return (
    <svg {...icon}>
      <path d="M17 6h22l-1.5 15.5C36.8 27.6 33 31 28 31s-8.8-3.4-9.5-9.5L17 6Z" fill="#fffaf0" stroke="#1b2620" strokeWidth="2" strokeLinejoin="round" />
      <path d="M18.6 15h18.8l-.7 6.3C36.1 26.3 32.7 29 28 29s-8.1-2.7-8.7-7.7L18.6 15Z" fill="#b3241a" />
      <path d="M28 31v17M18.5 50h19" stroke="#1b2620" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23 19.5c.3 3 1.4 4.7 3 5.5" stroke="#f3a79c" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function RecordIcon() {
  return (
    <svg {...icon}>
      <circle cx="28" cy="28" r="22" fill="#1b2620" />
      <circle cx="28" cy="28" r="17" fill="none" stroke="#5b6a61" strokeWidth="1.2" />
      <circle cx="28" cy="28" r="12.8" fill="none" stroke="#5b6a61" strokeWidth="1.2" />
      <circle cx="28" cy="28" r="8" fill="#f0b13a" />
      <circle cx="28" cy="28" r="2" fill="#fffaf0" />
      <path d="M49 6v22l-7 7" stroke="#b3241a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
