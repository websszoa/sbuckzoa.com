"use client";

import type { ReactNode } from "react";
import { MapPin, StarIcon, X } from "lucide-react";
import { cn } from "cn";

import { DrawerClose, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";

// ==========================================================
// 목록 창 · 상세창 공통 초록 헤더
// [STARBUCKS] / 제목 / 📍설명 ····· 뱃지 / (아래 children: 검색창 등)
// ==========================================================

/** 헤더 오른쪽에 흩뿌린 골드 별 */
const STAR_POSITIONS = [
  "top-4 right-[30%] size-2",
  "top-[34%] right-[20%] size-2.5",
  "top-[46%] right-[6%] size-4",
  "bottom-6 right-[34%] size-2",
  "bottom-5 right-[10%] size-3",
  "bottom-5 left-[56%] size-2",
];

export function DrawerHeader({
  title,
  description,
  badge,
  children,
  className,
}: {
  title: ReactNode;
  description: ReactNode;
  /** 설명 오른쪽 작은 뱃지 (매장 수 · 거리) */
  badge?: ReactNode;
  /** 헤더 아래쪽에 걸쳐 보이는 영역 (검색창) */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("relative isolate z-10 shrink-0 bg-brand px-5 pt-9 pb-14 text-white", className)}>
      {/* 별 장식 */}
      {STAR_POSITIONS.map((position) => (
        <StarIcon
          key={position}
          aria-hidden
          className={cn("pointer-events-none absolute -z-10 fill-brand-gold text-brand-gold", position)}
        />
      ))}

      <span className="barunpen-regular text-[11px] tracking-[0.14em] text-brand-cream">STARBUCKS</span>

      <DrawerTitle className="barunpen-bold mt-1 pr-10 text-[27px] leading-tight tracking-[-0.02em] text-white">
        {title}
      </DrawerTitle>

      <div className="mt-1 flex items-start justify-between gap-3">
        <DrawerDescription className="barunpen-regular flex min-w-0 items-start gap-1.5 text-[12px] leading-relaxed text-white">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-gold" strokeWidth={2} />
          <span>{description}</span>
        </DrawerDescription>
        {badge && (
          <span className="barunpen-regular shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[11px] leading-4 whitespace-nowrap text-white tabular-nums">
            {badge}
          </span>
        )}
      </div>

      {children}

      {/* 닫기 */}
      <DrawerClose
        aria-label="닫기"
        className="absolute top-8 right-5 grid size-8 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
      >
        <X className="size-4" strokeWidth={2.5} />
      </DrawerClose>
    </header>
  );
}

/**
 * 목록 창 · 상세창 공통 패널 모양
 * - 모바일: 아래에서 올라오는 시트
 * - PC(640px 이상): 상단 버튼 아래 ~ 하단 버튼 위, 초록 테두리 패널 (왼쪽 / 오른쪽)
 * - 안쪽 내용은 모서리를 직접 깎지 않고 바깥 패널(overflow-hidden)이 잘라 줘요.
 */
export const drawerPanelClassName = cn(
  "overflow-hidden border-0 bg-[#fbfaf7] text-brand-dark shadow-none [--drawer-bleed-background:#fbfaf7]",
  "**:data-[slot=drawer-content]:rounded-none",
  // 모바일 시트
  "data-[swipe-direction=down]:mx-3 data-[swipe-direction=down]:rounded-t-[32px] data-[swipe-direction=down]:border-t-0 data-[swipe-direction=down]:[--drawer-content-max-height:85dvh]",
  // PC 패널 (왼쪽 · 오른쪽 공통)
  "data-[swipe-axis=x]:top-16 data-[swipe-axis=x]:bottom-18 data-[swipe-axis=x]:[--drawer-inset:1rem] data-[swipe-axis=x]:[--drawer-content-width:min(24rem,calc(100vw-2rem))] data-[swipe-axis=x]:rounded-3xl data-[swipe-axis=x]:border-2 data-[swipe-axis=x]:border-brand data-[swipe-axis=x]:after:hidden",
);
