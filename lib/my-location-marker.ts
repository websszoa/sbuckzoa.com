import type { LatLng } from "@/lib/location";

// ==========================================================
// 내 위치 마커 (초록 점 + 퍼지는 물결)
// - 모양은 globals.css의 .my-location-marker
// ==========================================================

/** 내 위치로 이동할 때 확대 레벨 */
const MY_LOCATION_ZOOM = 16;

/** 마커 크기(px) – globals.css의 .my-location-marker와 맞춰요 */
const MARKER_SIZE = 64;

const MARKER_HTML = `
  <div class="my-location-marker" aria-label="내 위치">
    <span class="my-location-marker__pulse"></span>
    <span class="my-location-marker__pulse"></span>
    <span class="my-location-marker__dot"></span>
  </div>
`;

/**
 * 내 위치 마커를 표시하고 그 위치로 부드럽게 이동해요.
 * @returns 마커를 지우는 정리 함수
 */
export function showMyLocation(map: naver.maps.Map, location: LatLng): () => void {
  const position = new naver.maps.LatLng(location.lat, location.lng);

  const marker = new naver.maps.Marker({
    map,
    position,
    zIndex: 1000,
    // 클릭을 받지 않아요: 매장 마커와 겹쳐도 매장을 누를 수 있게
    clickable: false,
    icon: {
      content: MARKER_HTML,
      size: new naver.maps.Size(MARKER_SIZE, MARKER_SIZE),
      anchor: new naver.maps.Point(MARKER_SIZE / 2, MARKER_SIZE / 2),
    },
  });
  // 네이버 지도가 감싸는 바깥 상자까지 클릭이 통과하게
  marker.getElement().style.pointerEvents = "none";

  map.morph(position, MY_LOCATION_ZOOM);

  return () => marker.setMap(null);
}
