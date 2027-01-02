"use client";

/**
 * "Shops near you": the visitor shares their position or types a town, and sees each chain once, nearest first,
 * with the way there and a link to the chain's own offers. See lib/stores.ts for why the position stays on the device.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { storesDict, type StoresDict } from "@/lib/i18n-stores";
import { chainsNear, directionsHref, findPlaces, formatDistance, type ChainNearby, type Place, type Point } from "@/lib/stores";
import "./stores.css";

/** The town the visitor typed last. A shared position is never kept. */
const KEY = "fm:stores:place";
const MORE = 5;

type Filter = keyof StoresDict["filters"];
const FILTERS: Filter[] = ["all", "offers", "discount"];
const passes: Record<Filter, (c: ChainNearby) => boolean> = {
  all: () => true,
  offers: (c) => Boolean(c.offers),
  discount: (c) => Boolean(c.discount),
};

function readPlace(): Place | null {
  try {
    const p = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Place | null;
    return p && typeof p.lat === "number" && typeof p.lon === "number" && typeof p.label === "string" ? p : null;
  } catch {
    return null;
  }
}

function savePlace(p: Place | null) {
  try {
    if (p) window.localStorage.setItem(KEY, JSON.stringify(p));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
}

export function NearbyStores({ locale }: { locale: Locale }) {
  const t = storesDict(locale);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [choices, setChoices] = useState<Place[]>([]);
  const [found, setFound] = useState<{ place: string; chains: ChainNearby[] } | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  /** Only the latest search may show its answer. */
  const turn = useRef(0);

  const start = useCallback(() => {
    setBusy(true);
    setError("");
    setChoices([]);
    return ++turn.current;
  }, []);

  const show = useCallback(
    async (at: Point, place: string, mine: number) => {
      try {
        const chains = await chainsNear(at);
        if (mine !== turn.current) return;
        setFound({ place, chains });
        setFilter("all");
      } catch {
        if (mine === turn.current) setError(t.errors.network);
      }
      if (mine === turn.current) setBusy(false);
    },
    [t],
  );

  const locate = useCallback(() => {
    const mine = start();
    const fail = (text: string) => {
      if (mine !== turn.current) return;
      setError(text);
      setBusy(false);
    };
    if (!navigator.geolocation) return fail(t.errors.position);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (mine !== turn.current) return;
        savePlace(null);
        setQuery("");
        void show({ lat: coords.latitude, lon: coords.longitude }, t.here, mine);
      },
      (e) => fail(e.code === e.PERMISSION_DENIED ? t.errors.denied : t.errors.position),
      { timeout: 12_000, maximumAge: 300_000 },
    );
  }, [show, start, t]);

  const pick = useCallback(
    (p: Place) => {
      savePlace(p);
      setQuery(p.label);
      void show(p, p.label, start());
    },
    [show, start],
  );

  // Come back to the same town, or to the position if the browser already has the visitor's yes. Never ask unprompted.
  useEffect(() => {
    const saved = readPlace();
    if (saved) return pick(saved);
    const before = turn.current;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((p) => p.state === "granted" && turn.current === before && locate())
      .catch(() => {});
  }, [pick, locate]);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const mine = start();
    try {
      const places = await findPlaces(q, locale);
      if (mine !== turn.current) return;
      if (places.length === 1) return pick(places[0]);
      if (places.length) setChoices(places);
      else setError(t.errors.place(q));
    } catch {
      if (mine === turn.current) setError(t.errors.network);
    }
    if (mine === turn.current) setBusy(false);
  };

  const countryName = new Intl.DisplayNames([locale], { type: "region" });
  const shown = found?.chains.filter(passes[filter]) ?? [];

  return (
    <div className="stores">
      <div className="stores-find">
        <button type="button" className="btn" onClick={locate} disabled={busy}>
          <PinIcon /> {t.locate}
        </button>
        <span className="stores-or">{t.or}</span>
        <form onSubmit={search} role="search" aria-label={t.placeLabel}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placePlaceholder}
            aria-label={t.placeLabel}
            autoComplete="postal-code"
            enterKeyHint="search"
            maxLength={60}
          />
          <button type="submit" className="btn ghost" disabled={busy || !query.trim()}>
            {t.search}
          </button>
        </form>
      </div>
      <p className="stores-private">{t.private}</p>

      <div aria-live="polite">
        {busy ? <p className="stores-note">{t.locating}</p> : null}
        {error ? <p className="stores-note error">{error}</p> : null}
        {choices.length ? (
          <div className="stores-choices">
            <p>{t.choose}</p>
            <div className="chips">
              {choices.map((p) => (
                <button key={`${p.country}${p.region}${p.label}`} type="button" className="chip" onClick={() => pick(p)}>
                  {p.label}, {p.region ? `${p.region}, ` : ""}
                  {countryName.of(p.country)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {found && !choices.length ? (
        <section className={busy ? "stores-found busy" : "stores-found"} aria-labelledby="stores-title">
          <h2 id="stores-title">{t.near(found.place)}</h2>
          {found.chains.length ? (
            <>
              <div className="chips">
                {FILTERS.map((f) => (
                  <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                    {t.filters[f]}
                  </button>
                ))}
              </div>
              {shown.length ? (
                <ul className="stores-list">
                  {shown.map((c) => (
                    <ChainCard key={c.id} chain={c} t={t} locale={locale} />
                  ))}
                </ul>
              ) : (
                <p className="empty">{t.noneOfKind}</p>
              )}
            </>
          ) : (
            <p className="empty">{t.none}</p>
          )}
        </section>
      ) : null}

      <p className="stores-about">
        {t.about} {t.source}{" "}
        <a href="https://docs.overturemaps.org/attribution/" rel="nofollow noopener" target="_blank">
          © Overture Maps Foundation, Foursquare
        </a>
        .
      </p>
    </div>
  );
}

function ChainCard({ chain, t, locale }: { chain: ChainNearby; t: StoresDict; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [nearest, ...others] = chain.stores;
  const more = others.slice(0, MORE);
  const address = (s: typeof nearest) => [s.street, s.town].filter(Boolean).join(", ");
  return (
    <li className="store">
      <div className="store-head">
        <h3>{chain.name}</h3>
        <span className="store-distance">{formatDistance(nearest.metres, chain.country, locale)}</span>
      </div>
      {chain.discount ? <span className="store-tag">{t.discount}</span> : null}
      <p className="store-address">{address(nearest)}</p>
      <div className="store-actions">
        {chain.offers ? (
          <a className="btn small" href={chain.offers} target="_blank" rel="nofollow noopener" aria-label={`${t.offers}: ${chain.name}`}>
            {t.offers}
          </a>
        ) : null}
        <a className="btn ghost small" href={directionsHref(nearest)} target="_blank" rel="nofollow noopener noreferrer" aria-label={`${t.directions}: ${chain.name}`}>
          {t.directions}
        </a>
      </div>
      {more.length ? (
        <>
          {open ? (
            <ul className="store-more">
              {more.map((s) => (
                <li key={`${s.lat},${s.lon}`}>
                  <a href={directionsHref(s)} target="_blank" rel="nofollow noopener noreferrer">
                    {address(s) || t.directions}
                  </a>
                  <span>{formatDistance(s.metres, chain.country, locale)}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <button type="button" className="linklike" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? t.fewer : t.more(more.length)}
          </button>
        </>
      ) : null}
    </li>
  );
}

export function PinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21.5S5 15 5 9.6a7 7 0 0 1 14 0C19 15 12 21.5 12 21.5Z" />
      <circle cx="12" cy="9.6" r="2.4" />
    </svg>
  );
}
