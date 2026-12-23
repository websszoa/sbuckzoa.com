import { cn } from "cn";

import { PageBackground } from "@/components/layout/page-background";
import { ListNewRows } from "@/components/list/list-new-rows";
import { ListRegionFilter } from "@/components/list/list-region-filter";
import { ListBadge, ListRow } from "@/components/list/list-row";
import { ListStoreDetail } from "@/components/list/list-store-detail";
import { STORY_PAPER } from "@/components/story/story-card";
import { StoryHeader } from "@/components/story/story-header";
import { shortSido } from "@/lib/regions";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 전체 매장 리스트 (/list)
// - 배경 · 제목은 스벅 이야기 목록과 같은 디자인
// - 표 위 지역 선택 (전체 | 서울(715) | 경기(551) … | 신규) → 고른 매장만 보여요
//   · 신규: 최근 30일 안에 오픈한 매장 + 오픈 예정 (이름 옆 NEW · 예정)
// - 엑셀처럼 한 표에 모든 매장 (위 제목 줄 · 왼쪽 매장명은 스크롤해도 붙어 있어요)
// - 매장명을 누르면 지도 페이지와 같은 매장 상세창이 열려요
// ==========================================================

/** 표 칸 (순서대로) */
const COLUMNS = ["번호", "매장명", "지역", "주소", "유형", "오픈일", "주차"] as const;

/** 신규 후보: 빌드한 날보다 이만큼 전부터 오픈한 매장 (배포가 늦어져도 30일을 채우게 넉넉히) */
const CANDIDATE_DAYS = 90;

/** 후보 시작일 (빌드할 때 한 번 정해요) */
const CANDIDATE_SINCE = new Date(Date.now() - CANDIDATE_DAYS * 86_400_000).toISOString().slice(0, 10);

export function PageList({ stores }: { stores: MapStore[] }) {
  // 지역별 매장 수 (많은 순서)
  const counts = new Map<string, number>();
  for (const store of stores) {
    const region = shortSido(store.address);
    counts.set(region, (counts.get(region) ?? 0) + 1);
  }
  const regions = [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  // 신규 후보 (오늘 기준 30일 이내인지는 브라우저에서 다시 골라요)
  const candidates = stores.filter((store) => store.opened && store.opened >= CANDIDATE_SINCE);
  const candidateIds = new Set(candidates.map((store) => store.id));

  return (
    <div data-page-bg="forest" className="relative isolate min-h-dvh bg-forest text-cream">
      <PageBackground fixed />
      <StoryHeader />

      <div className="relative z-10 px-4 pt-5 pb-[max(4rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8">
        {/* ===== 제목 ===== */}
        <div className="text-center">
          <p className="barunpen-bold flex items-center justify-center gap-2.5 text-xs tracking-[0.2em] text-mint uppercase">
            <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
            Starbucks store list
            <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
          </p>
          <h1 className="cafe24-proup mt-5 text-5xl leading-none -tracking-wider text-cream [text-shadow:3px_3px_0_var(--color-forest-dark)] sm:text-7xl sm:[text-shadow:5px_5px_0_var(--color-forest-dark)]">
            <span className="text-sprout">전체</span> 매장
          </h1>
          <p className="barunpen-regular mt-5 text-sm leading-5.5 break-keep text-mint sm:text-base sm:leading-6.5">
            전국 스타벅스 <b className="barunpen-bold text-sprout">{stores.length.toLocaleString()}곳</b>을
            <span className="block">한 표로 정리했어요!</span>
          </p>
        </div>

        {/* ===== 지역 선택 ===== */}
        <div className="mx-auto mt-9 max-w-7xl sm:mt-12">
          <ListRegionFilter regions={regions} total={stores.length} candidates={candidates} />
        </div>

        {/* ===== 매장 표 (가로 · 세로 모두 표 안에서 스크롤) ===== */}
        <div className={cn(STORY_PAPER, "mx-auto mt-4 max-w-7xl overflow-hidden rounded-3xl")}>
          <div className="max-h-[75dvh] overflow-auto">
            <table
              id="store-table"
              className="barunpen-regular w-full border-separate border-spacing-0 text-left text-[13px] sm:text-sm"
            >
              <caption className="sr-only">전국 스타벅스 매장 리스트</caption>

              {/* 제목 줄 (위에 붙어 있어요) */}
              <thead className="barunpen-bold sticky top-0 z-20 bg-brand text-white">
                <tr>
                  {COLUMNS.map((label, i) => (
                    <th
                      key={label}
                      scope="col"
                      className={cn("px-3 py-2.5 whitespace-nowrap", i === 1 && "sticky left-0 z-10 bg-brand")}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              {/* 매장 줄 (한 줄씩 번갈아 바탕색 · 번호는 보이는 줄만 1부터) */}
              <tbody data-all className="text-forest-dark [counter-reset:row]">
                {stores.map((store) => (
                  <ListRow
                    key={store.id}
                    store={store}
                    // 신규 후보만 NEW · 예정 표시를 숨겨서 넣어 두고, 오늘 기준으로 켜요 (list-region-filter.tsx)
                    badge={
                      candidateIds.has(store.id) && (
                        <>
                          <ListBadge kind="new" data-badge="new" data-id={store.id} className="hidden" />
                          <ListBadge kind="soon" data-badge="soon" data-id={store.id} className="hidden" />
                        </>
                      )
                    }
                  />
                ))}
              </tbody>

              {/* 신규 버튼을 누르면: 최근 오픈한 순서로 */}
              <ListNewRows candidates={candidates} />
            </table>
          </div>
        </div>
      </div>

      {/* 매장명을 누르면: 매장 상세창 (PC 오른쪽 패널 · 모바일 아래 시트) */}
      <ListStoreDetail />
    </div>
  );
}
