import Link from "next/link";
import { businessDict } from "@/lib/i18n-business";
import { sectionPath, type Locale } from "@/lib/i18n";
import type { BusinessKind } from "@/lib/business";
import { CookAvatar } from "./CookProfileBits";
import { Pic } from "./Pic";
import "./profile.css";

export type CookCardData = {
  username: string;
  name: string;
  avatar?: string | null;
  count: number;
  /** Set for businesses. */
  kind?: BusinessKind;
  place?: string;
  /** Up to three photos: the cook's latest dishes, or a business's products. */
  photos: string[];
};

export function CookCard({ locale, cook, news = 0 }: { locale: Locale; cook: CookCardData; news?: number }) {
  const t = businessDict(locale);
  const facts = [cook.kind && t.kinds[cook.kind], cook.place, cook.count ? `${cook.count} ${t.profile.recipes(cook.count)}` : null].filter(Boolean);
  return (
    <Link href={`${sectionPath(locale, "cooks")}/${cook.username}`} className="cook-card">
      {cook.photos.length ? (
        <span className="cook-card-photos" data-count={cook.photos.length}>
          {cook.photos.map((src) => (
            <Pic key={src} src={src} alt="" sizes="350px" />
          ))}
        </span>
      ) : null}
      <span className="cook-card-row">
        <CookAvatar name={cook.name} username={cook.username} src={cook.avatar} size={56} />
        <span className="cook-card-text">
          <strong>{cook.name}</strong>
          <span>{facts.join(" · ")}</span>
        </span>
        {news > 0 ? <span className="cook-badge">{t.followed.news(news)}</span> : null}
      </span>
    </Link>
  );
}
