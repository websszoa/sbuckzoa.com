// ==========================================================
// 사이트 기본 정보
// - 제목·설명·키워드는 검색 결과와 공유 카드에 그대로 보여요. (app/layout.tsx)
// ==========================================================

export const APP_NAME = "스벅조아";
export const APP_ENG_NAME = "StarbucksZoa";
export const APP_SLOGAN = "전세계 스타벅스 탐방을 위한 완벽한 가이드";

/** 대표 주소: canonical · sitemap · 공유 주소에 쓰여요 (끝에 / 없이) */
export const APP_SITE_URL = "https://sbuckzoa.com";

/** 홈 제목 (검색 결과 제목) */
export const APP_TITLE = `전국 스타벅스 매장 찾기 · 주차 · 영업시간 | ${APP_NAME}`;

/** 검색 결과 설명 (150자 안쪽이 좋아요) */
export const APP_DESCRIPTION =
  "전국 스타벅스 매장을 한눈에! 내 주변 매장부터 주차, 영업시간, 드라이브스루, 공부·노트북 작업 환경까지 확인하고 나에게 딱 맞는 스타벅스를 찾아보세요.";

export const APP_KEYWORDS = [
  "스벅조아",
  "스타벅스",
  "스타벅스 매장",
  "스타벅스 지도",
  "내 주변 스타벅스",
  "스타벅스 주차",
  "스타벅스 드라이브스루",
  "스타벅스 리저브",
  "스타벅스 영업시간",
  "스타벅스 공부",
];

/** 문의 받을 이메일 (문의하기 팝업) */
export const ADMIN_EMAIL = "helpzoa@naver.com";

/** 지도 화면이 받는 가벼운 매장 데이터 (app/data/map-stores.json/route.ts) */
export const MAP_STORES_URL = "/data/map-stores.json";

/** 매장 하나 상세 정보 주소 (app/data/stores/[id]/route.ts) */
export const storeDetailUrl = (id: string) => `/data/stores/${encodeURIComponent(id)}`;

/** 공유(카카오톡·SNS) 대표 이미지 1200×630 → public/icons/og-image.png */
export const APP_OG_IMAGE = "/icons/og-image.png";

/** 구글 태그 매니저 컨테이너 ID (방문 통계 · 광고 태그는 GTM 화면에서 관리해요) */
export const GTM_ID = "GTM-K5SNZQFL";

/** 사이트 주소 붙이기 ("/icons/og-image.png" → "https://sbuckzoa.com/icons/og-image.png" · 이미 전체 주소면 그대로) */
export const absoluteUrl = (src: string) => (/^https?:\/\//.test(src) ? src : `${APP_SITE_URL}${src}`);
