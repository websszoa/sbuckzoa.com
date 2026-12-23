import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { preload } from "react-dom";

import "./globals.css";
import { PRELOAD_FONT } from "@/lib/font-files";
import {
  APP_DESCRIPTION,
  APP_ENG_NAME,
  APP_KEYWORDS,
  APP_NAME,
  APP_OG_IMAGE,
  APP_SITE_URL,
  APP_TITLE,
  GTM_ID,
} from "@/lib/constants";

// ==========================================================
// 검색엔진 · 공유 카드 기본 설정 (모든 페이지에 적용)
// - 각 페이지는 title · description · canonical만 따로 지정하면 돼요.
// ==========================================================
export const metadata: Metadata = {
  metadataBase: new URL(APP_SITE_URL),
  title: {
    default: APP_TITLE,
    template: `%s | ${APP_NAME}`, // 매장 페이지: "스타벅스 ○○점 | 스벅조아"
  },
  description: APP_DESCRIPTION,
  keywords: APP_KEYWORDS,
  applicationName: APP_NAME,

  // canonical은 여기에 두지 않아요.
  // 루트에 두면 모든 매장 페이지가 홈을 canonical로 물려받아 색인에서 빠질 수 있어요.
  // → 각 page.tsx에서 alternates.canonical을 지정하세요.

  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    // title · description · url은 비워 둬요. (각 페이지 값이 자동으로 들어가요)
    images: [{ url: APP_OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    images: [APP_OG_IMAGE],
  },
  // 아이콘 파일은 public/icons에 있어요. (favicon.ico만 브라우저가 /favicon.ico로 직접 찾아서 public 바로 아래에 둬요)
  // 아이콘 원본
  // - 파비콘(favicon.ico · favicon-32.png): public/icons/kong.png (커피콩)
  // - 홈 화면 아이콘(apple-touch-icon · icon-192 · icon-512): public/icons/sbuckzoa.png (512px는 app/manifest.ts에서 써요)
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // 검색엔진 사이트 소유 확인
  // - 네이버 서치어드바이저: naver-site-verification
  // - 구글 서치 콘솔 코드를 받으면 google: "코드" 를 추가하세요.
  verification: {
    other: { "naver-site-verification": "7311105f0dd65473e647535831dcfadd82a630cf" },
  },
  // 주소·전화번호가 자동 링크로 바뀌지 않게 (매장 정보는 직접 링크로 만들어요)
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// ==========================================================
// 구조화 데이터: "이 사이트의 이름은 스벅조아"라고 검색엔진에 알려줘요.
// ==========================================================
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${APP_SITE_URL}/#website`,
  url: APP_SITE_URL,
  name: APP_NAME,
  alternateName: APP_ENG_NAME,
  description: APP_DESCRIPTION,
  inLanguage: "ko-KR",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // 첫 화면 본문 글꼴(나눔바른펜 Regular core)만 미리 받아요.
  // → 글꼴 깜빡임(FOUT)과 레이아웃 흔들림(CLS)이 줄어요.
  preload(PRELOAD_FONT, {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html lang="ko" className="h-full">
      <body className="flex min-h-full flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}

        {/* ===== 구글 태그 매니저 =====
            - 배포된 사이트에서만 켜요. (개발 중 방문이 통계에 섞이지 않게)
            - afterInteractive: 화면이 뜬 뒤에 받아서 첫 화면 속도에 영향이 적어요. */}
        {process.env.NODE_ENV === "production" && (
          <>
            <Script id="gtm-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
            </Script>
            <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
          </>
        )}
      </body>
    </html>
  );
}
