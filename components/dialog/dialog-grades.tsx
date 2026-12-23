"use client";

import { useState } from "react";
import { Info, Pizza } from "lucide-react";
import { cn } from "cn";

import { DialogHero, dialogContentClassName, dialogOverlayClassName } from "@/components/dialog/dialog-hero";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { GRADES, type GradeKind } from "@/lib/grades";

// ==========================================================
// 등급 기준표 팝업 ("한눈에 보기" 총점 옆 ⓘ)
// - 소개 · 문의하기 팝업과 같은 모양 (초록 헤더 + 물결)
// - 위쪽: 점수 계산 방법 (6개 × 5점 = 30점 만점)
// - 아래: 항목별 5단계 등급과 설명 (lib/grades.ts · 등급표 순서)
// ==========================================================

/** 등급표 항목 (순서대로) */
const KINDS: GradeKind[] = ["space", "study", "parking", "restroom", "children", "transport"];

/** 총점 옆 ⓘ 버튼 + 팝업 */
export function GradeInfoButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="등급 기준 보기"
        className="grid size-6 cursor-pointer place-items-center rounded-full text-forest-dark/40 transition-colors outline-none hover:bg-brand-100 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Info className="size-4" />
      </button>
      <DialogGrades open={open} onOpenChange={setOpen} />
    </>
  );
}

export function DialogGrades({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName={dialogOverlayClassName}
        className={dialogContentClassName}
      >
        {/* 상단 초록 헤더 + 물결 */}
        <DialogHero title="등급은 이렇게 매겨요!" description="직접 다녀와서 5단계로 평가했어요" />

        <div className="flex flex-col gap-4 px-4 pt-3 pb-4 min-[400px]:px-5 min-[400px]:pb-5">
          {/* 점수 계산 방법 */}
          <div className="barunpen-regular flex flex-col gap-2 rounded-2xl bg-brand-cream/30 px-4 py-4 text-sm leading-relaxed break-keep text-brand-dark">
            <p className="text-brand">
              공간 · 공부·작업 · 주차 · 화장실 · 아이들 · 교통, 이렇게 <b className="barunpen-bold">6가지</b>를 매장마다
              5단계로 평가해요.
            </p>
            {/* 등급별 점수 (1단계 5점 → 5단계 1점) */}
            <p>
              등급마다 점수가 있어요. 가장 좋은 1단계는 <b className="barunpen-bold">5점</b>, 한 단계씩 내려갈 때마다
              1점씩 줄어서 가장 낮은 5단계는 <b className="barunpen-bold">1점</b>이에요.
            </p>
            <p>
              6가지를 모두 더하면 <b className="barunpen-bold">30점 만점</b>이에요. 아직 등급을 안 매긴 항목은 빼고
              계산해서, 그만큼 만점도 줄어요.
            </p>
          </div>

          {/* 항목별 등급표 */}
          {KINDS.map((kind) => (
            <GradeTable key={kind} kind={kind} />
          ))}

          {/* 닫기 버튼 */}
          <DialogClose
            render={
              <Button
                size="lg"
                className="barunpen-regular h-12 w-full rounded-xl bg-brand text-base text-white hover:bg-brand-dark"
              />
            }
          >
            <Pizza className="size-5" strokeWidth={2} />잘 확인했어요!
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** 항목 하나의 5단계 (좋은 등급은 초록, 나쁜 등급은 밤색 칩) */
function GradeTable({ kind }: { kind: GradeKind }) {
  const { label, levels, descriptions, bad } = GRADES[kind];

  return (
    <section>
      <h3 className="barunpen-bold mb-1.5 px-1 text-[15px] text-brand-dark">{label}</h3>
      <ul className="overflow-hidden rounded-2xl border border-brand-cream bg-white">
        {levels.map((level, i) => (
          <li
            key={level}
            className={cn("flex items-start gap-2.5 px-3 py-2.5", i > 0 && "border-t border-brand-cream")}
          >
            <span
              className={cn(
                "barunpen-bold mt-0.5 w-12 shrink-0 rounded-full py-0.5 text-center text-[12px] text-white",
                (bad as readonly string[]).includes(level) ? "bg-bean" : "bg-brand",
              )}
            >
              {level}
            </span>
            <span className="barunpen-regular min-w-0 flex-1 text-[13px] leading-relaxed break-keep text-brand-dark">
              {descriptions[i]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
