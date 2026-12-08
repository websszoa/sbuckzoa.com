import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/layout/json-ld";
import { PageStoryPost } from "@/components/page/page-story-post";
import { APP_NAME, APP_SITE_URL } from "@/lib/constants";
import { distanceKm } from "@/lib/location";
import { getRegion, storyPath, storyTitle } from "@/lib/stories";
import { getStories, getStory, type Store } from "@/lib/stores";

// ==========================================================
// /story/{매장 id} : 스벅 이야기 글 (stores-2027.json의 매장마다 한 페이지)
// - 빌드할 때 모든 글을 정적 HTML로 만들어요. 없는 id는 404
// ==========================================================

export const dynamicParams = false;

/** "근처 이야기"에 보여줄 글 개수 */
const NEARBY_COUNT = 3;

export function generateStaticParams() {
  return getStories().map((store) => ({ id: store.id }));
}

/** 요일 → schema.org 요일 이름 */
const DAYS: Record<string, string> = {
  월: "Monday",
  화: "Tuesday",
  수: "Wednesday",
  목: "Thursday",
  금: "Friday",
  토: "Saturday",
  일: "Sunday",
};

/**
 * 영업시간 → 구조화 데이터 ("월요일 07:00-21:00" 같은 줄만 바꿔요)
 * - 구글 검색 결과에 영업시간이 나오는 데 도움이 돼요.
 * - 형식이 다른 줄은 건너뛰어요.
 */
function openingHours(hours: string[]) {
  return hours.flatMap((line) => {
    const match = line.match(/^(\S)요일\s*(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})$/);
    if (!match || !DAYS[match[1]]) return [];
    const [, day, opens, closes] = match;
    return [{ "@type": "OpeningHoursSpecification", dayOfWeek: DAYS[day], opens, closes }];
  });
}

/** 검색 결과 · 공유 카드에 보이는 설명 (너무 길면 잘라요) */
function describe(store: Store) {
  const text =
    store.description ?? `${getRegion(store)}에 있는 스타벅스 ${store.name}점의 공간, 주차, 공부 환경 이야기`;
  return text.length > 150 ? `${text.slice(0, 149)}…` : text;
}

export async function generateMetadata({ params }: PageProps<"/story/[id]">): Promise<Metadata> {
  const { id } = await params;
  const store = getStory(id);
  if (!store) return {};

  const title = storyTitle(store);
  const description = describe(store);
  const path = storyPath(store.id);

  return {
    title,
    description,
    keywords: [
      `스타벅스 ${store.name}점`,
      `${store.name} 스타벅스`,
      getRegion(store),
      "스타벅스 주차",
      "스타벅스 공부",
    ],
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      siteName: APP_NAME,
      title,
      description,
      url: path,
      // 대표 사진이 있으면 공유 카드에 사진 (없으면 기본 이미지)
      ...(store.images[0] && { images: [{ url: store.images[0], alt: `스타벅스 ${store.name}점` }] }),
    },
    ...(store.images[0] && { twitter: { card: "summary_large_image", images: [store.images[0]] } }),
  };
}

export default async function StoryPostPage({ params }: PageProps<"/story/[id]">) {
  const { id } = await params;
  const stories = getStories();
  const index = stories.findIndex((store) => store.id === id);
  if (index < 0) notFound();

  const store = stories[index];
  const next = stories.length > 1 ? stories[(index + 1) % stories.length] : null;

  // 근처 이야기: 지금 매장에서 가까운 순서로 몇 개 (직선거리)
  const nearby = stories
    .filter((other) => other.id !== store.id)
    .map((other) => ({ store: other, km: distanceKm(store, other) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, NEARBY_COUNT);
  const url = `${APP_SITE_URL}${storyPath(store.id)}`;

  // 구조화 데이터: 블로그 글 + 글이 다루는 매장(카페) + 이동 경로
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#post`,
      headline: storyTitle(store),
      description: describe(store),
      url,
      mainEntityOfPage: url,
      inLanguage: "ko-KR",
      image: store.images.slice(0, 5).map((src) => `${APP_SITE_URL}${src}`),
      author: { "@type": "Organization", name: APP_NAME, url: APP_SITE_URL },
      publisher: { "@type": "Organization", name: APP_NAME, url: APP_SITE_URL },
      isPartOf: { "@id": `${APP_SITE_URL}/story#blog` },
      about: {
        "@type": "CafeOrCoffeeShop",
        name: `스타벅스 ${store.name}점`,
        address: { "@type": "PostalAddress", streetAddress: store.address, addressCountry: "KR" },
        geo: { "@type": "GeoCoordinates", latitude: store.lat, longitude: store.lng },
        ...(store.phone && { telephone: store.phone }),
        ...(openingHours(store.hours).length > 0 && { openingHoursSpecification: openingHours(store.hours) }),
        ...(store.images[0] && { image: `${APP_SITE_URL}${store.images[0]}` }),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: APP_NAME, item: APP_SITE_URL },
        { "@type": "ListItem", position: 2, name: "스벅 이야기", item: `${APP_SITE_URL}/story` },
        { "@type": "ListItem", position: 3, name: `${store.name}점`, item: url },
      ],
    },
  ];

  return (
    <main className="flex-1">
      <JsonLd data={jsonLd} />
      {/* 화면: components/page/page-story-post.tsx */}
      <PageStoryPost store={store} next={next} nearby={nearby} />
    </main>
  );
}
