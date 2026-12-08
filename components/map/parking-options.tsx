"use client";

import { Check, ChevronDown, ChevronUp, SquareParking } from "lucide-react";
import { cn } from "cn";

import { PARKING_FEES, PARKING_MIN_SPACES, type ParkingOptions as Options } from "@/lib/store-types";

// ==========================================================
// 주차 옵션 창 (주차무료 스타벅스를 고르면 헤더 아래에 나와요)
// - 주차 요금 · DT점 · 최소 주차 대수
// - 오른쪽 아래 접기 버튼으로 작게 접고, 접힌 버튼을 누르면 다시 펼쳐요.
// ==========================================================

/** 옵션 칩 (고르면 초록) */
const chipClass = (selected: boolean) =>
  cn(
    "flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 transition-colors",
    selected ? "bg-brand text-white" : "bg-brand-100 text-brand hover:bg-brand-cream",
  );

export function ParkingOptions({
  value,
  onChange,
  collapsed,
  onCollapsedChange,
  className,
}: {
  value: Options;
  onChange: (value: Options) => void;
  /** 접혀 있는지 */
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  className?: string;
}) {
  // 접혔을 때: 작은 버튼 하나
  if (collapsed) {
    return (
      <button
        type="button"
        aria-expanded={false}
        onClick={() => onCollapsedChange(false)}
        className={cn(
          "barunpen-bold flex h-8 cursor-pointer items-center gap-1 rounded-full border-2 border-brand bg-white pr-2.5 pl-2 text-[11px] text-brand shadow-sm transition-colors hover:bg-brand-50",
          className,
        )}
      >
        <SquareParking className="size-3.5" strokeWidth={2.2} />
        주차 옵션
        <ChevronDown className="size-3.5" strokeWidth={2.5} />
      </button>
    );
  }

  return (
    <div
      className={cn(
        "barunpen-bold flex flex-col gap-1.5 rounded-2xl border-2 border-brand bg-white p-2 text-[11px] text-brand shadow-sm",
        className,
      )}
    >
      {/* 주차 요금 + DT점 */}
      <div role="group" aria-label="주차 요금 선택" className="flex gap-1">
        {PARKING_FEES.map((fee) => (
          <Chip key={fee} selected={value.fee === fee} onClick={() => onChange({ ...value, fee })}>
            {fee}
          </Chip>
        ))}

        {/* 요금과 구분되는 켜고 끄는 버튼 */}
        <span aria-hidden="true" className="mx-0.5 w-px self-stretch bg-brand/20" />
        <Chip selected={value.dtOnly} onClick={() => onChange({ ...value, dtOnly: !value.dtOnly })}>
          DT점
        </Chip>
      </div>

      {/* 최소 주차 대수 + 접기 */}
      <div className="flex items-center gap-1">
        <div role="group" aria-label="최소 주차 대수 선택" className="flex gap-1">
          {PARKING_MIN_SPACES.map((minSpaces) => (
            <Chip
              key={minSpaces}
              selected={value.minSpaces === minSpaces}
              onClick={() => onChange({ ...value, minSpaces })}
            >
              {minSpaces}대
            </Chip>
          ))}
        </div>
        <button
          type="button"
          aria-label="주차 옵션 접기"
          aria-expanded
          title="접기"
          onClick={() => onCollapsedChange(true)}
          className="ml-auto grid size-7 cursor-pointer place-items-center rounded-full text-brand/60 transition-colors hover:bg-brand-100 hover:text-brand"
        >
          <ChevronUp className="size-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={chipClass(selected)}>
      {selected && <Check className="size-3" strokeWidth={3} />}
      {children}
    </button>
  );
}
