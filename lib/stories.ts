import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 글 도우미 (화면 · 메타데이터 공통)
// ==========================================================

/** "서울특별시 성동구 성수이로26길 13 (성수동2가)" → "서울특별시 성동구" */
export const getRegion = (store: Pick<Store, "address">) => store.address.split(" ").slice(0, 2).join(" ");

/** 글 주소 */
export const storyPath = (id: string) => `/story/${id}`;

/** 글 제목 (페이지 제목 · 공유 제목) */
export const storyTitle = (store: Pick<Store, "name">) => `스타벅스 ${store.name}점 이야기`;

/** "2024-11-14" → "2024년 11월 14일" */
export function formatOpened(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return y && m && d ? `${y}년 ${m}월 ${d}일` : date;
}
