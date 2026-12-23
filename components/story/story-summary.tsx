import { Armchair, Baby, Laptop, Route, Sparkles, SquareParking, Toilet, type LucideIcon } from "lucide-react";
import { cn } from "cn";

import { GradeInfoButton } from "@/components/dialog/dialog-grades";
import { cleanLines, MapLinks } from "@/components/drawer/store-info";
import { STORY_PAPER } from "@/components/story/story-card";
import { GRADES, gradeScore, gradeSectionId, parseGrade } from "@/lib/grades";
import { getParkingLevel } from "@/lib/parking-level";
import { parseStudy } from "@/lib/study-level";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 글 오른쪽 "한눈에 보기" (PC에서만 · 스크롤해도 따라와요)
// - 등급 6줄 (공간 · 공부 · 주차 · 화장실 · 아이들 · 교통) – 글에 등급이 적힌 것만
//   · 항목마다 5점 (가장 좋은 등급 5점 ~ 가장 나쁜 등급 1점) → 제목 옆에 30점 만점 총점
//   · 누르면 왼쪽 글의 해당 섹션으로 이동
// - 네이버/카카오 지도 바로가기 (각 회사 색) · 영업시간 · 오픈은 왼쪽 매장 정보에 있어요
// ==========================================================

/** "한눈에 보기" 항목 (순서대로 한 줄씩) */
const SUMMARY_KINDS = ["space", "study", "parking", "restroom", "children", "transport"] as const;
type SummaryKind = (typeof SUMMARY_KINDS)[number];

/** 항목 이름 + 아이콘 (아이콘은 왼쪽 글의 섹션과 같아요) */
const GRADE_LABELS: Record<SummaryKind, { label: string; icon: LucideIcon }> = {
  space: { label: "공간", icon: Armchair },
  study: { label: "공부", icon: Laptop },
  parking: { label: "주차", icon: SquareParking },
  restroom: { label: "화장실", icon: Toilet },
  children: { label: "아이들", icon: Baby },
  transport: { label: "교통", icon: Route },
};

/** 한 항목 만점 (6개 × 5점 = 30점) */
const POINTS_PER_ITEM = 5;

/** 매장 글에서 등급 꺼내기 → 5점 만점 점수 (등급이 없는 항목은 빼요) */
function getGrades(store: Store): { kind: SummaryKind; level: string; points: number }[] {
  const levels: Record<SummaryKind, string | null> = {
    space: parseGrade("space", store.space).level,
    study: parseStudy(store.study).level,
    parking: store.parking ? getParkingLevel(store.parking) : null,
    restroom: parseGrade("restroom", store.restroom).level,
    children: parseGrade("children", store.children).level,
    transport: store.directions ? parseGrade("transport", cleanLines(store.directions)).level : null,
  };
  return SUMMARY_KINDS.flatMap((kind) => {
    const level = levels[kind];
    const points = level ? gradeScore(kind, level) : null; // 5 ~ 1
    return level && points ? [{ kind, level, points }] : [];
  });
}

export function StorySummary({ store, className }: { store: Store; className?: string }) {
  const grades = getGrades(store);
  const total = grades.reduce((sum, { points }) => sum + points, 0);

  return (
    <section aria-labelledby="story-summary-title" className={cn(STORY_PAPER, "rounded-3xl p-5", className)}>
      <h2 id="story-summary-title" className="barunpen-bold flex items-center gap-2 text-lg">
        <span className="grid size-8 place-items-center rounded-full bg-brand text-sprout">
          <Sparkles className="size-4" strokeWidth={2.2} />
        </span>
        한눈에 보기
        {/* 총점 (30점 만점 · 등급이 빠진 항목이 있으면 그만큼 만점도 줄어요) */}
        {grades.length > 0 && (
          <span className="ml-auto flex items-center gap-1 text-sm">
            <span>
              <span className="text-brand">{total}</span>
              <span className="barunpen-regular text-forest-dark/50"> / {grades.length * POINTS_PER_ITEM}점</span>
            </span>
            {/* ⓘ 누르면 등급 기준표 팝업 */}
            <GradeInfoButton />
          </span>
        )}
      </h2>

      {/* ===== 등급 (한 줄씩 · 좋은 등급은 초록, 나쁜 등급은 밤색) ===== */}
      {grades.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {grades.map(({ kind, level, points }) => {
            const bad = (GRADES[kind].bad as readonly string[]).includes(level);
            const { label, icon: Icon } = GRADE_LABELS[kind];
            const row = (
              <>
                <span className="barunpen-regular flex items-center gap-1.5 text-[13px] text-forest-dark/70">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-brand-light" />
                  {label}
                </span>
                {/* 점수 → 등급 순서 (등급 칩이 오른쪽 끝에 붙어요) */}
                <span className="flex items-center gap-2">
                  <span className="barunpen-bold text-right text-[13px] text-forest-dark tabular-nums">{points}점</span>
                  <span
                    className={cn(
                      "barunpen-bold rounded-full px-2 py-0.5 text-[12px] text-white",
                      bad ? "bg-bean" : "bg-brand",
                    )}
                  >
                    {level}
                  </span>
                </span>
              </>
            );
            return (
              <li key={kind}>
                {/* 누르면 왼쪽 글의 해당 섹션으로 이동 */}
                <a
                  href={`#${gradeSectionId(kind)}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 transition-colors hover:bg-mint-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                >
                  {row}
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {/* ===== 지도 바로가기 ===== */}
      <div className="mt-4">
        <MapLinks store={store} brand />
      </div>
    </section>
  );
}
