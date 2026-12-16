import { ImageResponse } from "next/og";
import { LOGO_CREAM, LOGO_PATH, LOGO_RED, LOGO_VIEWBOX } from "@/components/Logo";
import { SITE_NAME, getDict, isLocale, locales } from "@/lib/i18n";

/** Branded 1200×630 share card per language, used as og:image where a page has no photo of its own. */
export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  const t = getDict(locale);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#fffdf8",
          borderBottom: "24px solid #b3241a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <svg width="96" height="96" viewBox={LOGO_VIEWBOX}>
            <rect x="60" y="60" width="1134" height="1134" rx="150" fill={LOGO_RED} />
            <path d={LOGO_PATH} fill={LOGO_CREAM} stroke={LOGO_CREAM} strokeWidth={14} strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 72, fontWeight: 700, color: "#b3241a" }}>{SITE_NAME}</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 60, fontWeight: 700, color: "#1d2a23", lineHeight: 1.15 }}>
          {t.tagline}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
