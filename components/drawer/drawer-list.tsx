"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, MapPin, Search, X } from "lucide-react";
import { cn } from "cn";

import { DrawerHeader, drawerPanelClassName } from "@/components/drawer/drawer-header";
import { LoadingImage } from "@/components/layout/loading-image";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { distanceKm, formatDistance, type LatLng } from "@/lib/location";
import { matchStore, normalizeSearch } from "@/lib/search";
import { toIsoDate } from "@/lib/store-types";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 스타벅스 목록 창: 검색 + 가까운 순 정렬
// - PC(640px 이상): 왼쪽 패널 (지도를 보면서 목록을 볼 수 있어요)
// - 모바일: 아래에서 올라오는 시트
// ==========================================================

/** 카드를 한 번에 그리는 개수. 끝까지 내리면 이만큼씩 더 그려요. (2천여 개를 한꺼번에 그리면 느려요) */
const PAGE_SIZE = 50;

type DrawerListProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stores: MapStore[];
  title: string;
  /** 없으면 기본 문구 (가까운 순 / 매장명 순) */
  description?: string;
  myLocation: LatLng | null;
  onStoreSelect: (store: MapStore) => void;
  /** 지금 상세창에 열려 있는 매장 (선택된 모양으로 표시) */
  selectedId?: string;
  /** 새로 생긴 스타벅스: 최근 오픈 순 + 오픈일 뱃지 */
  showOpened?: boolean;
  /** 검색하지 않을 때 가까운 순으로 이 개수만 (모바일 "가까운 스타벅스" 50곳) */
  limit?: number;
  /** 내 위치가 없을 때 가까운 순의 기준 (목록을 연 순간의 지도 가운데) */
  origin?: LatLng | null;
};

export function DrawerList({
  open,
  onOpenChange,
  stores,
  title,
  description,
  myLocation,
  onStoreSelect,
  selectedId,
  showOpened = false,
  limit,
  origin,
}: DrawerListProps) {
  const isDesktop = useMediaQuery("(min-width: 640px)");
  /** 검색 버튼을 눌러 확정된 검색어 (입력 중인 글자는 SearchForm 안에만 있어요) */
  const [query, setQuery] = useState("");

  /** 가까운 순 기준: 내 위치 → 없으면 지도 가운데 */
  const sortOrigin = myLocation ?? origin ?? null;
  const keyword = normalizeSearch(query);
  /** 검색어가 없을 때만 개수 제한 (검색은 전국에서) */
  const limited = limit !== undefined && !keyword && stores.length > limit;

  const list = useMemo(() => {
    const sorted = stores
      .filter((store) => !keyword || matchStore(store, keyword) !== null)
      .map((store) => ({
        store,
        // 거리 뱃지는 내 위치가 있을 때만 (지도 가운데에서 잰 거리는 헷갈려요)
        distance: myLocation ? distanceKm(myLocation, store) : null,
        order: sortOrigin ? distanceKm(sortOrigin, store) : null,
      }))
      .sort((a, b) =>
        showOpened
          ? (b.store.opened ?? "").localeCompare(a.store.opened ?? "")
          : a.order !== null && b.order !== null
            ? a.order - b.order
            : a.store.name.localeCompare(b.store.name, "ko-KR"),
      );
    return limited ? sorted.slice(0, limit) : sorted;
  }, [keyword, limit, limited, myLocation, sortOrigin, stores, showOpened]);

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      swipeDirection={isDesktop ? "left" : "down"}
      modal={!isDesktop}
      // PC에서는 지도를 눌러도 닫히지 않게 (목록을 보면서 지도를 움직일 수 있게)
      disablePointerDismissal={isDesktop}
    >
      <DrawerContent className={drawerPanelClassName}>
        {/* ===== 초록 헤더 + 검색창 ===== */}
        <DrawerHeader
          title={title}
          description={
            description ?? (myLocation ? "내 위치에서 가까운 순으로 보여드려요" : "매장명 순으로 보여드려요")
          }
          badge={limited ? `가까운 ${limit}곳` : `총 ${stores.length.toLocaleString()}개 매장`}
        >
          {/* 검색창: 헤더 아래로 반쯤 걸쳐 보이게 */}
          <div className="relative z-10 -mt-0.75 -mb-14 translate-y-6 rounded-full border-3 border-brand">
            <SearchForm defaultValue={query} onSearch={setQuery} />
          </div>
        </DrawerHeader>

        {/* ===== 매장 카드 목록 ===== */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-7 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {list.length > 0 ? (
            <StoreCards
              // 검색어가 바뀌면 처음 50개부터 다시 그려요
              key={keyword}
              list={list}
              selectedId={selectedId}
              showOpened={showOpened}
              onStoreSelect={onStoreSelect}
            />
          ) : (
            <div className="barunpen-regular grid h-48 place-items-center text-center text-sm text-muted-foreground">
              {stores.length === 0 ? "매장 정보를 불러오는 중이에요" : "검색 결과가 없어요"}
            </div>
          )}

          {list.length > 0 && limited && (
            <p className="barunpen-regular mt-4 text-center text-xs leading-relaxed text-muted-foreground">
              가까운 {limit}곳만 보여드려요.
              <br />
              다른 매장은 위에서 검색해 보세요.
            </p>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/**
 * 검색창
 * - 입력 중인 글자를 여기에만 둬서, 글자를 칠 때마다 목록을 다시 그리지 않아요.
 */
function SearchForm({ defaultValue, onSearch }: { defaultValue: string; onSearch: (query: string) => void }) {
  const [text, setText] = useState(defaultValue);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(text.trim());
      }}
      className="flex h-11 items-center gap-2 rounded-full bg-white pr-1 pl-3.5 text-brand-dark"
    >
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="매장명이나 주소로 검색"
        aria-label="매장명이나 주소로 검색"
        className="barunpen-regular min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />

      {/* 지우기 */}
      {text && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={() => {
            setText("");
            onSearch("");
          }}
          className="grid size-6 cursor-pointer place-items-center rounded-full bg-brand/10 text-brand"
        >
          <X className="size-3.5" />
        </button>
      )}

      <button
        type="submit"
        className="barunpen-bold flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-brand px-3 text-xs text-white transition-colors hover:bg-brand-dark"
      >
        <Search className="size-3.5" strokeWidth={2.2} />
        검색
      </button>
    </form>
  );
}

/** 매장 카드 목록: 처음에는 50개만, 끝이 보이면 50개씩 더 그려요 */
function StoreCards({
  list,
  selectedId,
  showOpened,
  onStoreSelect,
}: {
  list: { store: MapStore; distance: number | null }[];
  selectedId?: string;
  showOpened: boolean;
  onStoreSelect: (store: MapStore) => void;
}) {
  const [count, setCount] = useState(PAGE_SIZE);
  const endRef = useRef<HTMLDivElement>(null);
  const hasMore = count < list.length;
  const todayIso = toIsoDate(new Date());

  // 목록 끝 표시가 보이면 더 그려요 (더 그린 뒤에도 보이면 이어서)
  useEffect(() => {
    const end = endRef.current;
    if (!end || !hasMore) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setCount((current) => current + PAGE_SIZE);
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [count, hasMore]);

  return (
    <>
      <ul className="mt-6 space-y-2">
        {list.slice(0, count).map(({ store, distance }) => (
          <StoreCard
            key={store.id}
            store={store}
            distance={distance}
            selected={store.id === selectedId}
            opened={showOpened ? store.opened : null}
            upcoming={showOpened && (store.opened ?? "") > todayIso}
            onSelect={onStoreSelect}
          />
        ))}
      </ul>
      {hasMore && <div ref={endRef} aria-hidden="true" className="h-10" />}
    </>
  );
}

/** 매장 카드 하나 (memo: 바뀐 카드만 다시 그려요) */
const StoreCard = memo(function StoreCard({
  store,
  distance,
  selected,
  opened,
  upcoming,
  onSelect,
}: {
  store: MapStore;
  distance: number | null;
  selected: boolean;
  opened: string | null;
  upcoming: boolean;
  onSelect: (store: MapStore) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(store)}
        aria-current={selected || undefined}
        className={cn(
          "group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-brand-cream bg-white px-4 py-3 text-left transition-colors hover:border-brand hover:bg-brand-cream-50 active:bg-brand-100",
          selected && "border-brand bg-brand-cream-50",
        )}
      >
        <StoreThumb src={store.image} />

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="barunpen-bold truncate text-[15px] text-brand-dark">{store.name}점</span>
            {opened && <OpenedBadge opened={opened} upcoming={upcoming} />}
            {distance !== null && (
              <span className="barunpen-regular shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-[10px] text-brand tabular-nums">
                {formatDistance(distance)}
              </span>
            )}
          </span>
          <span className="barunpen-regular mt-1 block truncate text-xs text-muted-foreground">
            {store.address || "주소 정보가 없어요"}
          </span>
        </span>

        <ChevronRight className="size-4 shrink-0 text-brand/50 transition-transform group-hover:translate-x-0.5" />
      </button>
    </li>
  );
});

/** "2026-11-27" → "11.27 오픈" / 오늘 이후면 "12.3 오픈 예정" */
function OpenedBadge({ opened, upcoming }: { opened: string; upcoming: boolean }) {
  const [, m, d] = opened.split("-");
  return (
    <span
      className={cn(
        "barunpen-bold shrink-0 rounded-full px-2 py-0.5 text-[10px] tabular-nums",
        upcoming ? "bg-brand-gold text-brand-dark" : "bg-bean/10 text-bean",
      )}
    >
      {Number(m)}.{Number(d)} 오픈{upcoming && " 예정"}
    </span>
  );
}

/** 매장 대표 사진 (사진이 없거나 못 불러오면 지도 핀 아이콘) */
function StoreThumb({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand">
        <MapPin className="size-5" strokeWidth={2} />
      </span>
    );
  }

  return (
    <LoadingImage
      src={src}
      width={56}
      height={56}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      small
      className="size-14 shrink-0 rounded-xl bg-brand-100"
      imgClassName="size-full object-cover"
    />
  );
}
