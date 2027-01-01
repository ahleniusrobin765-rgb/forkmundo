import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    // Only our own uploads, so nobody else can use the site to resize their photos.
    remotePatterns: supabaseUrl
      ? [{ protocol: "https", hostname: new URL(supabaseUrl).hostname, pathname: "/storage/v1/object/public/**" }]
      : [],
    // Every size of a photo downloads the original (about 500 kB) from Supabase once, and that traffic is limited.
    // So keep the sizes few. Do not drop 1600: it is the address in <img src>, which search engines have indexed.
    // A new photo always gets a new address, so cache for long.
    deviceSizes: [640, 828, 1200, 1600],
    imageSizes: [96, 352],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async headers() {
    if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
