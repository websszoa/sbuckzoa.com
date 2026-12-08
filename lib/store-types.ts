import {
  AwardIcon,
  CarFrontIcon,
  Coffee,
  LaptopIcon,
  SparklesIcon,
  SquareParkingIcon,
  type LucideIcon,
} from "lucide-react";

import { isMustVisitStore, isStudyStore } from "@/lib/must-visit-stores";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 하단 가운데 리스트 메뉴: 종류 · 문구 · 거르기
// ==========================================================

export type StoreType = "free-parking" | "drive-thru" | "study" | "top-100" | "new";

export type StoreTypeOption = {
  /** null = 가까운 스타벅스 (전체) */
  value: StoreType | null;
  title: string;
  description: string;
  icon: LucideIcon;
};

/** 메뉴 항목 (맨 위는 전체) */
export const STORE_TYPE_OPTIONS: StoreTypeOption[] = [
  { value: null, title: "가까운 스타벅스", description: "내 주변 스타벅스를 모두 보여드려요!", icon: Coffee },
  {
    value: "free-parking",
    title: "주차무료 스타벅스",
    description: "무료 주차 가능한 매장만 모았어요!",
    icon: SquareParkingIcon,
  },
  {
    value: "drive-thru",
    title: "차에서 편하게 커피 한 잔",
    description: "내 주변 DT 매장을 찾아보세요!",
    icon: CarFrontIcon,
  },
  {
    value: "study",
    title: "노트북 하기 좋은 스타벅스",
    description: "공부와 작업에 집중하기 좋은 공간이예요!",
    icon: LaptopIcon,
  },
  {
    value: "top-100",
    title: "한 번쯤 가봐야 할 스타벅스",
    description: "특별한 매력의 103개 매장을 만나보세요!",
    icon: AwardIcon,
  },
  { value: "new", title: "새로 생긴 스타벅스", description: "두 달 이내에 문을 연 매장이에요!", icon: SparklesIcon },
];

/** 고른 항목 정보 (없으면 맨 위 "가까운 스타벅스") */
export const getStoreTypeOption = (value: StoreType | null) =>
  STORE_TYPE_OPTIONS.find((option) => option.value === value) ?? STORE_TYPE_OPTIONS[0];

// ----------------------------------------------------------
// 주차 옵션 (주차무료 스타벅스를 고르면 헤더 아래에 나와요)
// ----------------------------------------------------------

export type ParkingFee = "무료" | "조건부무료" | "유료";
export type ParkingMinSpaces = 5 | 10 | 30 | 50;

export const PARKING_FEES: ParkingFee[] = ["무료", "조건부무료", "유료"];
export const PARKING_MIN_SPACES: ParkingMinSpaces[] = [5, 10, 30, 50];

export type ParkingOptions = {
  fee: ParkingFee;
  minSpaces: ParkingMinSpaces;
  /** 켜면 드라이브스루(DT) 매장만 */
  dtOnly: boolean;
};

export const DEFAULT_PARKING_OPTIONS: ParkingOptions = { fee: "무료", minSpaces: 5, dtOnly: false };

// ----------------------------------------------------------
// 거르기
// ----------------------------------------------------------

/** 새로 생긴 스타벅스 범위 (개월) */
const NEW_STORE_MONTHS = 2;

/** 날짜 → "2026-11-30" (데이터의 opened와 같은 형식) */
export const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** 고른 종류에 맞는 매장만 남겨요 (null = 전체) */
export function filterStoresByType(stores: MapStore[], type: StoreType | null, parking: ParkingOptions): MapStore[] {
  switch (type) {
    case "free-parking":
      return stores.filter(
        (s) =>
          s.parkingFee === parking.fee &&
          s.parkingSpaces !== null &&
          s.parkingSpaces >= parking.minSpaces &&
          (!parking.dtOnly || s.type.includes("DT")),
      );
    case "drive-thru":
      return stores.filter((s) => s.type.includes("DT"));
    case "study":
      return stores.filter(isStudyStore);
    case "top-100":
      return stores.filter(isMustVisitStore);
    case "new": {
      // 오늘부터 2달 전까지 문을 연 매장 (오픈 예정 매장도 포함)
      const since = new Date();
      since.setMonth(since.getMonth() - NEW_STORE_MONTHS);
      const sinceIso = toIsoDate(since);
      return stores.filter((s) => !!s.opened && s.opened >= sinceIso);
    }
    default:
      return stores;
  }
}

// ----------------------------------------------------------
// 목록 창 제목 · 설명
// ----------------------------------------------------------

/** 목록 창 제목 · 설명 (설명이 없으면 목록 창 기본 문구: 가까운 순 / 매장명 순) */
export function getStoreListText(
  type: StoreType | null,
  parking: ParkingOptions,
): { title: string; description?: string } {
  const dt = parking.dtOnly ? " · DT" : "";
  switch (type) {
    case "free-parking":
      return {
        title: `${parking.fee} 주차${parking.dtOnly ? " DT" : ""} 스타벅스`,
        description: `${parking.fee} 주차 · ${parking.minSpaces}대 이상${dt} 가능한 매장만 모았어요`,
      };
    case "drive-thru":
      return { title: "DT 스타벅스", description: "드라이브스루 매장만 모았어요" };
    case "study":
      return { title: "노트북 하기 좋은 스타벅스", description: "공부와 작업에 집중하기 좋은 매장만 모았어요" };
    case "top-100":
      return { title: "한 번쯤 가봐야 할 스타벅스", description: "특별한 매력의 103개 매장을 만나보세요" };
    case "new":
      return { title: "새로 생긴 스타벅스", description: "두 달 이내에 문을 연 매장을 최근 순으로 모았어요" };
    default:
      return { title: "가까운 스타벅스" };
  }
}
