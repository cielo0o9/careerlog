import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://fitfolio.kr";

/** 검색엔진: 소개 페이지는 열고, 개인 화면은 막아요 */
export default function robots(): MetadataRoute.Robots {
  // 출시 전(NEXT_PUBLIC_LAUNCHED 가 "true" 가 아니면)에는 검색엔진에 전부 막아요
  if (process.env.NEXT_PUBLIC_LAUNCHED !== "true") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: ["/", "/welcome", "/terms"], disallow: ["/api/", "/home", "/record", "/records", "/match", "/jobs", "/portfolios", "/pay", "/share", "/profile", "/settings", "/reports", "/search", "/notifications", "/filter", "/onboarding", "/auth", "/p/"] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
