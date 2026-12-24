"use client";

import { cn } from "cn";

import { NEW_FILTER, openingKind, setListFilter, useListFilter, useToday } from "@/components/list/list-state";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 리스트 지역 선택: 전체 | 서울(715) | 경기(551) ... | 신규
// - 표는 서버에서 다 그려 두고, 고른 지역이 아닌 줄만 숨겨요. (검색엔진은 모든 매장을 읽어요)
// - 숨기기는 <style> 한 줄로 해요. (매장 2천여 개를 다시 그리지 않아서 빨라요)
// - 신규: 오늘 기준 30일 안에 오픈한 매장 + 오픈 예정 (list-new-rows.tsx가 따로 보여줘요)
//   · 전체 · 지역 표에서도 그 매장 이름 옆에 NEW · 예정 표시를 켜요
// ==========================================================

/** 버튼 줄: 한 줄로 (다 안 들어가면 옆으로 밀어서 보기 · PC는 가운데) – 스벅 이야기 지역 버튼도 같이 써요 */
export const REGION_CHIPS_CLASS =
  "-mx-4 flex gap-0.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-auto sm:w-fit sm:max-w-full sm:px-0";

/** 버튼 하나 (고른 버튼은 연두색) */
export const regionChipClass = (active: boolean) =>
  cn(
    "barunpen-bold shrink-0 cursor-pointer rounded-full border-2 px-2 py-1.5 text-[13px] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-sprout",
    active
      ? "border-forest-dark bg-sprout text-forest-dark"
      : "border-mint/30 bg-forest-dark/30 text-cream hover:border-mint/60",
  );

/** 버튼 안 개수 "(715)" */
export const regionCountClass = (active: boolean) =>
  cn("ml-0.5 tabular-nums", active ? "text-forest-dark/70" : "text-mint/80");

/** 전체 표의 매장 줄: <tbody data-all> <tr data-region="서울"> */
const ALL_BODY = "#store-table tbody[data-all]";

export function ListRegionFilter({
  regions,
  total,
  candidates,
}: {
  regions: { name: string; count: number }[];
  total: number;
  /** 신규 후보 (최근 오픈 · 오픈 예정) */
  candidates: Pick<MapStore, "id" | "opened">[];
}) {
  const selected = useListFilter();
  const today = useToday();

  // 오늘 기준 신규 · 예정 매장
  const kinds = today
    ? candidates.flatMap((store) => {
        const kind = openingKind(store.opened, today);
        return kind ? [{ id: store.id, kind }] : [];
      })
    : [];

  const select = (value: string | null) => {
    setListFilter(value);
    // 다른 버튼을 고르면 표를 맨 위로
    document.getElementById("store-table")?.parentElement?.scrollTo({ top: 0 });
  };

  // 숨기기 · 보이기 규칙 (id · 지역 이름에는 따옴표가 없어서 그대로 넣어요)
  const rules = [
    // 이름 옆 NEW · 예정 표시 켜기
    ...kinds.map(({ id, kind }) => `${ALL_BODY} [data-badge="${kind}"][data-id="${id}"]{display:inline-block}`),
    // 신규: 전체 표를 숨기고 신규 표만 / 지역: 그 지역 줄만
    selected === NEW_FILTER && `${ALL_BODY}{display:none}`,
    selected && selected !== NEW_FILTER && `${ALL_BODY} tr:not([data-region="${selected}"]){display:none}`,
  ].filter(Boolean);

  const buttons = [
    { value: null, label: "전체", count: total },
    ...regions.map((r) => ({ value: r.name, label: r.name, count: r.count })),
    // 신규는 맨 오른쪽 (개수는 브라우저에서 오늘 날짜를 알고 나서 보여요)
    { value: NEW_FILTER, label: "신규", count: today ? kinds.length : null },
  ];

  return (
    <>
      {rules.length > 0 && <style>{rules.join("\n")}</style>}

      <div role="group" aria-label="지역 선택" className={REGION_CHIPS_CLASS}>
        {buttons.map(({ value, label, count }) => {
          const active = selected === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => select(value)}
              className={regionChipClass(active)}
            >
              {label}
              {count !== null && <span className={regionCountClass(active)}>({count.toLocaleString()})</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}
