"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";

import { LoadingImage } from "@/components/layout/loading-image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

// ==========================================================
// 스벅 이야기 대표 사진 슬라이드 (제목 아래)
// - 한 장씩 옆으로 넘겨요. (손가락 · 좌우 버튼 · 키보드 ← →)
// - 아래 점(페이지네이션)으로 지금 몇 번째인지 보고, 눌러서 바로 이동해요.
// - 첫 사진은 로딩 효과 없이 먼저 받아요. (첫 화면 속도 점수 LCP)
// - 모든 사진 <img>가 서버 HTML에 들어가서 검색엔진이 사진을 읽어요.
// ==========================================================

/** 좌우 버튼: PC에서 사진에 마우스를 올리면 보여요 (터치 화면은 손으로 넘겨서 숨김) */
const NAV_BUTTON_CLASS =
  "[@media(hover:none)]:hidden size-10 border-0 bg-white/90 text-brand shadow-md hover:bg-white hover:text-brand disabled:opacity-0 [&_svg:not([class*='size-'])]:size-5 opacity-0 group-hover/slides:opacity-100 focus-visible:opacity-100 disabled:group-hover/slides:opacity-0";

/** 사진 자리 (모든 사진을 같은 3:4로 맞춰요) */
const PHOTO_CLASS = "aspect-3/4 w-full object-cover select-none";

export function StorySlider({ images: allImages, name }: { images: string[]; name: string }) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const images = allImages.filter((src) => !failed.has(src));
  const markFailed = (src: string) => setFailed((prev) => new Set(prev).add(src));

  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);

  // 넘길 때 점 바꾸기 (사진이 빠져서 다시 맞출 때도)
  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect).on("reInit", onSelect);
    return () => {
      api.off("select", onSelect).off("reInit", onSelect);
    };
  }, [api]);

  if (images.length === 0) return null;

  return (
    <div>
      {/* ===== 사진 ===== */}
      <Carousel setApi={setApi} aria-label={`${name}점 사진`} className="group/slides touch-pan-y bg-mint-hover">
        <CarouselContent className="ml-0">
          {images.map((src, i) => (
            <CarouselItem key={src} aria-label={`${images.length}장 중 ${i + 1}번째`} className="pl-0">
              {i === 0 ? (
                // 첫 사진: 바로 · 먼저 받기
                // eslint-disable-next-line @next/next/no-img-element -- 스타벅스 사진 그대로 + 먼저 받기
                <img
                  src={src}
                  alt={`스타벅스 ${name}점 대표 사진`}
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  onError={() => markFailed(src)}
                  className={cn("block", PHOTO_CLASS)}
                />
              ) : (
                <LoadingImage
                  src={src}
                  alt={`스타벅스 ${name}점 사진 ${i + 1}`}
                  // 지금 사진과 바로 옆 사진만 먼저 받아요
                  loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  onError={() => markFailed(src)}
                  imgClassName={PHOTO_CLASS}
                />
              )}
            </CarouselItem>
          ))}
        </CarouselContent>

        {images.length > 1 && (
          <>
            <CarouselPrevious aria-label="이전 사진" className={cn(NAV_BUTTON_CLASS, "left-3")} />
            <CarouselNext aria-label="다음 사진" className={cn(NAV_BUTTON_CLASS, "right-3")} />
          </>
        )}
      </Carousel>

      {/* ===== 페이지네이션 (지금 사진은 길쭉한 초록 점) ===== */}
      {images.length > 1 && (
        <div role="group" aria-label="사진 선택" className="flex flex-wrap justify-center gap-1.5 px-4 pt-4">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`${i + 1}번째 사진 보기`}
              aria-current={i === index}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-all outline-none focus-visible:ring-3 focus-visible:ring-sprout",
                i === index ? "w-6 bg-brand" : "w-2 bg-brand/25 hover:bg-brand/50",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
