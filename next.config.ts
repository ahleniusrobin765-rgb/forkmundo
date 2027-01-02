import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    // Only our own uploads, so nobody else can use the site to resize their photos.
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/**", supabaseUrl)]
      : [],
    // Every size of a photo downloads the original (about 500 kB) from Supabase once, and that traffic is limited.
    // So keep the sizes few. Do not drop 1600: it is the address in <img src>, which search engines have indexed.
    // A new photo always gets a new address, so cache for long.
    deviceSizes: [640, 828, 1200, 1600],
    imageSizes: [96, 352],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async headers() {
    // The lists of shops change only when scripts/stores/build.py has run.
    const stores = {
      source: "/stores/:path*",
      headers: [
        { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        { key: "X-Robots-Tag", value: "noindex" },
      ],
    };
    if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true") return [stores];
    return [stores, { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
