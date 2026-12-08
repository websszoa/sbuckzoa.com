import { GRADES } from "@/lib/grades";
import type { StoreParking } from "@/lib/stores";

/**
 * 주차 등급 5단계 (README 등급표: 최적 · 편리 · 가능 · 불편 · 어려움)
 * - 데이터 첫 줄에 "주차 편리, 설명"처럼 적었으면 그 등급을 쓴다
 * - 없으면 요금 + 주차 대수로 계산한다
 *
 * |            | 30대 이상 | 10~29대 | 10대 미만 | 대수 모름 |
 * | ---------- | --------- | ------- | --------- | --------- |
 * | 무료       | 최적      | 편리    | 가능      | 편리      |
 * | 조건부무료 | 편리      | 가능    | 불편      | 가능      |
 * | 유료       | 불편      | 불편    | 불편      | 불편      |
 * | 요금 모름  | 가능      | 가능    | 불편      | 표시 안 함 |
 *
 * 주차할 수 없는 매장은 "어려움"
 */
export const PARKING_LEVELS = GRADES.parking.levels;

export type ParkingLevel = (typeof PARKING_LEVELS)[number];

/** 주차장이 넓다 / 좁다고 보는 기준 (대) */
const MANY_SPACES = 30;
const FEW_SPACES = 10;

/** "약 35대" 같은 문구에서 숫자만 꺼낸다. 없으면 null */
export function getParkingSpaces(parking: StoreParking | null) {
  const match = parking?.spaces?.match(/\d[\d,]*/);
  return match ? Number(match[0].replaceAll(",", "")) : null;
}

/** 주차 등급. 정보가 부족하면 null */
export function getParkingLevel(parking: StoreParking): ParkingLevel | null {
  // 데이터에 직접 적은 등급("주차 편리, 설명")이 있으면 그대로 쓴다
  if (parking.level) return parking.level;
  if (parking.available === "주차불가능") return "어려움";
  if (parking.available !== "주차가능") return null;

  const spaces = getParkingSpaces(parking);
  const many = spaces !== null && spaces >= MANY_SPACES;
  const few = spaces !== null && spaces < FEW_SPACES;

  switch (parking.fee) {
    case "무료":
      return many ? "최적" : few ? "가능" : "편리";
    case "조건부무료":
      return many ? "편리" : few ? "불편" : "가능";
    case "유료":
      return "불편";
    default:
      if (spaces === null) return null;
      return few ? "불편" : "가능";
  }
}
