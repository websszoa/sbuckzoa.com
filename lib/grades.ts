/**
 * 공간 · 공부 · 주차 · 화장실 · 교통 등급 5단계 (README 등급표)
 * 데이터의 각 항목 첫 줄에 "공간 적당, 설명"처럼 적는다
 *
 * aliases: 예전 등급표의 이름 → 같은 점수 구간의 새 이름 (아직 바꾸지 않은 매장도 칸이 나오게)
 */
export const GRADES = {
  space: {
    name: "공간",
    levels: ["최적", "여유", "적당", "협소", "부족"],
    bad: ["협소", "부족"],
    aliases: { 보통: "적당" },
  },
  study: {
    name: "공부(?:하기)?",
    levels: ["최적", "적합", "가능", "불편", "부적합"],
    bad: ["불편", "부적합"],
    aliases: { 좋음: "적합", 비추천: "불편" },
  },
  parking: {
    name: "주차",
    levels: ["최적", "편리", "가능", "불편", "어려움"],
    bad: ["불편", "어려움"],
    aliases: { 부적합: "어려움" },
  },
  restroom: {
    name: "화장실",
    levels: ["최적", "편리", "무난", "불편", "어려움"],
    bad: ["불편", "어려움"],
    aliases: { 보통: "무난", 부적합: "어려움" },
  },
  transport: {
    name: "교통",
    levels: ["최적", "편리", "보통", "불편", "부적합"],
    bad: ["불편", "부적합"],
    aliases: {},
  },
} as const satisfies Record<
  string,
  {
    name: string;
    levels: readonly string[];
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
