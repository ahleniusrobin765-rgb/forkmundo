import Link from "next/link";
import marrakech from "@/assets/cities/marrakech.svg";
import fridge from "@/assets/tools/fridge.svg";
import match from "@/assets/tools/match.svg";
import week from "@/assets/tools/week.svg";
import type { Locale } from "@/lib/i18n";
import { toolLinks } from "@/lib/tools";
import "./cards.css";

const pictures = { fridge, week, match, evenings: marrakech };

/** The four tools as picture cards, each in the colours of its own page. */
export function ToolCards({ locale }: { locale: Locale }) {
  return (
    <ul className="tool-cards">
      {toolLinks(locale).map(({ key, href, name, text }) => (
        <li key={key}>
          <Link href={href} className={`tool-card ${key}`} prefetch={false}>
            <strong>{name}</strong>
            <span>{text}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pictures[key].src} width={pictures[key].width} height={pictures[key].height} alt="" decoding="async" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
