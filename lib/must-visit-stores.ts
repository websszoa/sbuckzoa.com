import type { MapStore } from "@/lib/stores";

/** 「103 STARBUCKS STORES (2026)」에 소개된 매장 */
export const MUST_VISIT_STORE_NAMES = [
  "여의도한강공원점",
  "아산탕정DT점",
  "제주서귀포토평DT점",
  "서여주IC DT점",
  "전주에코DT점",
  "익산동산DT점",
  "명지강변DT점",
  "안동법원DT점",
  "통영북신DT점",
  "김해금관대로DT점",
  "동교점",
  "가나아트파크점",
  "더제주송당파크R점",
  "가산퍼블릭점",
  "밀락더마켓점",
  "대구월드컵대로DT점",
  "더춘천의암호R점",
  "인천공항T1에어4F점",
  "세종예술의전당점",
  "코엑스별마당점",
  "광화문점",
  "해운대동백점",
  "양산통도사점",
  "용인처인휴게소점",
  "북촌로점",
  "네이버1784점",
  "기장임랑원점",
  "김포애기봉생태공원점",
  "익산부송점",
  "제주한담해변DT점",
  "광주지산유원지입구점",
  "장충라운지R점",
  "대구종로고택점",
  "경동1960점",
  "광장마켓점",
  "충남부여DT점",
  "경주대릉원점",
  "수원화성행궁점",
  "신촌로점",
  "인천강화DT점",
  "나주혁신DT점",
  "더여수돌산DT점",
  "뚝섬한강공원점",
  "제주중문점",
  "제주금악DT점",
  "남양주삼패점",
  "순천왕지DT점",
  "제주함덕해변점",
  "제주서해안로DT점",
  "이천마장DT점",
  "평택안중서동대로DT점",
  "석촌호수점",
  "더북한강R점",
  "이대점",
  "스타필드수원6F점",
  "창원NC파크R점",
  "용인에버랜드점",
  "영랑호리조트점",
  "구리갈매DT점",
  "SSG랜더스필드점",
  "인스파이어리조트점",
  "여주자유CC점",
  "리저브도산점",
  "리저브광화문점",
  "제주신화월드R점",
  "청담스타R점",
  "별다방점",
  "그랜드조선 부산점",
  "파미에파크R점",
  "센터필드R점",
  "대구앞산스카이타운점",
  "삼락강변DT점",
  "더양평DT점",
  "강릉주문진점",
  "망원한강공원점",
  "대전용운점",
  "여주남한강DT점",
  "화성보통저수지점",
  "진관DT점",
  "서울안토점",
  "리버사이드대성리DT점",
  "물왕호수점",
  "목포해안로점",
  "서울타워점",
  "광교SK뷰레이크41F점",
  "해운대 엑스더스카이점",
  "춘천구봉산R점",
  "리버사이드팔당DT점",
  "용인양지IC DT점",
  "세종금강DT점",
  "화명강변DT점",
  "광주신창강변DT점",
  "울산주전비치점",
  "더북한산점",
  "진해경화역DT점",
  "공주동학사DT점",
  "대부도DT점",
  "대천해수욕장점",
  "용인고기동유원지점",
  "충주호암DT점",
  "광릉수목원점",
  "설악쏘라노점",
  "평창DT점",
] as const;

// 스타벅스 공식 포커스 존 도입 매장
export const STUDY_VERIFIED_STORE_NAMES = [
  "신림녹두거리점",
  "송파방이점",
  "일산후곡점",
  "광교상현역점",
  "세종대점",
  "한양대에리카점",
] as const;

// 방문 후기 기반 공부·작업 추천 후보
export const STUDY_CANDIDATE_STORE_NAMES = [
  "신금호역점",
  "산본역점",
  "영등포시장역점",
  "숭실대입구역점",
  "연희DT점",
  "방배로점",
  "판교아브뉴프랑R점",
  "광주상무시민로점",
  "파주야당DT점",
  "고양원당역점",
] as const;

const normalizeStoreName = (name: string) =>
  name.replace(/\s+/g, "").replace(/점$/, "").toLocaleUpperCase("ko-KR");

const MUST_VISIT_STORE_NAME_SET = new Set(
  [
    ...MUST_VISIT_STORE_NAMES,
    // PDF의 통합 표기를 현재 데이터의 대표 층 매장에 연결
    "SSG랜더스필드1F",
    // 서울타워점 → 2026.11.27 "더남산서울타워"로 새로 문을 엶 (남산공원길 105, N서울타워)
    "더남산서울타워",
  ].map(normalizeStoreName),
);

const STUDY_STORE_NAME_SET = new Set(
  [
    ...STUDY_VERIFIED_STORE_NAMES,
    ...STUDY_CANDIDATE_STORE_NAMES,
    // 현재 매장 데이터에서 변경된 이름
    "송파방이DT",
  ].map(normalizeStoreName),
);

export function isMustVisitStore(store: Pick<MapStore, "name">) {
  return MUST_VISIT_STORE_NAME_SET.has(normalizeStoreName(store.name));
}

export function isStudyStore(store: Pick<MapStore, "name">) {
  return STUDY_STORE_NAME_SET.has(normalizeStoreName(store.name));
}
