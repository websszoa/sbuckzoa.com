// ==========================================================
// 네이버 지도 API 타입 (지금 쓰는 것만 적어요)
// - 스크립트: https://oapi.map.naver.com/openapi/v3/maps.js
// - 기능을 추가하면 여기에 타입도 추가하세요.
// ==========================================================

declare namespace naver.maps {
  class LatLng {
    constructor(lat: number, lng: number);
    lat(): number;
    lng(): number;
  }

  class LatLngBounds {
    /** 남서쪽 끝 */
    getSW(): LatLng;
    /** 북동쪽 끝 */
    getNE(): LatLng;
  }

  class Size {
    constructor(width: number, height: number);
  }

  class Point {
    constructor(x: number, y: number);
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
    getZoom(): number;
    /** effect: true면 부드럽게 확대·축소 */
    setZoom(zoom: number, effect?: boolean): void;
    getCenter(): LatLng;
    getBounds(): LatLngBounds;
    /** 부드럽게 이동 (+ 확대) */
    morph(position: LatLng, zoom?: number): void;
  }

  /** 마커 모양: HTML 문자열 + 크기 + 기준점 */
  type HtmlIcon = {
    content: string;
    size?: Size;
    anchor: Point;
  };

  type MarkerOptions = {
    map: Map;
    position: LatLng;
    title?: string;
    zIndex?: number;
    /** false면 클릭을 받지 않아요 */
    clickable?: boolean;
    visible?: boolean;
    icon?: HtmlIcon;
  };

  class Marker {
    constructor(options: MarkerOptions);
    setMap(map: Map | null): void;
    /** 마커를 감싸는 HTML 요소 */
    getElement(): HTMLElement;
    setPosition(position: LatLng): void;
    setVisible(visible: boolean): void;
  }

  /** 원 (반지름은 미터) */
  type CircleOptions = {
    map: Map;
    center: LatLng;
    radius: number;
    fillColor?: string;
    fillOpacity?: number;
    strokeColor?: string;
    strokeOpacity?: number;
    strokeWeight?: number;
    clickable?: boolean;
    visible?: boolean;
  };

  class Circle {
    constructor(options: CircleOptions);
    setCenter(center: LatLng): void;
    setVisible(visible: boolean): void;
    setMap(map: Map | null): void;
  }

  /** 이벤트 연결 (removeListener로 해제) */
  type MapEventListener = object;

  namespace Event {
    function addListener(target: Map | Marker | Circle, eventName: string, listener: () => void): MapEventListener;
    function removeListener(listener: MapEventListener | MapEventListener[]): void;
  }
}
