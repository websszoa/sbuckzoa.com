import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, House } from "lucide-react";
import { cn } from "cn";

import { PageStatus, STATUS_BUTTON_CLASS } from "@/components/page/page-status";

// ==========================================================
// 404: 없는 주소 · 없는 매장 글 (검색엔진에는 noindex로 알려줘요)
// ==========================================================

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
};

export default function NotFound() {
  return (
    <main className="flex-1">
      <PageStatus
        code="404"
        title="페이지를 찾을 수 없어요"
        message={
          <>
            주소가 바뀌었거나 없어진 페이지예요.
            <br />
            아래 버튼으로 다시 둘러보세요!
          </>
        }
      >
        <Link href="/" className={STATUS_BUTTON_CLASS}>
          <House className="size-4 sm:size-5" aria-hidden="true" />
          홈으로 가기
        </Link>
        <Link href="/story" className={cn(STATUS_BUTTON_CLASS, "bg-sprout")}>
          <BookOpen className="size-4 sm:size-5" aria-hidden="true" />
          스벅 이야기 보기
        </Link>
      </PageStatus>
    </main>
  );
}
