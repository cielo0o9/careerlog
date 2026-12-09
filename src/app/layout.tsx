import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { StoreProvider } from "@/lib/store";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://fitfolio.kr";
const TITLE = "핏폴리오 - 기록만 하세요, 포트폴리오는 핏폴리오가";
const DESC = "AI 질문에 답하면 경력이 정리되고, 공고 하나만 넣으면 맞춤 포트폴리오가 완성돼요.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  robots: process.env.NEXT_PUBLIC_LAUNCHED === "true" ? undefined : { index: false, follow: false },
  title: { default: TITLE, template: "%s | 핏폴리오" },
  description: DESC,
  applicationName: "핏폴리오",
  keywords: ["포트폴리오", "경력 기록", "이직", "AI 포트폴리오", "채용공고 맞춤", "커리어"],
  openGraph: { type: "website", locale: "ko_KR", siteName: "핏폴리오", title: TITLE, description: DESC, url: SITE, images: [{ url: "/og.png", width: 1200, height: 630, alt: "핏폴리오" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og.png"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4F46E5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
        {/* Vercel에 올리면 방문 통계가 자동으로 모여요 (Vercel > Analytics 에서 켜기) */}
        <Analytics />
      </body>
    </html>
  );
}
