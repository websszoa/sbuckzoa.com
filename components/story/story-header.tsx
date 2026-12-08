import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SiteLogo } from "@/components/layout/site-logo";

// ==========================================================
// 스벅 이야기 상단: [로고 메뉴] [← 뒤로] (스크롤해도 위에 붙어 있어요)
// - 뒤로 가기는 backHref를 줄 때만 (목록 화면은 로고만, 글 화면은 로고 + 뒤로)
// - 버튼 사이 빈 곳은 아래 카드가 눌리게 (pointer-events-none)
// ==========================================================

export function StoryHeader({ backHref, backLabel = "뒤로 가기" }: { backHref?: string; backLabel?: string }) {
  return (
    // 여백 · 크기는 지도 화면 헤더와 같아요 (로고가 같은 자리에 오게)
    <header className="pointer-events-none sticky top-0 z-20 flex w-full items-center gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4">
      {/* 로고 메뉴 (지도 화면 왼쪽 위와 같은 자리) */}
      <div className="pointer-events-auto inline-flex h-11 shrink-0 items-center rounded-full border-2 border-brand bg-white px-5 pt-0.5 sm:h-12">
        <SiteLogo />
      </div>

      {/* 뒤로 가기 */}
      {backHref && (
        <Link
          href={backHref}
          aria-label={backLabel}
          title={backLabel}
          className="pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full border-2 border-brand bg-white text-brand transition-colors outline-none hover:bg-brand-100 focus-visible:ring-3 focus-visible:ring-sprout sm:size-12"
        >
          <ArrowLeft className="size-5" />
        </Link>
      )}
    </header>
  );
}
