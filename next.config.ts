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
    // Few sizes keep the number of paid resizes down. A new photo always gets a new address, so cache for long.
    deviceSizes: [640, 828, 1200, 1600],
    imageSizes: [96, 176, 352, 480],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async headers() {
    if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
