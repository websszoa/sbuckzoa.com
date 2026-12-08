// ==========================================================
// 내 위치 (브라우저 위치 API + 브라우저 저장소)
// - 위치는 서버로 보내지 않고 이 브라우저(localStorage)에만 저장해요.
// - 계속 추적하지 않고, 버튼을 누를 때 한 번만 가져와요.
// ==========================================================

export type LatLng = { lat: number; lng: number };

/** 브라우저 저장소 키 */
const STORAGE_KEY = "my-location";

/** 사용자가 위치 권한을 거부했을 때 */
export class LocationDeniedError extends Error {
  constructor() {
    super("위치 권한이 꺼져 있어요. 설정에서 위치 권한을 허용해 주세요.");
    this.name = "LocationDeniedError";
  }
}

/** 현재 위치를 한 번 가져와요. (https 또는 localhost에서만 동작) */
export function requestMyLocation(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator) || !window.isSecureContext) {
      reject(new Error("이 브라우저에서는 위치를 가져올 수 없어요."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      (error) =>
        reject(error.code === error.PERMISSION_DENIED ? new LocationDeniedError() : new Error(error.message)),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  });
}

/** 마지막으로 설정한 내 위치 저장 (실패해도 위치 찾기는 성공으로 둬요) */
export function saveMyLocation(location: LatLng) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(location));
  } catch {
    // 저장 공간을 쓸 수 없는 환경 (사생활 보호 모드 등)
  }
}

/** 저장된 내 위치 불러오기 (없거나 잘못된 값이면 null) */
export function loadMyLocation(): LatLng | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as LatLng).lat === "number" &&
      typeof (parsed as LatLng).lng === "number"
    ) {
      return parsed as LatLng;
    }
    return null;
  } catch {
    return null;
  }
}

/** 사용자에게 보여줄 에러 메시지 */
export function getLocationErrorMessage(error: unknown): string {
  if (error instanceof LocationDeniedError) return error.message;
  return "위치를 가져오지 못했어요. 잠시 후 다시 시도해 주세요.";
}

/** 두 좌표 사이 거리 (km, 직선거리) */
export function distanceKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** 거리 표시: 1km 미만은 m, 그 이상은 소수 첫째 자리 km */
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
}
