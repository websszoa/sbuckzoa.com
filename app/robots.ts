import type { MetadataRoute } from "next";

import { APP_SITE_URL } from "@/lib/constants";

// ==========================================================
// /robots.txt : 검색엔진이 둘러볼 곳 안내
// - /data/ 는 지도가 쓰는 JSON이라 검색 결과에 나오지 않게 빼요.
// ==========================================================

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/data/" },
    sitemap: `${APP_SITE_URL}/sitemap.xml`,
    host: APP_SITE_URL,
  };
}
