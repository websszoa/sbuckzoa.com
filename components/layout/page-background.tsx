import Image from "next/image";
import { cn } from "cn";

// ==========================================================
// 초록 배경 장식 (메인 · 스벅 이야기 공통)
// - 모두 장식이라 스크린리더에서 숨겨요. (aria-hidden)
// - fixed: 스크롤이 긴 화면에서 배경을 제자리에 둬요.
// - 이미지는 화면에 최대 160px로 보여서 320px로 줄인 사본을 써요. (public/icons/*-sm.png)
// ==========================================================

const BEAN = "/icons/kong-sm.png"; // 커피콩
const CUP = "/icons/coffee-sm.png"; // 커피잔

export function PageBackground({ fixed = false }: { fixed?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none inset-0 -z-10 overflow-hidden", fixed ? "fixed" : "absolute")}
    >
      {/* 빛 번짐 */}
      <div className="absolute -top-32 -left-32 size-112 rounded-full bg-sprout/25 blur-3xl sm:size-160" />
      <div className="absolute -right-32 -bottom-40 size-104 rounded-full bg-forest-dark/50 blur-3xl sm:size-152" />

      {/* 중앙 햇살 (천천히 회전 · 동작 줄이기 설정이면 멈춤) */}
      <div className="absolute top-1/2 left-1/2 size-[72vmax] -translate-x-1/2 -translate-y-1/2 mask-[radial-gradient(circle_closest-side,black,transparent)]">
        <div className="size-full animate-[spin_120s_linear_infinite] bg-[repeating-conic-gradient(from_0deg,color-mix(in_oklab,var(--color-sprout)_16%,transparent)_0deg_6deg,transparent_6deg_15deg)] motion-reduce:animate-none" />
      </div>

      {/* 도트 패턴 (가장자리로 갈수록 진해짐) */}
      <div className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--color-forest-dark)_45%,transparent)_1.2px,transparent_1.2px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_at_center,transparent_35%,black_90%)]" />

      {/* 커피콩 */}
      <BgIcon src={BEAN} className="top-[8%] left-[5%] w-12 -rotate-12 sm:top-[12%] sm:left-[10%] sm:w-18" />
      <BgIcon src={BEAN} className="top-[5%] right-[8%] w-10 rotate-45 opacity-70 sm:top-[9%] sm:right-[15%] sm:w-14" />
      <BgIcon src={BEAN} className="top-[42%] left-[3%] hidden w-14 rotate-75 opacity-80 sm:block" />
      <BgIcon src={BEAN} className="top-[38%] right-[4%] hidden w-16 -rotate-30 sm:block" />
      <BgIcon src={BEAN} className="bottom-[16%] left-[7%] w-11 rotate-20 opacity-80 sm:bottom-[22%] sm:left-[17%] sm:w-15" />
      <BgIcon src={BEAN} className="right-[6%] bottom-[11%] w-13 -rotate-20 sm:right-[14%] sm:bottom-[19%] sm:w-16" />

      {/* 커피잔 */}
      <BgIcon src={CUP} className="bottom-[6%] left-[5%] hidden w-40 -rotate-22 sm:block" />
      <BgIcon src={CUP} className="top-[16%] right-[2%] hidden w-32 rotate-6 lg:block" />
    </div>
  );
}

/**
 * 배경 이미지 하나 (위치 · 크기 · 회전은 className으로)
 * - 모두 첫 화면에 보여서 바로 불러와요. (loading="eager")
 * - 커피잔은 화면에서 가장 큰 그림(LCP)이라 HTML에서 미리 받아요. (preload)
 *   → 첫 화면 속도 점수(LCP)는 검색 순위에도 들어가요.
 */
function BgIcon({ src, className }: { src: string; className?: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={160}
      height={160}
      loading="eager"
      preload={src === CUP}
      className={cn("absolute h-auto drop-shadow-[0_6px_8px_rgba(8,44,28,0.35)]", className)}
    />
  );
}
