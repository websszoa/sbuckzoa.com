import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { cn } from "cn";

import { StoryCover } from "@/components/story/story-photo";
import { formatOpened, getRegion, storyPath } from "@/lib/stories";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 목록의 카드 하나
// - 모바일: 사진 왼쪽 + 글 오른쪽 / PC: 사진 위 + 글 아래
// - 카드 전체가 링크(<a>)라서 검색엔진이 글 페이지를 따라가요.
// ==========================================================

/** 메인 버튼과 같은 느낌: 크림색 + 진한 초록 테두리 + 또렷한 그림자 */
export const STORY_PAPER =
  "border-2 border-forest-dark bg-cream text-forest-dark shadow-[4px_4px_0_var(--color-forest-dark)]";

export function StoryCard({ store, eager = false }: { store: Store; eager?: boolean }) {
  return (
    <article
      className={cn(
        STORY_PAPER,
        "relative flex overflow-hidden rounded-3xl transition-all has-focus-visible:ring-4 has-focus-visible:ring-sprout active:translate-y-0.5 active:shadow-[2px_2px_0_var(--color-forest-dark)] sm:flex-col [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-[6px_6px_0_var(--color-forest-dark)]",
      )}
    >
      {/* 대표 사진 */}
      <StoryCover
        src={store.images[0]}
        alt={`${store.name}점 대표 사진`}
        eager={eager}
        className="w-[38%] shrink-0 sm:w-full"
      />

      {/* 글 */}
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <p className="barunpen-bold flex items-center gap-1 text-xs text-brand-light">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="truncate">{getRegion(store)}</span>
        </p>

        <h2 className="barunpen-bold mt-1.5 text-lg leading-tight break-keep sm:text-xl">
          {/* after: 카드 어디를 눌러도 글이 열려요 */}
          <Link href={storyPath(store.id)} className="outline-none after:absolute after:inset-0 after:content-['']">
            {store.name}점
          </Link>
        </h2>

        {store.description && (
          <p className="barunpen-regular mt-2 line-clamp-3 text-[13px] leading-relaxed break-keep text-forest-dark/75 sm:text-sm">
            {store.description}
          </p>
        )}

        {store.opened && (
          <p className="barunpen-regular mt-auto flex items-center gap-1 pt-3 text-xs text-forest-dark/65">
            <CalendarDays aria-hidden="true" className="size-3.5 shrink-0" />
            {formatOpened(store.opened)} 오픈
          </p>
        )}
      </div>
    </article>
  );
}
