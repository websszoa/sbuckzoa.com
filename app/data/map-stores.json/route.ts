import { getMapStores } from "@/lib/stores";

// ==========================================================
// /data/map-stores.json : 지도 화면이 받는 가벼운 매장 데이터
// - 빌드할 때 한 번 만들어 정적 파일로 저장해요. (요청할 때마다 계산하지 않아요)
// - 원본(.data/starbucks.json · 빌드할 때 내려받아요)에서 마커 · 필터에 필요한 항목만 뽑아요.
// - 원본을 고치면 다시 배포해야 반영돼요.
// ==========================================================

export const dynamic = "force-static";

export function GET() {
  return Response.json(getMapStores());
}
