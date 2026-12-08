"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "cn";

// ==========================================================
// 로딩 표시가 있는 사진 (매장 사진 · 목록 썸네일)
// - 받는 동안 가운데에 로딩 아이콘, 다 받으면 부드럽게 나타나요.
// - className: 바깥 틀(크기 · 모서리 · 배경) / imgClassName: 사진
// - 스타벅스 사이트 사진을 그대로 쓰기 때문에 next/image 대신 img를 써요.
//   (이미지 최적화는 비용 때문에 꺼 두었어요 → next.config.ts)
// ==========================================================

/** 로딩 표시를 보여주는 최소 시간 (빨리 받아져도 깜빡이지 않게) */
const MIN_LOADING_MS = 500;

export function LoadingImage({
  className,
  imgClassName,
  small = false,
  onLoad,
  alt = "",
  ...props
}: ComponentProps<"img"> & {
  imgClassName?: string;
  /** 작은 썸네일용 작은 로딩 아이콘 */
  small?: boolean;
}) {
  const frame = useRef<HTMLSpanElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [waited, setWaited] = useState(false);

  // 최소 시간은 사진이 화면에 처음 보일 때부터 세요
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      timer = setTimeout(() => setWaited(true), MIN_LOADING_MS);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const ready = loaded && waited;

  return (
    <span ref={frame} aria-busy={!ready} className={cn("relative block overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 바깥 사이트 사진을 그대로 보여줘요 */}
      <img
        {...props}
        alt={alt}
        // 이미 받아 둔 사진은 load 이벤트를 놓칠 수 있어 바로 확인해요
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) setLoaded(true);
        }}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        className={cn(
          "block transition-opacity duration-300 motion-reduce:transition-none",
          !ready && "opacity-0",
          imgClassName,
        )}
      />

      {/* 로딩 아이콘 */}
      {!ready && (
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-brand/60">
          <Loader2
            className={cn("animate-spin motion-reduce:animate-[spin_3s_linear_infinite]", small ? "size-4" : "size-7")}
            strokeWidth={2.5}
          />
        </span>
      )}
    </span>
  );
}
