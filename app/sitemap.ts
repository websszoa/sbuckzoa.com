import type { MetadataRoute } from "next";

import { absoluteUrl, APP_SITE_URL } from "@/lib/constants";
import { storyPath } from "@/lib/stories";
import { getStories } from "@/lib/stores";

// ==========================================================
// /sitemap.xml : 검색엔진에 알려줄 페이지 목록
// - 스벅 이야기 글은 사진 주소도 함께 넣어요. (이미지 검색)
// - 나중에 매장 페이지를 만들면 여기에 추가하세요.
// - 구글 서치 콘솔 · 네이버 서치어드바이저에 https://sbuckzoa.com/sitemap.xml 을 등록하세요.
// ==========================================================

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${APP_SITE_URL}${path}`;

  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/map"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/list"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/story"), changeFrequency: "weekly", priority: 0.8 },
    ...getStories().map((store) => ({
      url: url(storyPath(store.id)),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: store.images.map(absoluteUrl),
    })),
  ];
}
