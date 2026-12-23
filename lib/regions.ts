import type { MapStore } from "@/lib/stores";

/** 시·도 이름 → 짧은 이름 */
const SIDO_SHORT: Record<string, string> = {
  서울특별시: "서울",
  부산광역시: "부산",
  대구광역시: "대구",
  인천광역시: "인천",
  광주광역시: "광주",
  대전광역시: "대전",
  울산광역시: "울산",
  세종특별자치시: "세종",
  경기도: "경기",
  강원특별자치도: "강원",
  강원도: "강원",
  충청북도: "충북",
  충청남도: "충남",
  전북특별자치도: "전북",
  전라북도: "전북",
  전라남도: "전남",
  전남광주통합특별시: "광주·전남",
  경상북도: "경북",
  경상남도: "경남",
  제주특별자치도: "제주",
};

export type RegionLevel = "sido" | "sigungu";

/**
 * 시·도 묶음 위치 고정값 (매장 평균 좌표가 다른 지역과 겹치는 곳만)
 * - 경기도: 서울을 둘러싸고 있어 평균이 서울 근처가 됨 → 경기 안쪽(광주·이천 부근)에 표시
 */
const SIDO_POSITION: Record<string, { lat: number; lng: number }> = {
  경기도: { lat: 37.35, lng: 127.45 },
};

/** 지역별 묶음: 이름, 매장 수, 표시 위치(매장 좌표 평균) */
export type RegionGroup = {
  key: string;
  name: string;
  count: number;
  lat: number;
  lng: number;
};

/** 주소 → 시·도 / 시·군·구 ("서울특별시 중구 ..." → 서울 / 중구, 세종처럼 시·군·구가 없으면 null) */
function parseRegion(address: string) {
  const [sido = "", second = ""] = address.trim().split(/\s+/);
  return {
    sido,
    sidoShort: SIDO_SHORT[sido] ?? sido.slice(0, 2),
    sigungu: /(시|군|구)$/.test(second) ? second : null,
  };
}

/** 주소 → 짧은 시·도 이름 ("서울특별시 중구 ..." → "서울") – 리스트 화면 지역 선택 */
export const shortSido = (address: string) => parseRegion(address).sidoShort;

/** 매장을 지역별로 묶어 개수와 평균 좌표를 구합니다. */
export function groupStoresByRegion(
  stores: Pick<MapStore, "address" | "lat" | "lng">[],
  level: RegionLevel,
): RegionGroup[] {
  const groups = new Map<
    string,
    { name: string; count: number; lat: number; lng: number }
  >();

  for (const store of stores) {
    const { sido, sidoShort, sigungu } = parseRegion(store.address);
    // 시·군·구가 없는 곳(세종 등)은 시·도로 묶음
    const key = level === "sigungu" && sigungu ? `${sido} ${sigungu}` : sido;
    const name = level === "sigungu" && sigungu ? sigungu : sidoShort;

    const group = groups.get(key) ?? { name, count: 0, lat: 0, lng: 0 };
    group.count += 1;
    group.lat += store.lat;
    group.lng += store.lng;
    groups.set(key, group);
  }

  return [...groups].map(([key, g]) => {
    const fixed = level === "sido" ? SIDO_POSITION[key] : undefined;
    return {
      key: `${level}:${key}`,
      name: g.name,
      count: g.count,
      lat: fixed?.lat ?? g.lat / g.count,
      lng: fixed?.lng ?? g.lng / g.count,
    };
  });
}
