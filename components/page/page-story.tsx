import { PageBackground } from "@/components/layout/page-background";
import { StoryCard } from "@/components/story/story-card";
import { StoryHeader } from "@/components/story/story-header";
import { StoryRegionFilter } from "@/components/story/story-region-filter";
import { shortSido } from "@/lib/regions";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 목록 (/story)
// - 배경 · 제목 · 버튼은 메인 화면과 같은 디자인
// - 글은 블로그처럼 최근에 쓴 것부터 (lib/stores.ts → getStories)
// - 위 지역 선택 (전체 | 서울(10) | 경기(8) …) → 고른 지역 글만 보여요
// ==========================================================

/** 첫 화면에 보이는 카드 수 (대표 사진을 먼저 받아요) */
const EAGER_CARDS = 4;

export function PageStory({ stories }: { stories: Store[] }) {
  // 지역별 글 수 (많은 순서)
  const counts = new Map<string, number>();
  for (const store of stories) {
    const region = shortSido(store.address);
    counts.set(region, (counts.get(region) ?? 0) + 1);
  }
  const regions = [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  return (
    <div data-page-bg="forest" className="relative isolate min-h-dvh bg-forest text-cream">
      <PageBackground fixed />
      <StoryHeader />

      <div className="relative z-10 px-4 pt-5 pb-[max(4rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8">
        {/* ===== 제목 ===== */}
        <div className="text-center">
          <p className="barunpen-bold flex items-center justify-center gap-2.5 text-xs tracking-[0.2em] text-mint uppercase">
            <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
            Starbucks story
            <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
          </p>
          <h1 className="cafe24-proup mt-5 text-5xl leading-none -tracking-wider text-cream [text-shadow:3px_3px_0_var(--color-forest-dark)] sm:text-7xl sm:[text-shadow:5px_5px_0_var(--color-forest-dark)]">
            <span className="text-sprout">스벅</span> 이야기
          </h1>
          <p className="barunpen-regular mt-5 text-sm leading-5.5 break-keep text-mint sm:text-base sm:leading-6.5">
            공간과 좌석, 주차와 공부 환경까지
            <span className="block">사진과 글로 천천히 둘러보세요!</span>
          </p>
        </div>

        {/* ===== 지역 선택 ===== */}
        <div className="mx-auto mt-9 max-w-7xl sm:mt-12">
          <StoryRegionFilter regions={regions} total={stories.length} />
        </div>

        {/* ===== 글 목록 =====
            PC: 카드 너비를 최소 306px로 두고 브라우저 너비에 들어가는 만큼 한 줄에 (좁아도 2개) */}
        <ul
          id="story-list"
          className="mx-auto mt-4 grid max-w-7xl gap-4 sm:mt-6 sm:grid-cols-[repeat(auto-fill,minmax(min(306px,calc(50%-0.75rem)),1fr))] sm:gap-6"
        >
          {stories.map((store, i) => (
            <li key={store.id} data-region={shortSido(store.address)} className="grid">
              <StoryCard store={store} eager={i < EAGER_CARDS} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
