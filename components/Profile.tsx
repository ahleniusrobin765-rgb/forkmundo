import { notFound } from "next/navigation";
import { countries, placeOf } from "@/lib/countries";
import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import { businessDict } from "@/lib/i18n-business";
import type { Business } from "@/lib/business";
import { getCook, getRecipesByAuthor, summarize, type CookProfile } from "@/lib/recipes";
import { absolute, cardData, cookAlternates } from "@/lib/routes";
import { CookAvatar, CookBanner, CookLinks } from "./CookProfileBits";
import { ProfileActions } from "./FollowButton";
import { JsonLd } from "./JsonLd";
import { ProductShelf } from "./ProductShelf";
import { ProfileRecipes } from "./ProfileRecipes";
import { Shell } from "./Shell";
import "./profile.css";

/** "Business" and what kind, or the mark of the site's own editors. */
export function BusinessBadge({ locale, business }: { locale: Locale; business: Pick<Business, "kind"> }) {
  const t = businessDict(locale);
  return (
    <span className="cook-badge business">
      {t.badge} · {t.kinds[business.kind]}
    </span>
  );
}

/** A cook's page, or a business's when an editor has approved one for the account. */
export async function ProfilePage({ locale, username }: { locale: Locale; username: string }) {
  const cook = await getCook(username);
  if (!cook) notFound();
  const t = getDict(locale);
  const b = businessDict(locale);
  const { business } = cook;
  const recipes = await getRecipesByAuthor(cook.username, locale);
  const cards = recipes.map((r) => {
    const id = placeOf(r.locales.en?.cuisine ?? "").country;
    return { ...cardData(locale, summarize(r, locale)), country: countries.find((c) => c.id === id)?.name[locale] ?? null };
  });
  const nations = new Set(cards.map((c) => c.country).filter(Boolean)).size;
  // Not the same dishes as at the top of the list below, when there are others.
  const photos = recipes.flatMap((r) => r.image ?? []);
  const bannerPhotos = photos.length >= 12 ? photos.slice(8, 12) : photos.slice(-4);
  const facts: [number, string][] = [
    [recipes.length, b.profile.recipes(recipes.length)],
    [nations, b.profile.countries(nations)],
  ];

  return (
    <Shell locale={locale} alternates={cookAlternates(cook.username)} current="cooks">
      <JsonLd data={profileLd(cook, locale)} />
      <div className="wrap cook-profile">
        <CookBanner username={cook.username} src={cook.banner} photos={bannerPhotos} alt="" />
        <header className="pf-head">
          <CookAvatar name={cook.displayName} username={cook.username} src={cook.avatar} size={132} className="pf-avatar" />
          <div className="pf-text">
            <h1>{cook.displayName}</h1>
            <p className="cook-handle">
              @{cook.username}
              {business ? <BusinessBadge locale={locale} business={business} /> : null}
              {cook.role === "editor" ? <span className="cook-badge">{t.cooks.editor}</span> : null}
            </p>
          </div>
          <div className="pf-actions">
            {business ? (
              <a className="btn" href={business.url} target="_blank" rel="sponsored nofollow noopener noreferrer">
                {b.buttons[business.button]}
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
                </svg>
              </a>
            ) : null}
            <ProfileActions locale={locale} username={cook.username} name={cook.displayName} count={recipes.length} />
          </div>
          <div className="pf-body">
            <ul className="pf-facts">
              {facts
                .filter(([n]) => n > 0)
                .map(([n, label]) => (
                  <li key={label}>
                    <strong>{n}</strong> {label}
                  </li>
                ))}
              {business?.place ? <li>{business.place}</li> : null}
              {!business && cook.joined ? <li>{t.cooks.since(cook.joined.slice(0, 4))}</li> : null}
            </ul>
            {cook.bio ? <p className="cook-bio">{cook.bio}</p> : null}
            <CookLinks links={cook.links} />
          </div>
        </header>

        {business?.products.length ? (
          <section className="section pf-section">
            <div className="section-head">
              <h2>{b.productsOf(cook.displayName)}</h2>
            </div>
            <ProductShelf locale={locale} business={business} />
          </section>
        ) : null}

        {cards.length || !business ? (
          <section className="section pf-section">
            <div className="section-head">
              <h2>{t.cooks.recipesBy(cook.displayName)}</h2>
            </div>
            {cards.length ? <ProfileRecipes locale={locale} cards={cards} /> : <p className="empty">{t.cooks.noRecipes}</p>}
          </section>
        ) : null}
      </div>
    </Shell>
  );
}

function profileLd(cook: CookProfile, locale: Locale) {
  const url = absolute(`${sectionPath(locale, "cooks")}/${cook.username}`);
  const same = [...(cook.business ? [cook.business.url] : []), ...cook.links.map((l) => l.url)];
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    ...(cook.joined ? { dateCreated: cook.joined } : {}),
    mainEntity: {
      "@type": cook.business || cook.username === "forkmundo" ? "Organization" : "Person",
      name: cook.displayName,
      alternateName: cook.username,
      url,
      ...(cook.bio ? { description: cook.bio } : {}),
      ...(cook.avatar ? { image: cook.avatar } : {}),
      ...(same.length ? { sameAs: same } : {}),
    },
  };
}
