"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "cn";

import { LoadingImage } from "@/components/layout/loading-image";

// ==========================================================
// 스벅 이야기 사진 (못 불러온 사진은 자리째 숨겨요)
// ==========================================================

/**
 * 글 사진 한 장: 자르지 않고 원본 비율 그대로
 * - 받는 동안에는 3:4 자리를 미리 잡아 글이 밀리지 않게 해요.
 * - priority: 첫 화면의 대표 사진 (로딩 효과 없이 바로 · 먼저 받기 → 첫 화면 속도 점수(LCP))
 */
export function StoryPhoto({
  src,
  alt,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  if (priority) {
    return (
      <div className={cn("bg-mint-hover", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 원본 비율 그대로 + 먼저 받기 */}
        <img
          src={src}
          alt={alt}
          fetchPriority="high"
          decoding="async"
          onError={() => setFailed(true)}
          className="block aspect-[auto_3/4] w-full"
        />
      </div>
    );
  }

  return (
    <LoadingImage
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("bg-mint-hover", className)}
      imgClassName="aspect-[auto_3/4] w-full"
    />
  );
}

/** 목록 카드의 대표 사진 (3:4로 맞춰 잘라요). 사진이 없으면 커피잔 그림 */
export function StoryCover({
  src,
  alt,
  eager = false,
  className,
}: {
  src: string | undefined;
  alt: string;
  /** 첫 화면에 보이는 카드 */
  eager?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("grid aspect-3/4 place-items-center self-start overflow-hidden bg-mint-hover", className)}>
      {src && !failed ? (
        <LoadingImage
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full"
          imgClassName="size-full object-cover"
        />
      ) : (
        <span className="barunpen-regular flex flex-col items-center gap-3 text-xs text-brand">
          <Image src="/icons/coffee-sm.png" alt="" width={112} height={112} className="w-1/2 max-w-28 -rotate-6" />
          사진 준비 중
        </span>
      )}
    </div>
  );
}
