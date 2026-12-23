import type { Metadata } from "next";

import { JsonLd } from "@/components/layout/json-ld";
import { PageStory } from "@/components/page/page-story";
import { absoluteUrl, APP_NAME, APP_OG_IMAGE, APP_SITE_URL } from "@/lib/constants";
import { storyPath, storyTitle } from "@/lib/stories";
import { getStories } from "@/lib/stores";

// ==========================================================
// /story : 스벅 이야기 목록 (빌드할 때 정적 HTML로 만들어요)
// ==========================================================

const TITLE = "스벅 이야기";
const DESCRIPTION =
  "직접 다녀온 스타벅스 매장 이야기. 공간과 좌석, 주차와 공부 환경, 화장실까지 사진과 글로 자세히 소개해요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/story",
    // RSS 주소 알려주기 (네이버 서치어드바이저 · RSS 리더가 찾아가요)
    types: { "application/rss+xml": [{ url: "/story/rss.xml", title: `${TITLE} | ${APP_NAME}` }] },
  },
  // openGraph는 루트 설정과 합쳐지지 않아서 사진 · 사이트 이름까지 다시 적어요.
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    title: `${TITLE} | ${APP_NAME}`,
    description: DESCRIPTION,
    url: "/story",
    images: [{ url: APP_OG_IMAGE, width: 1200, height: 630 }],
  },
};

export default function StoryListPage() {
  const stories = getStories();

  // 구조화 데이터: 블로그 + 글 목록
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${APP_SITE_URL}/story#blog`,
    name: `${TITLE} | ${APP_NAME}`,
    description: DESCRIPTION,
    url: `${APP_SITE_URL}/story`,
    inLanguage: "ko-KR",
    isPartOf: { "@id": `${APP_SITE_URL}/#website` },
    blogPost: stories.map((store) => ({
      "@type": "BlogPosting",
      headline: storyTitle(store),
      url: `${APP_SITE_URL}${storyPath(store.id)}`,
      ...(store.images[0] && { image: absoluteUrl(store.images[0]) }),
    })),
  };

  return (
    <main className="flex-1">
      <JsonLd data={jsonLd} />
      {/* 화면: components/page/page-story.tsx */}
      <PageStory stories={stories} />
    </main>
  );
}
