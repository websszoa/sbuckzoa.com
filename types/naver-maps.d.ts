// ==========================================================
// 네이버 지도 API 타입 (지금 쓰는 것만 적어요)
// - 스크립트: https://oapi.map.naver.com/openapi/v3/maps.js
// - 기능을 추가하면 여기에 타입도 추가하세요.
// ==========================================================

declare namespace naver.maps {
  class LatLng {
    constructor(lat: number, lng: number);
  }

  type MapOptions = {
    center: LatLng;
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
  };

  class Map {
    constructor(element: HTMLElement, options: MapOptions);
    destroy(): void;
  }
}
