"use client";

import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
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

/**
 * 큰 사진 위 좌우 버튼: 사진 안쪽에 흰 동그라미
 * - 마우스가 있는 화면: 사진 위에 올렸을 때만 보임
 * - 모바일·터치 화면: 손으로 넘기므로 숨김
 */
const NAV_BUTTON_CLASS =
  "max-sm:hidden [@media(hover:none)]:hidden size-9 border-0 bg-white/90 text-brand shadow-md hover:bg-white hover:text-brand disabled:opacity-0 [&_svg:not([class*='size-'])]:size-5 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/slides:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100 [@media(hover:hover)]:disabled:opacity-0";

// ==========================================================
// 매장 사진 슬라이더 (상세창 맨 위, 스타벅스 공식 사진)
// ==========================================================

/**
 * 매장 사진 슬라이더 (shadcn Carousel)
 * - 큰 사진 한 장씩 (손가락으로 넘기기 / 좌우 버튼 / 키보드 ← →)
 * - "3 / 17" 표시 + 아래 썸네일 줄로 원하는 사진으로 바로 이동
 */
export function StorePhotoSlider({ images: allImages, name }: { images: string[]; name: string }) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const images = allImages.filter((src) => !failed.has(src));
  const markFailed = (src: string) => setFailed((prev) => new Set(prev).add(src));

  const [mainApi, setMainApi] = useState<CarouselApi>();
  const [thumbApi, setThumbApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);

  // 큰 사진이 넘어가면 번호를 바꾸고, 썸네일 줄도 그 사진이 보이게 따라간다
  // (처음은 0번이라 따로 맞출 필요 없음. 사진이 빠지면 reInit으로 다시 맞춤)
  useEffect(() => {
    if (!mainApi) return;
    const onSelect = () => {
      const selected = mainApi.selectedScrollSnap();
      setIndex(selected);
      thumbApi?.scrollTo(selected);
    };
    mainApi.on("select", onSelect).on("reInit", onSelect);
    return () => {
      mainApi.off("select", onSelect).off("reInit", onSelect);
    };
  }, [mainApi, thumbApi]);

  if (images.length === 0) {
    return (
      <div className="relative z-20 grid aspect-4/3 place-items-center rounded-3xl border-3 border-white bg-brand-100 text-brand shadow-[0_8px_24px_rgb(23_74_49/0.18)]">
        <span className="barunpen-regular flex flex-col items-center gap-2 text-xs">
          <ImageOff className="size-7" strokeWidth={1.6} />
          등록된 사진이 없어요
        </span>
      </div>
    );
  }

  return (
    <div className="relative z-20">
      {/* ===== 큰 사진 ===== */}
      <Carousel
        setApi={setMainApi}
        aria-label={`${name}점 사진`}
        // 옆으로 미는 손가락은 슬라이드가, 아래로 끄는 손가락은 시트(닫기)가 처리
        // (없으면 모바일 시트가 손가락 움직임을 먼저 가져가 사진이 잘 안 넘어감)
        data-base-ui-swipe-ignore="x"
        className="group/slides touch-pan-y overflow-hidden rounded-3xl border-3 border-white bg-brand-100 shadow-[0_8px_24px_rgb(23_74_49/0.18)]"
      >
        <CarouselContent className="ml-0">
          {images.map((src, i) => (
            <CarouselItem key={src} aria-label={`${images.length}장 중 ${i + 1}번째`} className="pl-0">
              <LoadingImage
                src={src}
                alt={`${name}점 사진 ${i + 1}`}
                // 지금 사진과 바로 옆 사진만 먼저 받는다
                loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                onError={() => markFailed(src)}
                imgClassName="aspect-4/3 w-full object-cover select-none"
              />
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* 아래쪽 어둡게: 번호가 밝은 사진 위에서도 잘 보이게 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-black/35 to-transparent" />

        {images.length > 1 && (
          <>
            <CarouselPrevious aria-label="이전 사진" className={cn(NAV_BUTTON_CLASS, "left-2.5")} />
            <CarouselNext aria-label="다음 사진" className={cn(NAV_BUTTON_CLASS, "right-2.5")} />
          </>
        )}

        <span
          aria-live="polite"
          className="barunpen-bold pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] leading-none text-white tabular-nums backdrop-blur"
        >
          {index + 1} / {images.length}
        </span>
      </Carousel>

      {/* ===== 썸네일 줄 ===== */}
      {images.length > 1 && (
        <Carousel
          setApi={setThumbApi}
          opts={{ dragFree: true, containScroll: "keepSnaps" }}
          data-base-ui-swipe-ignore="x"
          aria-label="사진 목록"
          className="mt-2 touch-pan-y"
        >
          <CarouselContent className="-ml-1.5">
            {images.map((src, i) => (
              <CarouselItem key={src} className="basis-auto pl-1.5">
                <button
                  type="button"
                  onClick={() => mainApi?.scrollTo(i)}
                  aria-label={`${i + 1}번째 사진 보기`}
                  aria-current={i === index}
                  className={cn(
                    "relative block size-14 cursor-pointer overflow-hidden rounded-xl bg-brand-100 transition-opacity",
                    // 테두리는 썸네일 안쪽에 그린다 (바깥 링은 줄 끝에서 잘림)
                    // 모든 썸네일에 같은 두께(2px 테두리 + 2px 흰 선)를 두고 색만 바꿔서,
                    // 선택된 것과 아닌 것의 사진 크기가 똑같이 보이게 한다
                    "after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:border-2 after:border-white after:shadow-[inset_0_0_0_2px_#fff] after:content-['']",
                    i === index ? "after:border-brand" : "opacity-60 hover:opacity-100",
                  )}
                >
                  <LoadingImage
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    onError={() => markFailed(src)}
                    small
                    className="size-full"
                    imgClassName="size-full object-cover"
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}
    </div>
  );
}
