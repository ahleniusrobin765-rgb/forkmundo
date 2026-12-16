import { ImageResponse } from "next/og";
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
          borderBottom: "24px solid #22553c",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <svg width="96" height="96" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="15" fill="#22553c" />
            <path
              d="M2.5 16h27M16 1.5c-4.2 4-6.3 8.8-6.3 14.5S11.8 26.5 16 30.5M16 1.5c4.2 4 6.3 8.8 6.3 14.5S20.2 26.5 16 30.5"
              stroke="#3f7d5c"
              strokeWidth="1.3"
              fill="none"
            />
            <path
              d="M12.4 6.5v5.2a3.6 3.6 0 0 0 7.2 0V6.5M16 6.5v6.2M16 15.3v10.2"
              stroke="#f0b13a"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <div style={{ fontSize: 72, fontWeight: 700, color: "#22553c" }}>{SITE_NAME}</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 60, fontWeight: 700, color: "#1d2a23", lineHeight: 1.15 }}>
          {t.tagline}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
