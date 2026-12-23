import Link from "next/link";
import { cn } from "cn";

import { shortSido } from "@/lib/regions";
import { storyPath } from "@/lib/stories";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 리스트 표의 매장 한 줄 (전체 표 · 신규 매장 표가 같이 써요)
// - 번호는 CSS 카운터로 (보이는 줄만 1부터 세요)
// - 매장명은 왼쪽에 붙어 있어요 · 누르면 매장 상세창이 열려요 (list-store-detail.tsx)
//   · 스벅 이야기 글이 있는 매장은 글 링크로 둬요 (검색엔진은 링크를 따라가요)
// ==========================================================

/** 매장명 (누르면 상세창) */
const NAME = "cursor-pointer text-left text-brand underline-offset-2 hover:underline";

/** 칸 공통 스타일 */
const CELL = "border-b border-brand-cream px-3 py-2 whitespace-nowrap";

/** 이름 옆 표시 (NEW · 예정) */
const BADGE = {
  new: { label: "NEW", className: "bg-sprout text-forest-dark" },
  soon: { label: "예정", className: "bg-bean text-white" },
} as const;

export type BadgeKind = keyof typeof BADGE;

export function ListBadge({ kind, className, ...props }: { kind: BadgeKind } & React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "barunpen-bold ml-1.5 rounded-full px-1.5 py-0.5 align-middle text-[10px] leading-none",
        BADGE[kind].className,
        className,
      )}
      {...props}
    >
      {BADGE[kind].label}
    </span>
  );
}

export function ListRow({ store, badge }: { store: MapStore; badge?: React.ReactNode }) {
  return (
    <tr
      data-region={shortSido(store.address)}
      className="bg-white [counter-increment:row] even:bg-cream hover:bg-mint-hover [&>td]:bg-inherit"
    >
      <td
        aria-hidden="true"
        className={cn(CELL, "text-right text-forest-dark/50 tabular-nums before:content-[counter(row)]")}
      />
      {/* 매장명 (왼쪽에 붙어 있어요) */}
      <th scope="row" className={cn(CELL, "barunpen-bold sticky left-0 z-10 bg-inherit")}>
        {store.story ? (
          <Link href={storyPath(store.id)} data-store={store.id} className={NAME}>
            {store.name}
          </Link>
        ) : (
          <button type="button" data-store={store.id} className={NAME}>
            {store.name}
          </button>
        )}
        {badge}
      </th>
      <td className={CELL}>{store.address.split(" ")[0]}</td>
      <td className={CELL}>{store.address}</td>
      <td className={CELL}>{store.type.join(" · ") || "-"}</td>
      <td className={cn(CELL, "tabular-nums")}>{store.opened ?? "-"}</td>
      <td className={CELL}>{store.parkingFee ?? "-"}</td>
    </tr>
  );
}
