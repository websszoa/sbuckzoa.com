"use client";

import { useState } from "react";

import { REGION_CHIPS_CLASS, regionChipClass, regionCountClass } from "@/components/list/list-region-filter";

// ==========================================================
// 스벅 이야기 지역 선택: 전체 | 서울(10) | 경기(8) ...
// - 리스트 페이지 지역 버튼과 같은 디자인
// - 카드는 서버에서 다 그려 두고, 고른 지역이 아닌 카드만 숨겨요. (검색엔진은 모든 글을 읽어요)
// ==========================================================

/** 글 목록: <ul id="story-list"> <li data-region="서울"> */
const LIST = "#story-list > li";

export function StoryRegionFilter({ regions, total }: { regions: { name: string; count: number }[]; total: number }) {
  const [selected, setSelected] = useState<string | null>(null);

  const buttons = [
    { value: null, label: "전체", count: total },
    ...regions.map((r) => ({ value: r.name, label: r.name, count: r.count })),
  ];

  return (
    <>
      {/* 고른 지역이 아닌 카드 숨기기 (지역 이름에는 따옴표가 없어서 그대로 넣어요) */}
      {selected && <style>{`${LIST}:not([data-region="${selected}"]){display:none}`}</style>}

      <div role="group" aria-label="지역 선택" className={REGION_CHIPS_CLASS}>
        {buttons.map(({ value, label, count }) => {
          const active = selected === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(value)}
              className={regionChipClass(active)}
            >
              {label}
              <span className={regionCountClass(active)}>({count})</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
