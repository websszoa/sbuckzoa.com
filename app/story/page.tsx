import type { Metadata } from "next";

import { JsonLd } from "@/components/layout/json-ld";
import { PageStory } from "@/components/page/page-story";
import { APP_NAME, APP_SITE_URL } from "@/lib/constants";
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
  alternates: { canonical: "/story" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    title: TITLE,
    description: DESCRIPTION,
    url: "/story",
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
      ...(store.images[0] && { image: `${APP_SITE_URL}${store.images[0]}` }),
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
