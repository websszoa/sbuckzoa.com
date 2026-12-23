/**
 * 공간 · 공부 · 주차 · 화장실 · 교통 · 아이 등급 5단계 (data-cafe README 등급표)
 * 데이터의 각 항목 첫 줄에 "공간 적당, 설명"처럼 적는다
 *
 * - name: 데이터 첫 줄에서 찾는 이름 (정규식)
 * - label: 화면에 보여주는 이름
 * - levels: 좋은 등급부터 5단계 · descriptions: 등급마다 설명 (같은 순서)
 * - aliases: 예전 등급표의 이름 → 같은 점수 구간의 새 이름 (아직 바꾸지 않은 매장도 칸이 나오게)
 */
export const GRADES = {
  space: {
    name: "공간",
    label: "공간",
    levels: ["최적", "여유", "적당", "협소", "부족"],
    descriptions: [
      "넓고 쾌적해 언제 가도 여유롭게 머물 수 있는 곳",
      "좌석이 넉넉해 편하게 자리를 고를 수 있는 곳",
      "알맞은 규모로 편하게 머물기 좋은 곳",
      "규모가 작고 좌석 수가 적어 여유롭게 머물기 어려운 곳",
      "앉을 자리가 거의 없어 테이크아웃이 나은 곳",
    ],
    bad: ["협소", "부족"],
    aliases: { 보통: "적당" },
  },
  study: {
    name: "공부(?:하기)?",
    label: "공부·작업",
    levels: ["최적", "적합", "가능", "불편", "부적합"],
    descriptions: [
      "집중해서 공부하거나 장시간 작업하기 좋은 곳",
      "노트북 작업과 공부를 편하게 할 수 있는 곳",
      "가벼운 공부나 짧은 작업을 할 수 있는 곳",
      "혼잡하거나 작업 환경이 아쉬운 곳",
      "공부보다 대화와 휴식에 어울리는 곳",
    ],
    bad: ["불편", "부적합"],
    aliases: { 좋음: "적합", 비추천: "불편" },
  },
  parking: {
    name: "주차",
    label: "주차",
    levels: ["최적", "편리", "가능", "불편", "불가"],
    descriptions: [
      "주말에도 걱정 없이 넉넉하게 주차할 수 있는 곳",
      "전용 주차장이 있어 편하게 주차할 수 있는 곳",
      "주차 공간이 있어 무난하게 이용할 수 있는 곳",
      "공간이 좁거나 인근 주차장을 써야 하는 곳",
      "주차가 거의 안 돼 대중교통이 나은 곳",
    ],
    bad: ["불편", "불가"],
    aliases: { 어려움: "불가", 부적합: "불가" },
  },
  restroom: {
    name: "화장실",
    label: "화장실",
    levels: ["최적", "편리", "무난", "불편", "어려움"],
    descriptions: [
      "매우 깨끗하고 넉넉해 기다릴 일이 없는 곳",
      "깨끗하게 관리돼 편하게 이용할 수 있는 곳",
      "대체로 깔끔해 이용하기에 불편이 없는 곳",
      "청결 상태가 아쉽거나 시설이 부족해 이용하기 불편한 곳",
      "매우 더럽거나 화장실이 없어 이용하기 힘든 곳",
    ],
    bad: ["불편", "어려움"],
    aliases: { 보통: "무난", 부적합: "어려움" },
  },
  transport: {
    name: "교통",
    label: "교통",
    levels: ["최적", "편리", "보통", "불편", "부적합"],
    descriptions: [
      "역·정류장이 가깝고 배차도 잦은 곳",
      "도보 10분 내 정류장이 있어 편한 곳",
      "대중교통으로 무난하게 갈 수 있는 곳",
      "외곽이라 대중교통이 뜸해 자차 방문을 추천하는 곳",
      "대중교통으로는 가기 어려운 곳",
    ],
    bad: ["불편", "부적합"],
    aliases: {},
  },
  children: {
    name: "아이",
    label: "아이들",
    levels: ["최적", "편리", "가능", "불편", "어려움"],
    descriptions: [
      "어린이 편의시설이 잘 갖춰져 아이와 함께 편하게 머물기 좋은 곳",
      "유아용 편의시설이 있어 아이와 함께 이용하기 편리한 곳",
      "아이와 함께 이용할 수 있지만 편의시설은 다소 부족한 곳",
      "공간이 좁거나 편의시설이 부족해 아이와 머물기 불편한 곳",
      "아이 동반 이용이 제한되거나 이용하기 어려운 곳",
    ],
    bad: ["불편", "어려움"],
    aliases: {},
  },
} as const satisfies Record<
  string,
  {
    name: string;
    label: string;
    levels: readonly string[];
    descriptions: readonly string[];
    bad: readonly string[];
    aliases: Record<string, string>;
  }
>;

export type GradeKind = keyof typeof GRADES;

/** 등급 이름 → 새 등급표 이름 (모르는 이름이면 null) */
export function normalizeGrade(kind: GradeKind, word: string): string | null {
  const { levels, aliases } = GRADES[kind];
  if ((levels as readonly string[]).includes(word)) return word;
  return (aliases as Record<string, string>)[word] ?? null;
}

/** 등급 줄 모양: "공간 적당, 설명" (쉼표가 있어야 등급 줄로 본다. "주차 가능" 한 줄은 등급이 아님) */
const gradeLine = (kind: GradeKind) => {
  const { name, levels, aliases } = GRADES[kind];
  const words = [...levels, ...Object.keys(aliases)].join("|");
  return new RegExp(`^${name}\\s*(${words})\\s*,\\s*`);
};

/**
 * 첫 줄에서 등급을 꺼낸다 (없으면 level은 null)
 * - 등급은 칸으로 따로 보여주므로, 첫 줄은 "공간 적당, " 뒤의 설명만 남긴다
 */
export function parseGrade(kind: GradeKind, lines: string[]): { level: string | null; notes: string[] } {
  const [first = "", ...rest] = lines;
  const match = first.match(gradeLine(kind));
  const level = match ? normalizeGrade(kind, match[1]) : null;
  if (!match || !level) return { level: null, notes: lines };
  const note = first.slice(match[0].length);
  return { level, notes: note ? [note, ...rest] : rest };
}

/** 등급 → 점수 (가장 좋은 등급 5점 ~ 가장 나쁜 등급 1점, 모르는 등급이면 null) */
export function gradeScore(kind: GradeKind, level: string): number | null {
  const index = (GRADES[kind].levels as readonly string[]).indexOf(level);
  return index < 0 ? null : GRADES[kind].levels.length - index;
}

/** 스벅 이야기 글에서 등급 섹션의 id ("한눈에 보기"에서 누르면 이 위치로 이동) */
export const gradeSectionId = (kind: GradeKind) => `section-${kind}`;
