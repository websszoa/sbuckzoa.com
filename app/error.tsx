"use client"; // 오류 화면은 브라우저에서 동작해야 해요 (Next.js 규칙)

import { useEffect } from "react";
import Link from "next/link";
import { House, RotateCw } from "lucide-react";
import { cn } from "cn";

import { PageStatus, STATUS_BUTTON_CLASS } from "@/components/page/page-status";
import { APP_NAME } from "@/lib/constants";

// ==========================================================
// 오류 화면: 페이지를 그리다가 문제가 생겼을 때
// - retry: 같은 페이지를 다시 불러와요.
// ==========================================================

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  // 개발자 도구 콘솔에 오류 남기기 (나중에 오류 수집 서비스를 붙이면 여기서 보내요)
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex-1">
      <title>{`문제가 생겼어요 | ${APP_NAME}`}</title>
      <PageStatus
        code="앗!"
        title="문제가 생겼어요"
        message={
          <>
            잠깐 문제가 생겨서 화면을 보여드리지 못했어요.
            <br />
            잠시 후 다시 시도해 주세요.
          </>
        }
      >
        <button type="button" onClick={() => retry()} className={STATUS_BUTTON_CLASS}>
          <RotateCw className="size-4 sm:size-5" aria-hidden="true" />
          다시 시도
        </button>
        <Link href="/" className={cn(STATUS_BUTTON_CLASS, "bg-sprout")}>
          <House className="size-4 sm:size-5" aria-hidden="true" />
          홈으로 가기
        </Link>
      </PageStatus>
    </main>
  );
}
