import type { Metadata } from "next";
import { NotFoundText, type NotFoundTexts } from "@/components/NotFoundText";
import { SITE_NAME, getDict, locales, sectionPath } from "@/lib/i18n";
import { exploreDict } from "@/lib/i18n-explore";

export const metadata: Metadata = { title: { absolute: `404 | ${SITE_NAME}` } };

export default function NotFound() {
  const texts = Object.fromEntries(
    locales.map((l) => {
      const t = getDict(l);
      return [
        l,
        {
          title: t.notFound.title,
          text: t.notFound.text,
          links: [
            { href: sectionPath(l, "recipes"), label: t.notFound.cta },
            { href: sectionPath(l, "explore"), label: exploreDict(l).homeLink },
          ],
        },
      ];
    }),
  ) as NotFoundTexts;
  return <NotFoundText texts={texts} />;
}
