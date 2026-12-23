"use client";

import { ListBadge, ListRow } from "@/components/list/list-row";
import { NEW_FILTER, openingKind, useListFilter, useToday } from "@/components/list/list-state";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// "신규" 버튼을 눌렀을 때의 표 내용 (최근 오픈한 순서 · 오픈 예정이 맨 위)
// - 후보(최근 오픈 · 오픈 예정 매장)만 받아서 오늘 기준 30일 이내만 보여요.
// ==========================================================

export function ListNewRows({ candidates }: { candidates: MapStore[] }) {
  const filter = useListFilter();
  const today = useToday();
  if (filter !== NEW_FILTER || !today) return null;

  const rows = candidates
    .map((store) => ({ store, kind: openingKind(store.opened, today) }))
    .filter((row) => row.kind)
    .sort((a, b) => (b.store.opened ?? "").localeCompare(a.store.opened ?? ""));

  return (
    <tbody className="text-forest-dark [counter-reset:row]">
      {rows.map(({ store, kind }) => (
        <ListRow key={store.id} store={store} badge={kind && <ListBadge kind={kind} />} />
      ))}
    </tbody>
  );
}
