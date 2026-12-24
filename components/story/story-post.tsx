import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { cn } from "cn";

import {
  ChildrenSection,
  DirectionsSection,
  ParkingSection,
  RestroomSection,
  ServiceSection,
  SpaceSection,
  StoreDetailsSection,
  StudySection,
} from "@/components/drawer/store-info";
import { STORY_PAPER } from "@/components/story/story-card";
import { StoryGallery } from "@/components/story/story-gallery";
import { StorySlider } from "@/components/story/story-slider";
import { buttonVariants } from "@/components/ui/button";
import { gradeSectionId, type GradeKind } from "@/lib/grades";
import { formatOpened, getRegion, storyPath } from "@/lib/stories";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 글 본문 (블로그 글)
// 제목 → 사진 슬라이드 (페이지네이션) → 소개 · 섹션들 (등급표 순서: 공간 · 공부·작업 · 주차 · 화장실 · 아이들 · 교통) → 사진 모음 (누르면 팝업 슬라이드) → 이전 · 다음 이야기
// - 서버에서 글을 다 그려서 보내요. (검색엔진이 글 내용을 바로 읽어요)
// ==========================================================

/** 아래 버튼 공통 스타일 */
const NAV_BUTTON_CLASS = cn(
  buttonVariants({ variant: "forest", size: "lg" }),
  "barunpen-bold h-auto min-w-0 flex-col gap-0.5 px-3 py-2.5 text-sm",
);

export function StoryPost({ store, prev, next }: { store: Store; prev: Store | null; next: Store | null }) {
  const rest = store.images.slice(1);

  // 내용이 있는 덩어리만 (빈 섹션 자리에 사진만 이어지지 않게)
  const sections = [
    store.description && (
      <p className="barunpen-regular px-1 text-base leading-[1.9] break-keep sm:text-lg sm:leading-[1.9]">
        {store.description}
      </p>
    ),
    <StoreDetailsSection key="details" store={store} />,
    store.scale.length + store.space.length > 0 && (
      <Anchor kind="space">
        <SpaceSection store={store} showScale={false} />
      </Anchor>
    ),
    store.study.length > 0 && (
      <Anchor kind="study">
        <StudySection study={store.study} />
      </Anchor>
    ),
    store.parking && (
      <Anchor kind="parking">
        <ParkingSection parking={store.parking} />
      </Anchor>
    ),
    store.restroom.length > 0 && (
      <Anchor kind="restroom">
        <RestroomSection restroom={store.restroom} />
      </Anchor>
    ),
    store.children.length > 0 && (
      <Anchor kind="children">
        <ChildrenSection items={store.children} />
      </Anchor>
    ),
    store.directions && (
      <Anchor kind="transport">
        <DirectionsSection directions={store.directions} />
      </Anchor>
    ),
    store.services.length > 0 && <ServiceSection services={store.services} />,
  ].filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <article className={cn(STORY_PAPER, "overflow-hidden rounded-3xl")}>
        {/* ===== 제목 ===== */}
        <header className="px-5 pt-8 pb-6 text-center sm:px-10 sm:pt-12 sm:pb-8">
          <p className="barunpen-bold text-xs text-brand-light sm:text-sm">{getRegion(store)}</p>
          <h1 className="barunpen-bold mt-2 text-3xl leading-tight break-keep sm:text-5xl">
            <span className="sr-only">스타벅스 </span>
            {store.name}점
          </h1>
          <div className="barunpen-regular mt-4 flex flex-col items-center gap-1.5 text-xs text-forest-dark/70 sm:text-sm">
            {store.address && (
              <p className="flex items-start gap-1 break-keep">
                <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                {store.address}
              </p>
            )}
            {store.opened && (
              <p className="flex items-center gap-1">
                <CalendarDays aria-hidden="true" className="size-3.5 shrink-0" />
                <time dateTime={store.opened}>{formatOpened(store.opened)}</time> 오픈
              </p>
            )}
          </div>
        </header>

        {/* ===== 사진 슬라이드 (아래 점으로 몇 번째인지) ===== */}
        <StorySlider images={store.images} name={store.name} />

        {/* ===== 본문 (매장 정보 창보다 글자를 조금 크게) ===== */}
        <div className="space-y-5 px-4 py-7 **:data-[slot=section-body]:text-[15px] sm:space-y-7 sm:px-10 sm:py-10">
          {sections.map((section, i) => (
            <div key={i}>{section}</div>
          ))}

          {/* 대표 사진을 뺀 나머지 사진 (2번째 사진부터) */}
          <StoryGallery photos={rest} name={store.name} start={2} />
        </div>
      </article>

      {/* ===== 이전 이야기 | 다음 이야기 (5:5) ===== */}
      {(prev || next) && (
        <nav aria-label="다른 이야기" className="mt-8 grid grid-cols-2 gap-3">
          {prev ? (
            <Link href={storyPath(prev.id)} rel="prev" className={NAV_BUTTON_CLASS}>
              <span className="flex items-center gap-1">
                <ArrowLeft className="size-4" aria-hidden="true" />
                이전 이야기
              </span>
              <span className="barunpen-regular w-full truncate text-center text-xs opacity-75">{prev.name}점</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={storyPath(next.id)} rel="next" className={cn(NAV_BUTTON_CLASS, "bg-sprout")}>
              <span className="flex items-center gap-1">
                다음 이야기
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
              <span className="barunpen-regular w-full truncate text-center text-xs opacity-75">{next.name}점</span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

/**
 * 등급 섹션 이동 위치 ("한눈에 보기"의 등급을 누르면 여기로)
 * - scroll-mt: 위에 붙어 있는 헤더에 가리지 않게
 */
function Anchor({ kind, children }: { kind: GradeKind; children: React.ReactNode }) {
  return (
    <div id={gradeSectionId(kind)} className="scroll-mt-24">
      {children}
    </div>
  );
}
