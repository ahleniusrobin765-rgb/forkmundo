import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { RecipeCard } from "@/components/RecipeCard";
import { Shell } from "@/components/Shell";
import { getDict, sectionPath, type Locale } from "@/lib/i18n";
import { GUIDES_UPDATED, chapterRecipes, guideAlternates, guideFor, guideHref, pathText } from "@/lib/path";
import { absolute, authorLd, cardData, organizationLd } from "@/lib/routes";
import { GuideArt } from "./GuideArt";
import { GuideCards } from "./GuideCards";
import "./path.css";

/** One technique: the answer first, then the steps, the drawing, what goes wrong and dishes to practise on. */
export async function GuidePage({ locale, chapter }: { locale: Locale; chapter: NonNullable<ReturnType<typeof guideFor>> }) {
  const t = pathText(locale);
  const { guide } = t.chapters[chapter.id];
  const recipes = await chapterRecipes(chapter, locale);
  const url = absolute(guideHref(locale, chapter));
  const path = sectionPath(locale, "learn");
  const home = getDict(locale).recipe.breadcrumbHome;
  const image = recipes.at(-1)?.image;
  return (
    <Shell locale={locale} alternates={guideAlternates(chapter)} current="learn">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: guide.title,
            description: guide.seo.description,
            url,
            mainEntityOfPage: url,
            inLanguage: locale,
            datePublished: "2027-01-02",
            dateModified: GUIDES_UPDATED,
            ...(image ? { image: [absolute(image)] } : {}),
            author: authorLd(undefined, locale),
            publisher: organizationLd,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: home, item: absolute(`/${locale}`) },
              { "@type": "ListItem", position: 2, name: t.name, item: absolute(path) },
              { "@type": "ListItem", position: 3, name: guide.title, item: url },
            ],
          },
        ]}
      />
      <article className="wrap guide">
        <header>
          <ol className="crumbs">
            <li>
              <Link href={`/${locale}`}>{home}</Link>
            </li>
            <li>
              <Link href={path}>{t.name}</Link>
            </li>
          </ol>
          <h1>{guide.title}</h1>
          <p className="guide-answer">{guide.answer}</p>
        </header>
        <GuideArt id={chapter.id} art={guide.art} />
        <div className="guide-text">
          <h2>{guide.stepsTitle}</h2>
          <ol className="guide-steps">
            {guide.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {guide.sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.text.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}
        </div>
        <aside>
          <h2>{t.guide.wrong}</h2>
          <dl className="guide-wrong">
            {guide.wrong.map(([what, fix]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{fix}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </article>
      {recipes.length ? (
        <section className="section wrap">
          <div className="section-head">
            <h2>{t.guide.practise}</h2>
          </div>
          <p className="guide-practise">{t.guide.practiseText}</p>
          <div className="grid rail">
            {recipes.map((s) => (
              <RecipeCard key={s.id} {...cardData(locale, s)} sizes="(max-width: 760px) 240px, 350px" />
            ))}
          </div>
        </section>
      ) : null}
      <section className="wrap">
        <div className="path-banner">
          <h2>{t.guide.path}</h2>
          <p>{t.guide.pathText}</p>
          <Link href={path} className="btn">
            {t.guide.pathCta}
          </Link>
        </div>
      </section>
      <section className="section wrap">
        <div className="section-head">
          <h2>{t.guide.others}</h2>
        </div>
        <GuideCards locale={locale} except={chapter.id} />
      </section>
    </Shell>
  );
}
