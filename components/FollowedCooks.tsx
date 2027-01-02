"use client";

import { useEffect, useState } from "react";
import { businessDict } from "@/lib/i18n-business";
import type { Locale } from "@/lib/i18n";
import { CookCard, type CookCardData } from "./CookCard";
import { readFollowed, type Followed } from "./FollowButton";

/** On the saved page: the cooks this visitor follows, and how many recipes they have added since the last look. */
export function FollowedCooks({ locale, cooks }: { locale: Locale; cooks: CookCardData[] }) {
  const [followed, setFollowed] = useState<Followed[]>([]);
  useEffect(() => setFollowed(readFollowed()), []);
  const t = businessDict(locale).followed;
  const list = followed.flatMap((f) => {
    const cook = cooks.find((c) => c.username === f.username);
    return cook ? [{ cook, news: cook.count - f.seen }] : [];
  });
  if (!list.length) return null;
  return (
    <section className="section">
      <div className="section-head">
        <h2>{t.title}</h2>
      </div>
      <p className="pf-note">{t.text}</p>
      <ul className="cook-cards">
        {list.map(({ cook, news }) => (
          <li key={cook.username}>
            <CookCard locale={locale} cook={cook} news={news} />
          </li>
        ))}
      </ul>
    </section>
  );
}
