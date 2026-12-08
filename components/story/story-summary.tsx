import { CalendarDays, Clock, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "cn";

import { cleanLines, HoursList, MapLinks } from "@/components/drawer/store-info";
import { STORY_PAPER } from "@/components/story/story-card";
import { GRADES, gradeScore, gradeSectionId, parseGrade, type GradeKind } from "@/lib/grades";
import { getParkingLevel } from "@/lib/parking-level";
import { formatOpened } from "@/lib/stories";
import { parseStudy } from "@/lib/study-level";
import type { Store } from "@/lib/stores";

// ==========================================================
// 스벅 이야기 글 오른쪽 "한눈에 보기" (PC에서만 · 스크롤해도 따라와요)
// - 등급 요약 칩 (공간 · 공부 · 주차 · 화장실 · 교통) – 글에 등급이 적힌 것만
//   · 등급마다 점수 (가장 좋은 등급 5점 ~ 가장 나쁜 등급 1점), 제목 옆에 총점
//   · 칩을 누르면 왼쪽 글의 해당 섹션으로 이동
// - 영업시간 · 오픈일 · 네이버/카카오 지도 바로가기
// ==========================================================

/** 등급 칩 이름 */
const GRADE_LABELS: Record<GradeKind, string> = {
  space: "공간",
  study: "공부",
  parking: "주차",
  restroom: "화장실",
  transport: "교통",
};

/** 매장 글에서 등급 꺼내기 (등급이 없으면 null) */
function getGrades(store: Store): { kind: GradeKind; level: string; score: number }[] {
  const levels: Record<GradeKind, string | null> = {
    space: parseGrade("space", store.space).level,
    study: parseStudy(store.study).level,
    parking: store.parking ? getParkingLevel(store.parking) : null,
    restroom: parseGrade("restroom", store.restroom).level,
    transport: store.directions ? parseGrade("transport", cleanLines(store.directions)).level : null,
  };
  return (Object.keys(levels) as GradeKind[])
    .map((kind) => ({ kind, level: levels[kind]!, score: levels[kind] ? gradeScore(kind, levels[kind]) : null }))
    .filter((grade): grade is { kind: GradeKind; level: string; score: number } => grade.score !== null);
}

export function StorySummary({ store, className }: { store: Store; className?: string }) {
  const grades = getGrades(store);
  const total = grades.reduce((sum, { score }) => sum + score, 0);

  return (
    <section aria-labelledby="story-summary-title" className={cn(STORY_PAPER, "rounded-3xl p-5", className)}>
      <h2 id="story-summary-title" className="barunpen-bold flex items-center gap-2 text-lg">
        <span className="grid size-8 place-items-center rounded-full bg-brand text-sprout">
          <Sparkles className="size-4" strokeWidth={2.2} />
        </span>
        한눈에 보기
        {/* 총점 (등급 개수 × 5점 만점) */}
        {grades.length > 0 && (
          <span className="ml-auto text-sm">
            <span className="text-brand">{total}</span>
            <span className="barunpen-regular text-forest-dark/50"> / {grades.length * 5}점</span>
          </span>
        )}
      </h2>

      {/* ===== 등급 요약 (좋은 등급은 초록, 나쁜 등급은 밤색) ===== */}
      {grades.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-1.5">
          {grades.map(({ kind, level, score }) => {
            const bad = (GRADES[kind].bad as readonly string[]).includes(level);
            return (
              <li key={kind}>
                {/* 누르면 왼쪽 글의 해당 섹션으로 이동 */}
                <a
                  href={`#${gradeSectionId(kind)}`}
                  className="flex items-center justify-between gap-1 rounded-xl bg-white px-3 py-2 transition-colors hover:bg-mint-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                >
                  <span className="barunpen-regular text-[13px] text-forest-dark/70">{GRADE_LABELS[kind]}</span>
                  <span className="flex items-center gap-1">
                    <span
                      className={cn(
                        "barunpen-bold rounded-full px-2 py-0.5 text-[12px] text-white",
                        bad ? "bg-bean" : "bg-brand",
                      )}
                    >
                      {level}
                    </span>
                    <span className="barunpen-bold text-[13px] text-forest-dark" aria-label={`${score}점`}>
                      {score}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {/* ===== 영업시간 · 오픈일 ===== */}
      <dl className="barunpen-regular mt-4 space-y-2 text-[13px]">
        {store.hours.length > 0 && (
          <InfoRow icon={Clock} label="영업시간">
            <HoursList hours={store.hours} />
          </InfoRow>
        )}
        {store.opened && (
          <InfoRow icon={CalendarDays} label="오픈">
            <time dateTime={store.opened}>{formatOpened(store.opened)}</time>
          </InfoRow>
        )}
      </dl>

      {/* ===== 지도 바로가기 ===== */}
      <div className="mt-4">
        <MapLinks store={store} />
      </div>
    </section>
  );
}

function InfoRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <Icon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-brand-light" />
      <dt className="w-14 shrink-0 text-forest-dark/60">{label}</dt>
      <dd className="min-w-0 flex-1 text-forest-dark">{children}</dd>
    </div>
  );
}
