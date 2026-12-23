import { PageBackground } from "@/components/layout/page-background";
import { StoryHeader } from "@/components/story/story-header";
import { StoryPost } from "@/components/story/story-post";
import { StorySummary } from "@/components/story/story-summary";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 글 (/story/{매장 id})
// - 모바일: 글만 / PC(1024px 이상): 글 + 오른쪽 "한눈에 보기" (스크롤해도 따라와요)
// ==========================================================

export function PageStoryPost({ store, prev, next }: { store: Store; prev: Store | null; next: Store | null }) {
  return (
    <div data-page-bg="forest" className="relative isolate min-h-dvh bg-forest text-cream">
      <PageBackground fixed />
      <StoryHeader backHref="/story" backLabel="목록으로 돌아가기" />

      <div className="relative z-10 px-4 pt-5 pb-[max(4rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8">
        <div className="mx-auto lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,42rem)_18rem] lg:items-start lg:justify-center lg:gap-8">
          <StoryPost store={store} prev={prev} next={next} />
          <aside className="sticky top-20 hidden lg:block">
            <StorySummary store={store} />
          </aside>
        </div>
      </div>
    </div>
  );
}
