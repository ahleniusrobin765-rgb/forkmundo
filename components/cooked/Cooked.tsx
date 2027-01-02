/**
 * "From real kitchens": how the recipe turned out for the people who cooked it, as a row of instant photos with
 * stars, the time it really took and a tip. Before anyone has sent one it is a single quiet line.
 */
import { Pic } from "@/components/Pic";
import { realMinutes, scoreOf, type CookedEntry, type Score } from "@/lib/cooked-entry";
import type { Locale } from "@/lib/i18n";
import { cookedDict } from "@/lib/i18n-cooked";
import { kitchenDict } from "@/lib/i18n-kitchen";
import { CookedButton } from "./CookedButton";
import { Stars } from "./Stars";
import "./cooked.css";

/** More than this is not swiped through by anyone. The score counts all of them. */
const SHOWN = 20;

const starText = (locale: Locale, n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n);

export function Cooked({
  locale,
  recipeId,
  title,
  minutes,
  entries,
}: {
  locale: Locale;
  recipeId: string;
  title: string;
  /** How long the recipe says it takes. */
  minutes: number;
  entries: CookedEntry[];
}) {
  const t = cookedDict(locale);
  const score = scoreOf(entries);
  // Tips in the visitor's own language first.
  const cards = entries
    .filter((e) => e.photo || e.comment)
    .sort((a, b) => Number(b.locale === locale) - Number(a.locale === locale))
    .slice(0, SHOWN);
  const button = <CookedButton recipeId={recipeId} locale={locale} title={title} label={t.button} change={t.change} />;

  if (!cards.length && !score) {
    return (
      <section id="cooked" className="cooked is-empty no-print" aria-labelledby="cooked-title">
        <TwoPhotos />
        <div>
          <h2 id="cooked-title">{t.empty.title}</h2>
          <p>{t.empty.text}</p>
        </div>
        {button}
      </section>
    );
  }

  const real = realMinutes(entries);
  const time = kitchenDict(locale).minutes;
  return (
    <section id="cooked" className="cooked no-print" aria-labelledby="cooked-title">
      <div className="cooked-head">
        <h2 id="cooked-title">{t.title}</h2>
        {score ? (
          <p className="cooked-score">
            <b aria-hidden="true">{starText(locale, score.average)}</b>
            <Stars value={score.average} label={t.outOf(starText(locale, score.average))} /> {t.from(score.votes)}
          </p>
        ) : null}
        {real ? (
          <p className="cooked-time">
            <Clock />
            {Math.abs(real - minutes) <= 5 ? t.timeSame(time(real)) : t.time(time(real), time(minutes))}
          </p>
        ) : null}
      </div>
      {button}
      {cards.length ? (
        <ul className="snaps" tabIndex={0} aria-labelledby="cooked-title">
          {cards.map((e) => (
            <li key={e.id} className={`snap${e.photo ? "" : " is-note"}`}>
              {e.photo ? <Pic src={e.photo} alt={`${title}, ${e.name}`} sizes="(max-width: 760px) 230px, 250px" width={1080} height={1080} /> : null}
              {e.comment ? (
                <p className="snap-tip" lang={e.locale === locale ? undefined : e.locale}>
                  {e.comment}
                </p>
              ) : null}
              <p className="snap-by">
                <span className="snap-name">{e.name}</span>
                <Stars value={e.stars} label={t.outOf(starText(locale, e.stars))} />
                {e.minutes ? <span className="snap-time">{time(e.minutes)}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/** The score under the title of the recipe, once there is one. */
export function CookedScore({ locale, score }: { locale: Locale; score: Score }) {
  const t = cookedDict(locale);
  const average = starText(locale, score.average);
  return (
    <a href="#cooked" className="hero-score">
      <Stars value={score.average} label={t.outOf(average)} />
      <b aria-hidden="true">{average}</b> {t.from(score.votes)}
    </a>
  );
}

function Clock() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7v5.2l3.2 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Two instant photos of dinner, one on top of the other. */
function TwoPhotos() {
  return (
    <svg className="cooked-art" width="124" height="102" viewBox="0 0 112 92" aria-hidden="true" focusable="false">
      <g transform="rotate(-9 34 46)">
        <rect x="8" y="12" width="52" height="62" rx="4" fill="#d9c8ab" opacity=".6" />
        <rect x="8" y="11" width="50" height="60" rx="3" fill="#fff" stroke="#eadfcb" />
        <rect x="12.5" y="15.5" width="41" height="41" rx="1.5" fill="#f3bf56" />
        <circle cx="33" cy="36" r="15.5" fill="#fffaf0" />
        <circle cx="33" cy="36" r="11.5" fill="#f1e4cd" />
        <path d="M25 35c0-5 4-8.5 8.5-8.5 5 0 7.5 3 8 7 .5 4.5-2 7-5 8.5-5 2.3-11.5-1-11.5-7Z" fill="#fff" />
        <circle cx="33.5" cy="34.5" r="4" fill="#ef9a1f" />
        <path d="M26 42c2 2.5 5 4 8 3.8" stroke="#5f8f4e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M21 64h17" stroke="#cbbda4" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g transform="rotate(8 76 48)">
        <rect x="48" y="16" width="55" height="64" rx="4" fill="#c9b591" opacity=".55" />
        <rect x="49" y="14" width="52" height="63" rx="3" fill="#fff" stroke="#eadfcb" />
        <rect x="53.5" y="18.5" width="43" height="43" rx="1.5" fill="#f6d9c6" />
        <path d="M68 33c-2.5-2.8 2.5-4.3 0-7.500M75 33c-2.5-2.8 2.5-4.3 0-7.500M82 33c-2.5-2.8 2.5-4.3 0-7.5" stroke="#fffaf0" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M58.5 41.500c3.5-5 8-4 10-2.5 2-3 7-3.5 9.5-.5 2.5-2.5 11-1.5 13.5 3Z" fill="#f0b13a" />
        <path d="M66 38.500c1-2.8 4-3.7 6-2.7-1 2.7-3.7 3.9-6 2.700Z" fill="#5f8f4e" />
        <path d="M56.5 41h37c0 9-6 15.5-13 15.500h-11c-7 0-13-6.5-13-15.500Z" fill="#d92414" />
        <path d="M56.5 41h37c0 1.3-.1 2.5-.4 3.700H56.900c-.3-1.2-.4-2.4-.4-3.700Z" fill="#b3241a" />
        <path d="M62 69.500h22" stroke="#cbbda4" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
