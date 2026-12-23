"use client";

import { useSyncExternalStore } from "react";

// ==========================================================
// 리스트 화면 공용 상태 (지역 버튼 ↔ 신규 매장 줄이 함께 써요)
// - 고른 버튼: null(전체) | "new"(신규) | 지역 이름("서울" …)
// - 오늘 날짜: 브라우저에서만 계산해요. (빌드한 날이 아니라 보는 날 기준으로 30일)
// ==========================================================

/** 신규 매장: 오픈한 지 이 날짜 수 안 (오픈 당일 포함) */
export const NEW_DAYS = 30;

/** 신규 버튼 값 */
export const NEW_FILTER = "new";

// ----- 고른 버튼 -----

let selected: string | null = null;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function setListFilter(value: string | null) {
  selected = value;
  listeners.forEach((listener) => listener());
}

export const useListFilter = () =>
  useSyncExternalStore(
    subscribe,
    () => selected,
    () => null,
  );

// ----- 오늘 날짜 (한국 시간 "2026-12-22") -----

const koreaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());

/** 서버에서는 null (화면을 그린 뒤 브라우저에서 채워요) */
export const useToday = () =>
  useSyncExternalStore(
    () => () => {},
    koreaToday,
    () => null,
  );

/** 오픈일 → "new"(30일 이내) | "soon"(오픈 예정) | null */
export function openingKind(opened: string | null, today: string): "new" | "soon" | null {
  if (!opened) return null;
  const days = (Date.parse(today) - Date.parse(opened)) / 86_400_000;
  if (Number.isNaN(days)) return null;
  if (days < 0) return "soon";
  return days < NEW_DAYS ? "new" : null;
}
