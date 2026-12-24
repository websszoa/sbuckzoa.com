// ==========================================================
// 스타벅스 공식 정보 → 매장 원본 한 줄 (lib/stores.ts의 toStore가 읽는 형식)
// - 원본: .data/starbucks.json (scripts/sync-data.mjs가 data-starbucks에서 16개 지역을 합쳐요)
//   · location/{지역}/latest.json : 영업 중 매장 목록 (오픈일 · 좌표 · 테마 코드)
//   · details/{지역}/latest.json  : 매장 상세 (소개 · 찾아가는 길 · 주차 · 사진 · 서비스)
// - 테마 코드 · 서비스 이름 · 뷰 찾기는 data-starbucks/starbucks-stores.py와 같은 규칙이에요.
// ==========================================================

/** 공식 정보 한 줄 (위치 목록 + 상세를 합친 것) */
export type OfficialStore = {
  code: string;
  name: string;
  address?: string;
  latitude?: string;
  longitude?: string;
  /** 오픈일 "2019-06-13" (위치 목록에만 있어요) */
  open_dt?: string;
  theme_codes?: string[];
  description?: string;
  directions?: string;
  phone?: string;
  /** 주차 안내 원문 ("1.주차가능\n2.주차위치-매장 후면\n3.주차가능대수-10대 이상 ...") */
  parking?: string;
  images?: string[];
};

// ----------------------------------------------------------
// 테마 코드
// ----------------------------------------------------------

/** 매장 유형 (스타벅스 매장 찾기의 '타입' 필터) */
const TYPE_CODES: Record<string, string> = { T01: "DT", T03: "리저브", T27: "워크스루", T12: "커뮤니티스토어" };

/** 편의 서비스 · 위치 (블론드 · 피지오는 거의 모든 매장에 있어서 뺐어요) */
const SERVICE_CODES: Record<string, string> = {
  T22: "나이트로콜드브루",
  T21: "현금없는매장",
  T10: "외화결제",
  T36: "위생등급인증",
  T43: "딜리버스",
  T48: "에코매장",
  Z9999: "21시이후영업",
  T64: "패스트서브",
  T66: "패스트서브",
  P02: "펫존",
  WHCROAD: "장애인편의시설",
  P90: "공기청정기",
  P01: "전기차충전",
  P40: "입점",
  P10: "공항",
  P50: "해안가",
  P20: "대학가",
  P60: "터미널·기차역",
  P30: "리조트",
  P70: "병원",
  P80: "지하철인접",
};

/** 코드 → 이름 (적힌 순서대로 · 같은 이름은 한 번만) */
const labelsOf = (map: Record<string, string>, codes: Set<string>) => [
  ...new Set(Object.entries(map).flatMap(([code, label]) => (codes.has(code) ? [label] : []))),
];

// ----------------------------------------------------------
// 주차 안내 원문 → 항목
// ----------------------------------------------------------

/** "3.주차가능대수-10대 이상" → ["주차가능대수", "10대 이상"] */
const PARKING_LINE = /^\s*\d+\s*[.)]\s*([^:\-–]+?)\s*[:\-–]\s*(.*)$/;

/** 주차 조건 문구 → 요금 ("무료" | "조건부무료" | "유료") */
function parkingFee(condition: string | null) {
  if (!condition) return null;
  const text = condition.replace(/\s/g, "");
  if (/^(무료|무료주차|무료이용가능|주차무료)$/.test(text)) return "무료";
  if (text.includes("무료")) return "조건부무료";
  if (text.includes("유료")) return "유료";
  // "1만원 이상 구매 시 2시간"처럼 무료라는 말 없이 지원 시간만 적은 곳
  if (/구매|영수증|이용/.test(text) && /\d+(시간|분)/.test(text)) return "조건부무료";
  if (/\d+원/.test(text)) return "유료";
  return null;
}

function parseParking(raw: string | undefined) {
  const text = raw?.trim();
  if (!text) return null;

  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const labeled = lines.map((line) => line.match(PARKING_LINE)).filter((m): m is RegExpMatchArray => m !== null);
  /** 항목 이름에 이 글자가 들어간 첫 값 */
  const pick = (pattern: RegExp) =>
    labeled.find(([, label]) => pattern.test(label.replace(/\s/g, "")))?.[2].trim() || null;

  const location = pick(/위치/);
  const spaces = pick(/대수/);
  const condition = pick(/조건/);
  const payment = pick(/정산/);
  const note = pick(/특이|기타|비고/);
  // 조건 항목이 없으면 항목 없이 쓴 글 전체에서 찾아요 ("1만원 이상 구매 시 1시간 무료")
  const fee = parkingFee(condition ?? (labeled.length === 0 ? text : null));

  // 첫 줄 "1.주차가능 (주말 불가)" / "주차 불가" (항목이 따로 적혀 있으면 주차 가능으로 봐요)
  const first = lines[0].replace(/^\d+\s*[.)]\s*/, "").replace(/\s/g, "");
  const available = /^주차가능/.test(first)
    ? "주차가능"
    : /^주차불가|불가능$/.test(first)
      ? "주차불가능"
      : /가능/.test(first) || spaces || fee
        ? "주차가능"
        : /불가/.test(first)
          ? "주차불가능"
          : null;

  return {
    available,
    fee: available === "주차불가능" ? null : fee,
    location,
    spaces,
    // 무료 조건은 조건부 무료일 때만 ("2시간 무료" 같은 문구)
    condition: fee === "조건부무료" ? condition : null,
    method: null,
    payment,
    // 조건부 무료가 아닌 곳의 조건 문구("유료(1시간 4,000원)")와 특이 사항은 안내로 보여줘요
    memo:
      [fee !== "조건부무료" && condition && !/^(무료|유료)$/.test(condition) ? condition : null, note]
        .filter(Boolean)
        .join(" / ") || null,
    raw: text,
  };
}

// ----------------------------------------------------------
// 뷰 (소개 · 찾아가는 길에서 "바다가 보이는" 같은 문장을 찾아요)
// ----------------------------------------------------------

const VIEW_KEYWORDS: [string, RegExp][] = [
  ["바다", /바다|오션|해변|해수욕장|해안|비치|수평선|부산항|앞바다|바닷/],
  ["강", /한강|금강|남한강|북한강|낙동강|영산강|수영강|섬진강|강변|강\s*뷰/],
  ["호수", /호수|저수지/],
  ["산", /한라산|남산|산\s*뷰|산세|산자락|구봉산|앞산/],
  ["시티", /시티\s*뷰|야경|스카이라인|도심\s*전망|최고층|서울타워|83타워|불꽃/],
];
/** 경치를 말하는 문장인지 */
const VIEW_CONTEXT =
  /뷰|view|보이|바라|감상|한눈|한 눈|펼쳐|전망|조망|눈앞|눈 앞|창밖|품은|경치|풍경|내려다|즐기|즐길|즐겨|만끽|담으|담아|함께하|어우러/;
/** 지명 · 상호에 들어간 단어는 뷰가 아니에요 */
const VIEW_FALSE = /오션시티|한강신도시|한강로|비치타운|해안로|강변역|강변북로/g;

function detectView(text: string, name: string) {
  // "스타벅스 강변점"처럼 매장 이름에 들어간 단어는 빼요
  const body = text.replaceAll(
    new RegExp(`${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*(점|DT|입니다)`, "g"),
    " ",
  );
  const found: string[] = [];
  for (const sentence of body.split(/[.!?\n~]|(?<=니다)\s|(?<=세요)\s/)) {
    if (!VIEW_CONTEXT.test(sentence)) continue;
    const cleaned = sentence.replace(VIEW_FALSE, " ");
    for (const [label, pattern] of VIEW_KEYWORDS)
      if (!found.includes(label) && pattern.test(cleaned)) found.push(label);
  }
  return found;
}

// ----------------------------------------------------------
// 내보내기
// ----------------------------------------------------------

/** 공식 정보 한 줄 → 매장 원본 한 줄 (좌표가 없으면 null) */
export function fromOfficial(s: OfficialStore) {
  const lat = Number(s.latitude);
  const lng = Number(s.longitude);
  if (!s.code || !s.name || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const codes = new Set(s.theme_codes ?? []);
  const description = s.description?.trim() ?? "";
  const directions = s.directions?.trim() ?? "";

  return {
    id: s.code,
    name: s.name,
    address: s.address?.trim() ?? "",
    lat,
    lng,
    type: labelsOf(TYPE_CODES, codes),
    description,
    directions,
    opened: s.open_dt || null,
    view: detectView(`${description}\n${directions}`, s.name),
    smoking: "금지",
    pet: codes.has("P02") || /펫\s*프렌들리|반려\s*동물과|펫과\s*함께/.test(description) ? "펫존" : "금지",
    phone: s.phone?.trim() || null,
    services: labelsOf(SERVICE_CODES, codes),
    parking: parseParking(s.parking),
    images: [...new Set(s.images ?? [])],
  };
}
