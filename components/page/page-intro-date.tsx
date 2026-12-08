"use client";

import { useSyncExternalStore } from "react";
import { CalendarDays } from "lucide-react";

// ==========================================================
// 메인 버튼 아래: 오늘 날짜 ("2026년 12월 8일")
// - 날짜는 방문한 사람의 브라우저에서 계산해요.
//   (서버에서 미리 만든 페이지에 날짜를 넣으면 빌드한 날짜로 고정돼요)
// ==========================================================

/** "2026년 12월 8일" */
const formatToday = () => {
  const now = new Date();
  return `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
};

const subscribe = () => () => {}; // 날짜는 바뀌는 걸 지켜볼 필요가 없어요

export function PageIntroDate() {
  // 서버에서는 빈 값 → 브라우저에서 오늘 날짜
  const today = useSyncExternalStore(subscribe, formatToday, () => "");

  return (
    <p className="barunpen-regular mt-5 flex h-5 items-center gap-1.5 text-xs text-mint/80 sm:mt-6 sm:text-sm">
      {today && (
        <>
          <CalendarDays aria-hidden="true" className="size-3.5 sm:size-4" />
          {today}
        </>
      )}
    </p>
  );
}
