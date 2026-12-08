import { GRADES, parseGrade } from "@/lib/grades";

/** 공부 등급 5단계 (README 등급표): 최적 · 적합 · 가능 · 불편 · 부적합 */
export const STUDY_LEVELS = GRADES.study.levels;

export type StudyLevel = (typeof STUDY_LEVELS)[number];

/** 등급 줄 없이 적힌 첫 줄에서 등급 찾기. "비추천"에 "추천"이 들어 있어서 나쁜 등급부터 본다 */
const LEVEL_WORDS: [RegExp, StudyLevel][] = [
  [/부적합/, "부적합"],
  [/비추천|불편/, "불편"],
  [/최적/, "최적"],
  [/적합|좋음|좋은|추천/, "적합"],
  [/보통/, "가능"],
];

/**
 * 공부 문구의 첫 줄에서 등급을 꺼낸다. 등급을 알 수 없으면 level은 null
 * - "공부 적합, 설명" 같은 등급 줄이면 등급은 칸으로 보여주고 설명만 남긴다
 */
export function parseStudy(lines: string[]): {
  level: StudyLevel | null;
  notes: string[];
} {
  const graded = parseGrade("study", lines);
  if (graded.level)
    return { level: graded.level as StudyLevel, notes: graded.notes };

  const [first = "", ...rest] = lines;
  const level = LEVEL_WORDS.find(([word]) => word.test(first))?.[1] ?? null;
  // 예전 형식은 "추천"·"보통"·"비추천" 한 단어라 등급 표시만으로 충분하다
  const isWordOnly = level !== null && /^(추천|보통|비추천)$/.test(first);
  return { level, notes: isWordOnly ? rest : lines };
}
