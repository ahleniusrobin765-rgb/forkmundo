import { discountOf, formatPrice, type Business, type Product } from "@/lib/business";
import { businessDict } from "@/lib/i18n-business";
import type { Locale } from "@/lib/i18n";
import { Pic } from "./Pic";
import { FoodPic } from "./tools/FoodPic";
import "./profile.css";

/** `drawing` is one of the site's own food drawings, used in the made-up example. */
type Shown = Product & { drawing?: string };

/** What a business sells, as a row to swipe on phones. Links are marked as sponsored. */
export function ProductShelf({
  locale,
  business,
  products = business.products ?? [],
  linked = true,
}: {
  locale: Locale;
  business: Pick<Business, "url" | "currency"> & { products?: Product[] };
  products?: Shown[];
  /** False in examples and previews, where nothing should open. */
  linked?: boolean;
}) {
  return (
    <ul className="shelf">
      {products.map((p, i) => (
        <li key={`${i} ${p.name}`}>
          {linked ? (
            <a href={p.url || business.url} target="_blank" rel="sponsored nofollow noopener noreferrer" className="product">
              <ProductBody locale={locale} business={business} p={p} />
            </a>
          ) : (
            <div className="product">
              <ProductBody locale={locale} business={business} p={p} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function ProductBody({ locale, business, p }: { locale: Locale; business: Pick<Business, "currency">; p: Shown }) {
  const t = businessDict(locale);
  const off = discountOf(p);
  return (
    <>
      <span className="product-pic">
        {p.image ? (
          <Pic src={p.image} alt="" sizes="220px" width={800} height={800} />
        ) : p.drawing ? (
          <FoodPic id={p.drawing} />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M5 8.5h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3ZM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" />
          </svg>
        )}
        {off ? <span className="product-tag">{t.off(off)}</span> : null}
      </span>
      <strong className="product-name">{p.name}</strong>
      {p.detail ? <span className="product-detail">{p.detail}</span> : null}
      {p.price ? (
        <span className="product-price">
          {formatPrice(p.price, business.currency, locale)}
          {p.oldPrice ? (
            <s>
              <span className="visually-hidden">{t.was} </span>
              {formatPrice(p.oldPrice, business.currency, locale)}
            </s>
          ) : null}
        </span>
      ) : null}
      {p.code ? <span className="product-code">{t.code(p.code)}</span> : null}
    </>
  );
}
