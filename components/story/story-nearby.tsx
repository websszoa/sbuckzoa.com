import Link from "next/link";
import { ChevronRight, MapPinned } from "lucide-react";
import { cn } from "cn";

import { STORY_PAPER } from "@/components/story/story-card";
import { StoryCover } from "@/components/story/story-photo";
import { formatDistance } from "@/lib/location";
import { getRegion, storyPath } from "@/lib/stories";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 글 오른쪽 "근처 이야기" ("한눈에 보기" 아래)
// - 지금 매장과 가까운 이야기 글 몇 개 (사진 · 매장 이름 · 지역 · 직선거리)
// - 글끼리 링크로 이어져서 검색엔진이 다른 글도 따라가요.
// ==========================================================

export type NearbyStory = { store: Store; km: number };

export function StoryNearby({ stories, className }: { stories: NearbyStory[]; className?: string }) {
  if (stories.length === 0) return null;

  return (
    <nav aria-labelledby="story-nearby-title" className={cn(STORY_PAPER, "rounded-3xl p-5", className)}>
      <h2 id="story-nearby-title" className="barunpen-bold flex items-center gap-2 text-lg">
        <span className="grid size-8 place-items-center rounded-full bg-brand text-sprout">
          <MapPinned className="size-4" strokeWidth={2.2} />
        </span>
        근처 이야기
      </h2>

      <ul className="mt-4 space-y-1.5">
        {stories.map(({ store, km }) => (
          <li key={store.id}>
            <Link
              href={storyPath(store.id)}
              className="flex items-center gap-3 rounded-xl bg-white p-2 pr-3 transition-colors hover:bg-mint-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
            >
              {/* 대표 사진 */}
              <StoryCover src={store.images[0]} alt="" className="w-11 shrink-0 rounded-lg" />

              {/* 매장 이름 · 지역 · 거리 */}
              <span className="min-w-0 flex-1">
                <span className="barunpen-bold block truncate text-sm">{store.name}점</span>
                <span className="barunpen-regular mt-0.5 block truncate text-[12px] text-forest-dark/60">
                  {getRegion(store)} · <span className="text-brand">{formatDistance(km)}</span>
                </span>
              </span>

              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-forest-dark/40" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
