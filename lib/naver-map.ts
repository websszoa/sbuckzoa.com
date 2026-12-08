// ==========================================================
// 네이버 지도 스크립트 불러오기
// - 지도 키: .env.local의 NEXT_PUBLIC_NAVER_MAP_CLIENT_ID
// - 스크립트는 한 번만 받아요. 지도 화면에 다시 들어오면 받아 둔 것을 그대로 써요.
// ==========================================================

const NAVER_MAP_CLIENT_ID = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID ?? "";

/** 네이버 지도 스크립트 주소 (app/map/page.tsx에서 미리 받기에도 써요) */
export const NAVER_MAP_SCRIPT = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${NAVER_MAP_CLIENT_ID}`;

/** 미리 연결해 둘 네이버 지도 서버 (스크립트 · 지도 타일) */
export const NAVER_MAP_ORIGINS = ["https://oapi.map.naver.com", "https://nrbe.map.naver.net"];

let loading: Promise<void> | null = null;

/** 스크립트를 불러와요. 이미 받아 뒀으면 바로 끝나요. */
export function loadNaverMaps(): Promise<void> {
  if (typeof naver !== "undefined" && naver.maps) return Promise.resolve();

  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = NAVER_MAP_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null; // 실패하면 다음에 다시 시도할 수 있게
      script.remove();
      reject(new Error("네이버 지도 스크립트를 불러오지 못했어요."));
    };
    document.head.appendChild(script);
  });

  return loading;
}
