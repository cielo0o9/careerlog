import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://fitfolio.kr";

/** 검색엔진: 소개 페이지는 열고, 개인 화면은 막아요 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/welcome", "/terms"], disallow: ["/api/", "/home", "/record", "/records", "/match", "/jobs", "/portfolios", "/pay", "/share", "/profile", "/settings", "/reports", "/search", "/notifications", "/filter", "/onboarding", "/auth", "/p/"] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
