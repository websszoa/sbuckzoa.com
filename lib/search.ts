import type { MapStore } from "@/lib/stores";

// ==========================================================
// 매장 검색 (목록 창 검색 · 상단 검색 공통)
// - 띄어쓰기 · 대소문자 무시 ("서여주 ic dt점" = "서여주IC DT점")
// - 화면에 보이는 이름("…점") 그대로 검색해도 나와요.
// ==========================================================

/** 검색 비교용 글자 */
export const normalizeSearch = (text: string) => text.replace(/\s+/g, "").toLocaleLowerCase("ko-KR");

/** 이름에 검색어가 들어 있으면 "name", 주소에 있으면 "address", 없으면 null (keyword는 normalizeSearch한 값) */
export function matchStore(store: Pick<MapStore, "name" | "address">, keyword: string): "name" | "address" | null {
  if (!keyword) return null;
  if (normalizeSearch(`${store.name}점`).includes(keyword)) return "name";
  if (normalizeSearch(store.address).includes(keyword)) return "address";
  return null;
}
