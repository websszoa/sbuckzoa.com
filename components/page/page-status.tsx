import Image from "next/image";
import { cn } from "cn";

import { PageBackground } from "@/components/layout/page-background";
import { buttonVariants } from "@/components/ui/button";

// ==========================================================
// 안내 화면 공통 틀 (404 · 오류 · 로딩)
// - 메인 화면과 같은 초록 배경 + 가운데 큰 글자 + 커피잔
// ==========================================================

/** 안내 화면 버튼 (메인 버튼과 같은 모양) */
export const STATUS_BUTTON_CLASS = cn(
  buttonVariants({ variant: "forest", size: "lg" }),
  "barunpen-bold h-11 text-sm sm:h-12 sm:text-base",
);

export function PageStatus({
  code,
  title,
  message,
  children,
}: {
  /** 큰 글자 (404 같은 상태 코드) */
  code?: string;
  title: string;
  message?: React.ReactNode;
  /** 아래 버튼들 */
  children?: React.ReactNode;
}) {
  return (
    <div data-page-bg="forest" className="relative isolate min-h-dvh overflow-hidden bg-forest text-cream">
      <PageBackground />

      <section className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 py-[max(4rem,env(safe-area-inset-top))] text-center">
        {/* 커피잔 + 상태 코드 */}
        <Image
          src="/icons/coffee-sm.png"
          alt=""
          width={112}
          height={112}
          loading="eager"
          className="w-24 -rotate-6 sm:w-28"
        />
        {code && (
          <p className="cafe24-proup mt-2 text-[clamp(4.5rem,22vw,7rem)] leading-none text-sprout [text-shadow:5px_5px_0_var(--color-forest-dark)]">
            {code}
          </p>
        )}

        {/* 제목 · 설명 */}
        <h1 className="barunpen-bold mt-5 text-xl break-keep sm:text-2xl">{title}</h1>
        {message && (
          <p className="barunpen-regular mt-3 text-sm leading-6 break-keep text-mint sm:text-base">{message}</p>
        )}

        {/* 버튼 */}
        {children && <div className="mt-8 grid w-full max-w-xs grid-cols-1 gap-3">{children}</div>}
      </section>
    </div>
  );
}
