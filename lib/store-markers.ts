import { groupStoresByRegion, type RegionGroup } from "@/lib/regions";
import { distanceKm } from "@/lib/location";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 지도 위 매장 마커 (sbuckzoa-app과 같은 표시 방식)
// - 13레벨 이하: 지역별 매장 수 묶음 (11 이하 시·도, 12~13 시·군·구) → 누르면 한 단계 확대
// - 14레벨 이상: 화면 안 매장만, 가운데에서 가까운 순으로 최대 300개 (이름표 포함)
// - 지도를 움직일 때마다(idle) 다시 그려요. 매장 마커를 누르면 onSelect
// - 아래쪽: 범위 원 + 가운데 점, 원 안의 매장 수
// - 마커 모양: app/globals.css의 .store-marker · .region-cluster
// ==========================================================

/** 매장 마커 크기(px) - .store-marker와 맞춰요 */
const STORE_MARKER_SIZE = 34;
/** 한 번에 그리는 매장 마커 최대 개수 (버벅임 방지) */
const MAX_VISIBLE_STORES = 300;
/** 매장이 이보다 적으면 줌과 관계없이 매장 마커로 보여줘요 */
const REGION_CLUSTER_MIN_STORES = 200;
/** 이 줌 이하에서는 지역별 묶음 (14부터 매장) */
const REGION_MAX_ZOOM = 13;
/** 이 줌 이하에서는 시·도 단위, 12~13은 시·군·구 단위 */
const SIDO_MAX_ZOOM = 11;

/** 매장 마커 아이콘 */
const STORE_ICON = "/icons/starbucks.png";

/** 매장 이름을 HTML에 넣기 전에 특수문자 처리 */
const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch);

const storeMarkerHtml = (name: string) => `
  <div class="store-marker">
    <span class="store-marker__label">${escapeHtml(name)}</span>
    <div class="store-marker__icon"><img src="${STORE_ICON}" alt="" draggable="false" /></div>
  </div>`;

/** 지역 묶음 크기(px): 매장이 많을수록 크게 */
const regionSize = (count: number) => (count >= 200 ? 72 : count >= 50 ? 62 : count >= 10 ? 54 : 46);

const regionMarkerHtml = (group: RegionGroup) => {
  const size = regionSize(group.count);
  return `
  <div class="region-cluster" style="width:${size}px;height:${size}px">
    <strong>${group.count.toLocaleString()}</strong>
    <span>${escapeHtml(group.name)}</span>
  </div>`;
};

/**
 * 매장을 지도에 그려요. 정리 함수를 돌려줘요.
 * (매장 목록이 바뀌면 정리하고 다시 불러요)
 */
export function renderStores(
  map: naver.maps.Map,
  stores: MapStore[],
  onSelect?: (store: MapStore) => void,
): () => void {
  if (!stores.length) return () => {};

  const storeMarkers = new Map<string, naver.maps.Marker>();
  const regionMarkers = new Map<string, naver.maps.Marker>();

  // 지역 묶음은 매장 목록이 바뀔 때만 한 번 계산
  const regionGroups = {
    sido: groupStoresByRegion(stores, "sido"),
    sigungu: groupStoresByRegion(stores, "sigungu"),
  };

  const clear = (markers: Map<string, naver.maps.Marker>) => {
    for (const marker of markers.values()) marker.setMap(null);
    markers.clear();
  };

  // ---------- 지역 묶음 ----------
  const renderRegions = (zoom: number) => {
    clear(storeMarkers);
    const groups = zoom <= SIDO_MAX_ZOOM ? regionGroups.sido : regionGroups.sigungu;
    const nextKeys = new Set(groups.map((g) => g.key));

    // 단계가 바뀌어 없어진 묶음 지우기
    for (const [key, marker] of regionMarkers) {
      if (!nextKeys.has(key)) {
        marker.setMap(null);
        regionMarkers.delete(key);
      }
    }

    for (const group of groups) {
      if (regionMarkers.has(group.key)) continue;
      const size = regionSize(group.count);
      const position = new naver.maps.LatLng(group.lat, group.lng);
      const marker = new naver.maps.Marker({
        map,
        position,
        title: `${group.name} 스타벅스 ${group.count}곳`,
        zIndex: 100 + group.count,
        icon: {
          content: regionMarkerHtml(group),
          size: new naver.maps.Size(size, size),
          anchor: new naver.maps.Point(size / 2, size / 2),
        },
      });
      // 묶음 클릭 → 그 지역으로 확대 (시·도 → 시·군·구, 시·군·구 → 매장)
      naver.maps.Event.addListener(marker, "click", () =>
        map.morph(position, zoom <= SIDO_MAX_ZOOM ? SIDO_MAX_ZOOM + 2 : REGION_MAX_ZOOM + 1),
      );
      regionMarkers.set(group.key, marker);
    }
  };

  // ---------- 매장 마커 ----------
  const render = () => {
    const zoom = map.getZoom();
    if (stores.length >= REGION_CLUSTER_MIN_STORES && zoom <= REGION_MAX_ZOOM) {
      renderRegions(zoom);
      return;
    }
    clear(regionMarkers);

    const bounds = map.getBounds();
    const sw = bounds.getSW();
    const ne = bounds.getNE();
    const center = map.getCenter();

    // 화면 안 매장 → 가운데에서 가까운 순으로 최대 300개
    const visible = stores
      .filter((s) => s.lat >= sw.lat() && s.lat <= ne.lat() && s.lng >= sw.lng() && s.lng <= ne.lng())
      .map((store) => ({ store, d: (store.lat - center.lat()) ** 2 + (store.lng - center.lng()) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, MAX_VISIBLE_STORES)
      .map(({ store }) => store);

    const nextIds = new Set(visible.map((s) => s.id));

    // 화면에서 벗어난 마커 지우기
    for (const [id, marker] of storeMarkers) {
      if (!nextIds.has(id)) {
        marker.setMap(null);
        storeMarkers.delete(id);
      }
    }

    // 새로 보이는 매장 마커 추가
    for (const store of visible) {
      if (storeMarkers.has(store.id)) continue;
      const marker = new naver.maps.Marker({
        map,
        position: new naver.maps.LatLng(store.lat, store.lng),
        title: store.name,
        zIndex: 100,
        icon: {
          content: storeMarkerHtml(store.name),
          size: new naver.maps.Size(STORE_MARKER_SIZE, STORE_MARKER_SIZE),
          anchor: new naver.maps.Point(STORE_MARKER_SIZE / 2, STORE_MARKER_SIZE / 2),
        },
      });
      if (onSelect) naver.maps.Event.addListener(marker, "click", () => onSelect(store));
      storeMarkers.set(store.id, marker);
    }
  };

  render();
  const listener = naver.maps.Event.addListener(map, "idle", render);

  return () => {
    naver.maps.Event.removeListener(listener);
    clear(storeMarkers);
    clear(regionMarkers);
  };
}

/** 고른 매장으로 부드럽게 이동 (지금 레벨이 더 크면 그대로) */
const FOCUS_ZOOM = 17;
export function moveToStore(map: naver.maps.Map, store: Pick<MapStore, "lat" | "lng">) {
  map.morph(new naver.maps.LatLng(store.lat, store.lng), Math.max(map.getZoom(), FOCUS_ZOOM));
}

// ==========================================================
// 범위 원 + 가운데 점
// - 지도 가운데를 따라 움직이고, 16레벨 이상에서만 보여요.
// - 지금은 표시 + 개수 안내만 (매장을 거르지는 않아요)
// ==========================================================

/** 범위 원 · 가운데 점 색 (팝업 · 마커와 같은 초록) */
const RANGE_COLOR = "#1f5a3c";
/** 범위 원 반지름 (km) */
export const RANGE_RADIUS_KM = 1;
/** 이 레벨부터 보여요 */
const RANGE_MIN_ZOOM = 16;
/** 가운데 점 크기(px) */
const CENTER_DOT_SIZE = 5;
const CENTER_DOT_HTML = `<div style="width:${CENTER_DOT_SIZE}px;height:${CENTER_DOT_SIZE}px;border-radius:9999px;background:${RANGE_COLOR};pointer-events:none"></div>`;

/** 지도 가운데에 범위 원과 점을 그려요. 정리 함수를 돌려줘요. */
export function showRangeCircle(map: naver.maps.Map): () => void {
  const isVisibleLevel = () => map.getZoom() >= RANGE_MIN_ZOOM;

  const circle = new naver.maps.Circle({
    map,
    center: map.getCenter(),
    radius: RANGE_RADIUS_KM * 1000,
    fillColor: RANGE_COLOR,
    fillOpacity: 0.06,
    strokeColor: RANGE_COLOR,
    strokeOpacity: 0.35,
    strokeWeight: 2,
    clickable: false,
    visible: isVisibleLevel(),
  });

  const centerDot = new naver.maps.Marker({
    map,
    position: map.getCenter(),
    clickable: false,
    visible: isVisibleLevel(),
    zIndex: 1,
    icon: {
      content: CENTER_DOT_HTML,
      anchor: new naver.maps.Point(CENTER_DOT_SIZE / 2, CENTER_DOT_SIZE / 2),
    },
  });

  const listeners = [
    // 지도를 움직이는 동안 가운데를 따라가요
    naver.maps.Event.addListener(map, "center_changed", () => {
      const center = map.getCenter();
      circle.setCenter(center);
      centerDot.setPosition(center);
    }),
    naver.maps.Event.addListener(map, "zoom_changed", () => {
      const visible = isVisibleLevel();
      circle.setVisible(visible);
      centerDot.setVisible(visible);
    }),
  ];

  return () => {
    naver.maps.Event.removeListener(listeners);
    circle.setMap(null);
    centerDot.setMap(null);
  };
}

/**
 * 지도 이동이 끝날 때마다 범위 원 안의 매장 수를 알려줘요. 정리 함수를 돌려줘요.
 * (원이 안 보이는 레벨이면 null)
 */
export function watchRangeCount(
  map: naver.maps.Map,
  stores: MapStore[],
  onChange: (count: number | null) => void,
): () => void {
  const update = () => {
    if (map.getZoom() < RANGE_MIN_ZOOM) {
      onChange(null);
      return;
    }
    const center = map.getCenter();
    const origin = { lat: center.lat(), lng: center.lng() };
    onChange(stores.filter((store) => distanceKm(origin, store) <= RANGE_RADIUS_KM).length);
  };

  update();
  const listener = naver.maps.Event.addListener(map, "idle", update);
  return () => naver.maps.Event.removeListener(listener);
}
