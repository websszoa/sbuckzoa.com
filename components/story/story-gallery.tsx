"use client";

import { useEffect, useState } from "react";
import { XIcon } from "lucide-react";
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
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";

// ==========================================================
// 스벅 이야기 사진 모음 (글 아래)
// - 모바일 3칸 · PC 4칸 정사각형 썸네일
// - 누르면 팝업으로 크게 보고 옆으로 넘겨요. (손가락 · 좌우 버튼 · 키보드 ← →)
// - 썸네일 <img>는 서버 HTML에도 들어가서 검색엔진이 사진을 읽어요.
// ==========================================================

/** 팝업 좌우 버튼 (어두운 배경 위 흰 동그라미 · 터치 화면에서는 손으로 넘겨서 숨김) */
const NAV_BUTTON_CLASS =
  "size-11 border-0 bg-white/90 text-brand shadow-md hover:bg-white hover:text-brand disabled:opacity-0 [&_svg:not([class*='size-'])]:size-5 [@media(hover:none)]:hidden";

export function StoryGallery({ photos, name, start = 1 }: { photos: string[]; name: string; start?: number }) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const images = photos.filter((src) => !failed.has(src));
  const markFailed = (src: string) => setFailed((prev) => new Set(prev).add(src));

  /** 팝업에서 처음 보여줄 사진 번호 (null이면 닫힘) */
  const [openAt, setOpenAt] = useState<number | null>(null);

  if (images.length === 0) return null;

  return (
    <>
      {/* ===== 썸네일 ===== */}
      <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2">
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setOpenAt(i)}
              aria-label={`${i + 1}번째 사진 크게 보기`}
              className="block aspect-square w-full cursor-pointer overflow-hidden rounded-xl bg-mint-hover transition-opacity outline-none hover:opacity-85 focus-visible:ring-3 focus-visible:ring-sprout"
            >
              <LoadingImage
                src={src}
                alt={`스타벅스 ${name}점 사진 ${start + i}`}
                loading="lazy"
                decoding="async"
                onError={() => markFailed(src)}
                small
                className="size-full"
                imgClassName="size-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {/* ===== 팝업 슬라이드 ===== */}
      <Dialog open={openAt !== null} onOpenChange={(open) => !open && setOpenAt(null)}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-black/85 supports-backdrop-filter:backdrop-blur-sm"
          // 화면 전체 (기본 팝업의 grid · 너비 제한을 풀어요 → 사진 줄이 화면보다 넓어지지 않게)
          className="flex h-dvh w-screen max-w-none flex-col gap-0 rounded-none bg-transparent p-0 ring-0 sm:max-w-none"
        >
          <DialogTitle className="sr-only">{`${name}점 사진`}</DialogTitle>
          {openAt !== null && <Lightbox images={images} name={name} startIndex={openAt} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

/** 팝업 안 슬라이드 (열 때마다 새로 만들어 누른 사진부터 보여줘요) */
function Lightbox({ images, name, startIndex }: { images: string[]; name: string; startIndex: number }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(startIndex);

  // 넘길 때 번호 바꾸기
  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  // 키보드 ← → (팝업 어디에 포커스가 있어도)
  useEffect(() => {
    if (!api) return;
    const onKey = (event: KeyboardEvent) => {
      // 슬라이드 안(좌우 버튼 등)에 포커스가 있으면 Carousel이 이미 넘겨요 (두 번 넘어가지 않게)
      const carousel = api.rootNode().closest('[data-slot="carousel"]');
      if (carousel?.contains(event.target as Node)) return;
      if (event.key === "ArrowLeft") api.scrollPrev();
      if (event.key === "ArrowRight") api.scrollNext();
    };
    // capture: 팝업이 키 이벤트를 중간에 멈춰도 먼저 받아요
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [api]);

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col">
      {/* 위: 번호 · 닫기 */}
      <div className="flex shrink-0 items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 text-white">
        <span aria-live="polite" className="barunpen-bold text-sm tabular-nums">
          {index + 1} / {images.length}
        </span>
        <DialogClose
          aria-label="사진 닫기"
          className="grid size-10 cursor-pointer place-items-center rounded-full bg-white/15 transition-colors outline-none hover:bg-white/25 focus-visible:ring-3 focus-visible:ring-sprout"
        >
          <XIcon className="size-5" />
        </DialogClose>
      </div>

      {/* 가운데: 사진 (자르지 않고 화면에 맞춰요) */}
      <Carousel
        setApi={setApi}
        opts={{ startIndex }}
        aria-label={`${name}점 사진`}
        // 남은 높이 가운데에 사진 줄 (좌우 버튼도 화면 가운데 높이에 와요)
        className="flex min-h-0 w-full flex-1 flex-col justify-center"
      >
        <CarouselContent className="ml-0 items-center">
          {images.map((src, i) => (
            <CarouselItem key={src} className="flex justify-center pl-0">
              <LoadingImage
                src={src}
                alt={`${name}점 사진 ${i + 1}`}
                // 지금 사진과 바로 옆 사진만 먼저 받아요
                loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="px-2 sm:px-20"
                // 위 · 아래 여백(번호 줄 · 바닥)을 뺀 높이 안에 맞춰요
                imgClassName="max-h-[calc(100dvh-7rem)] w-auto max-w-full object-contain select-none"
              />
            </CarouselItem>
          ))}
        </CarouselContent>

        {images.length > 1 && (
          <>
            <CarouselPrevious aria-label="이전 사진" className={cn(NAV_BUTTON_CLASS, "left-4")} />
            <CarouselNext aria-label="다음 사진" className={cn(NAV_BUTTON_CLASS, "right-4")} />
          </>
        )}
      </Carousel>

      <div className="h-[max(1.5rem,env(safe-area-inset-bottom))] shrink-0" />
    </div>
  );
}
