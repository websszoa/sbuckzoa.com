import { Fragment } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { cn } from "cn";

import {
  DirectionsSection,
  MapLinks,
  ParkingSection,
  RestroomSection,
  ServiceSection,
  SpaceSection,
  StoreDetailsSection,
  StudySection,
} from "@/components/drawer/store-info";
import { STORY_PAPER } from "@/components/story/story-card";
import { StoryPhoto } from "@/components/story/story-photo";
import { buttonVariants } from "@/components/ui/button";
import { gradeSectionId, type GradeKind } from "@/lib/grades";
import { formatOpened, getRegion, storyPath } from "@/lib/stories";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 글 본문 (블로그 글)
// 제목 → 대표 사진 → 소개 → (섹션 + 사진 2장) 반복 → 남은 사진 → 지도 바로가기
// - 서버에서 글을 다 그려서 보내요. (검색엔진이 글 내용을 바로 읽어요)
// ==========================================================

/** 글 사이에 한 번에 넣는 사진 수 */
const PHOTOS_PER_BREAK = 2;

/** 아래 버튼 공통 스타일 */
const NAV_BUTTON_CLASS = cn(buttonVariants({ variant: "forest", size: "lg" }), "barunpen-bold h-12 text-sm sm:px-6");

export function StoryPost({ store, next }: { store: Store; next: Store | null }) {
  const [cover, ...rest] = store.images;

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
    store.directions && (
      <Anchor kind="transport">
        <DirectionsSection directions={store.directions} />
      </Anchor>
    ),
    store.restroom.length > 0 && (
      <Anchor kind="restroom">
        <RestroomSection restroom={store.restroom} />
      </Anchor>
    ),
    store.services.length > 0 && <ServiceSection services={store.services} />,
  ].filter(Boolean);
  const remaining = rest.slice(sections.length * PHOTOS_PER_BREAK);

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

        {/* ===== 대표 사진 ===== */}
        {cover && <StoryPhoto src={cover} alt={`스타벅스 ${store.name}점 대표 사진`} priority />}

        {/* ===== 본문 (매장 정보 창보다 글자를 조금 크게) ===== */}
        <div className="space-y-5 px-4 py-7 **:data-[slot=section-body]:text-[15px] sm:space-y-7 sm:px-10 sm:py-10">
          {sections.map((section, i) => (
            <Fragment key={i}>
              {section}
              <PhotoGrid
                name={store.name}
                photos={rest.slice(i * PHOTOS_PER_BREAK, (i + 1) * PHOTOS_PER_BREAK)}
                start={i * PHOTOS_PER_BREAK + 2}
              />
            </Fragment>
          ))}

          <PhotoGrid name={store.name} photos={remaining} start={sections.length * PHOTOS_PER_BREAK + 2} />
          <MapLinks store={store} />
        </div>
      </article>

      {/* ===== 목록 · 다음 이야기 ===== */}
      <nav aria-label="다른 이야기" className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/story" className={NAV_BUTTON_CLASS}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          목록으로
        </Link>
        {next && (
          <Link href={storyPath(next.id)} className={cn(NAV_BUTTON_CLASS, "min-w-0 shrink bg-sprout px-5 sm:flex-1")}>
            <span className="truncate">다음 이야기: {next.name}점</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}

/** 사진 2열 (홀수면 마지막 한 장은 넓게) */
function PhotoGrid({ name, photos, start }: { name: string; photos: string[]; start: number }) {
  if (photos.length === 0) return null;
  return (
    <div className="grid grid-cols-2 items-start gap-2 sm:gap-3">
      {photos.map((src, i) => (
        <StoryPhoto
          key={src}
          src={src}
          alt={`스타벅스 ${name}점 사진 ${start + i}`}
          className="overflow-hidden rounded-2xl last:odd:col-span-2"
        />
      ))}
    </div>
  );
}

/**
 * 등급 섹션 이동 위치 ("한눈에 보기"의 등급을 누르면 여기로)
 * - scroll-mt: 위에 붙어 있는 헤더에 가리지 않게
 */
function Anchor({ kind, children }: { kind: GradeKind; children: React.ReactNode }) {
  return (
    <div
      id={gradeSectionId(kind)}
      className="scroll-mt-24"
    >
      {children}
    </div>
  );
}
