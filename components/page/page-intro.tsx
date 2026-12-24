import Link from "next/link";
import { BookOpen, List, Map } from "lucide-react";
import { cn } from "cn";

import { PageBackground } from "@/components/layout/page-background";
import { PageIntroDate } from "@/components/page/page-intro-date";
import { buttonVariants } from "@/components/ui/button";
import { APP_NAME, APP_SLOGAN } from "@/lib/constants";
import { getStories } from "@/lib/stores";

// ==========================================================
// 메인(인트로) 화면
// - 버튼은 링크(<a>)라서 검색엔진이 /map, /list, /story 페이지를 따라갈 수 있어요.
// - 스벅 이야기 버튼 옆 숫자: 지금 글이 있는 매장 수 (빌드할 때 세요)
// ==========================================================

/** 메인 버튼 공통 스타일 */
const INTRO_BUTTON_CLASS = cn(
  buttonVariants({ variant: "forest", size: "lg" }),
  "barunpen-bold h-11 text-sm sm:h-12 sm:text-base",
);

export function PageIntro() {
  const storyCount = getStories().length;

  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-forest text-cream">
      <PageBackground />

      <section className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col items-center justify-center px-5 pt-[max(5rem,env(safe-area-inset-top))] pb-[max(5rem,env(safe-area-inset-bottom))] text-center">
        {/* 작은 영문 제목 */}
        <p className="barunpen-bold flex items-center gap-2.5 text-xs tracking-[0.2em] text-mint uppercase">
          <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
          Starbucks store guide
          <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
        </p>

        {/* 로고 (검색엔진·스크린리더는 sr-only 문장을 읽어요) */}
        <h1 className="cafe24-proup mt-6 text-[clamp(3.5rem,18vw,8.25rem)] leading-[0.84] -tracking-widest text-cream [text-shadow:5px_5px_0_var(--color-forest-dark)] sm:mt-8">
          <span className="sr-only">{`${APP_NAME} | ${APP_SLOGAN}`}</span>
          <span aria-hidden="true">
            <span className="text-sprout">스벅</span>
            <span>조아</span>
          </span>
        </h1>

        {/* 소개 문구 */}
        <p className="barunpen-regular mt-5 text-sm leading-5.5 break-keep text-mint sm:mt-7 sm:text-base sm:leading-6.5">
          주차, 드라이브스루, 리저브 매장까지
          <span className="block">전국 스타벅스를 한눈에 찾아보세요!</span>
        </p>

        {/* 버튼 */}
        <div className="mt-8 grid w-full max-w-xs grid-cols-1 gap-3 sm:mt-10">
          <Link href="/map" className={INTRO_BUTTON_CLASS}>
            <Map className="size-4 sm:size-5" aria-hidden="true" />
            지도로 보기
          </Link>
          <Link href="/list" className={INTRO_BUTTON_CLASS}>
            <List className="size-4 sm:size-5" aria-hidden="true" />
            리스트로 보기
          </Link>
          <Link href="/story" className={cn(INTRO_BUTTON_CLASS, "bg-sprout")}>
            <BookOpen className="size-4 sm:size-5" aria-hidden="true" />
            스벅 이야기
            <span className="-ml-1 tabular-nums opacity-70">({storyCount})</span>
          </Link>
        </div>

        {/* 오늘 날짜 */}
        <PageIntroDate />
      </section>
    </div>
  );
}
