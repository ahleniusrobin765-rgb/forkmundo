import Link from "next/link";
import { emptyProduct } from "@/lib/business";
import { sectionPath, type Locale } from "@/lib/i18n";
import { businessDict } from "@/lib/i18n-business";
import { sectionAlternates } from "@/lib/routes";
import { CookAvatar } from "./CookProfileBits";
import { BusinessBadge } from "./Profile";
import { ProductShelf } from "./ProductShelf";
import { Shell } from "./Shell";
import "./profile.css";

const DRAWINGS = ["bottle", "olives", "lemon"];

/** What a food business gets on Forkmundo, with an example of a page, and the way to the studio. */
export function BusinessPage({ locale }: { locale: Locale }) {
  const b = businessDict(locale);
  const t = b.landing;
  const studio = `/${locale}/studio?for=business`;
  const products = t.example.products.map((p, i) => ({ ...emptyProduct(), ...p, drawing: DRAWINGS[i] }));
  return (
    <Shell locale={locale} alternates={sectionAlternates("business")} current="business">
      <div className="wrap biz">
        <header className="page-head biz-head">
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
          <Link href={studio} rel="nofollow" className="btn">
            {t.start}
          </Link>
        </header>

        <section aria-label={t.exampleTitle} className="biz-example">
          <div className="biz-example-head">
            <strong>{t.exampleTitle}</strong>
            <span>{t.exampleNote}</span>
          </div>
          <div className="biz-window">
            <div className="biz-window-top">
              <CookAvatar name="Casa Olivar" username="casa-olivar" size={72} />
              <div>
                <strong className="biz-name">Casa Olivar</strong>
                <p className="cook-handle">
                  <BusinessBadge locale={locale} business={{ kind: "producer" }} />
                  {t.example.place}
                </p>
              </div>
              <span className="btn small" aria-hidden="true">
                {b.buttons.shop}
              </span>
            </div>
            <p>{t.example.about}</p>
            <ProductShelf locale={locale} business={{ url: "", currency: "EUR" }} products={products} linked={false} />
          </div>
        </section>

        <section className="section">
          <h2>{t.getTitle}</h2>
          <dl className="biz-get">
            {t.get.map((g) => (
              <div key={g.title}>
                <dt>{g.title}</dt>
                <dd>{g.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="section">
          <h2>{t.howTitle}</h2>
          <ol className="biz-how">
            {t.how.map((h) => (
              <li key={h.title}>
                <h3>{h.title}</h3>
                <p>{h.text}</p>
              </li>
            ))}
          </ol>
          <Link href={studio} rel="nofollow" className="btn">
            {t.start}
          </Link>
        </section>

        <section className="section biz-faq">
          <h2>{t.faqTitle}</h2>
          {t.faq.map((f) => (
            <details key={f.title}>
              <summary>{f.title}</summary>
              <p>{f.text}</p>
            </details>
          ))}
          <p>
            <Link href={sectionPath(locale, "cooks")}>{b.cooks.businesses} →</Link>
          </p>
        </section>
      </div>
    </Shell>
  );
}
