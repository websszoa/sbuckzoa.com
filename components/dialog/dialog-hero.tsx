import type { ReactNode } from "react";
import { StarIcon, XIcon } from "lucide-react";
import { cn } from "cn";

import { DialogClose, DialogDescription, DialogTitle } from "@/components/ui/dialog";

// ==========================================================
// 팝업 공통 상단 헤더: 초록 배경 + 별 + 닫기 버튼 + 물결
// - 소개 팝업 · (나중에) 문의하기 · 내 위치 팝업이 함께 써요.
// ==========================================================

/** 팝업 공통 스타일 */
export const dialogContentClassName =
  "max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] gap-0 overflow-x-hidden overflow-y-auto rounded-3xl border-0 bg-background p-0 shadow-2xl ring-0 sm:max-w-[400px]";
export const dialogOverlayClassName = "bg-black/30 backdrop-blur-sm";

/** 헤더 배경에 흩뿌린 골드 별 (위치 · 크기) */
const STAR_POSITIONS = [
  "top-6 left-[14%] size-2.5",
  "top-5 right-[22%] size-2",
  "top-[42%] left-[8%] size-4",
  "top-[38%] right-[10%] size-2",
  "top-[62%] left-[38%] size-2",
  "top-[58%] right-[18%] size-4",
];

export function DialogHero({ title, description }: { title: ReactNode; description: ReactNode }) {
  return (
    <div className="relative bg-brand px-6 pt-10 pb-18 text-center text-white">
      {/* 별 장식 */}
      {STAR_POSITIONS.map((position) => (
        <StarIcon
          key={position}
          aria-hidden
          className={cn("pointer-events-none absolute fill-brand-gold text-brand-gold", position)}
        />
      ))}

      {/* 닫기 버튼 */}
      <DialogClose className="absolute top-4 right-4 rounded-full p-1 text-white/60 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none">
        <XIcon className="size-6" strokeWidth={2.5} />
        <span className="sr-only">닫기</span>
      </DialogClose>

      {/* 제목 · 설명 */}
      <DialogTitle className="barunpen-bold relative text-[26px] leading-tight tracking-wide min-[400px]:text-[30px]">
        {title}
      </DialogTitle>
      <DialogDescription className="barunpen-regular relative mt-1 text-sm text-white">{description}</DialogDescription>

      {/* 물결 (뒤: 라이트 그린 → 크림 → 앞: 흰색) */}
      <svg
        aria-hidden
        viewBox="0 0 400 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-1 h-19 w-full overflow-visible"
      >
        <path d="M0 40 C 110 90, 230 -10, 400 30 L 400 90 L 0 90 Z" className="fill-brand-light" />
        <path d="M0 55 C 120 100, 240 5, 400 45 L 400 90 L 0 90 Z" className="fill-brand-cream" />
        <path d="M0 68 C 130 108, 250 20, 400 60 L 400 96 L 0 96 Z" className="fill-background" />
      </svg>
    </div>
  );
}
