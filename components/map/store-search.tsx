"use client";

import { useMemo, useState } from "react";
import { MapPin, Search, X } from "lucide-react";
import { cn } from "cn";

import { distanceKm, formatDistance, type LatLng } from "@/lib/location";
import { matchStore, normalizeSearch } from "@/lib/search";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 상단 검색 (메시지창이 그 자리에서 검색창으로 바뀌어요)
// - 글자를 치면 아래에 맞는 매장이 최대 8개 나와요. (이름이 맞는 매장 먼저)
// - 매장을 고르면 onSelect → 지도 이동 + 상세창
// - ↑ ↓ 로 고르고 Enter, Esc 또는 ✕ 로 닫기
// ==========================================================

/** 결과 최대 개수 */
const MAX_RESULTS = 8;

export function StoreSearch({
  stores,
  myLocation,
  onSelect,
  onClose,
}: {
  /** 검색할 매장 (전국 전체) */
  stores: MapStore[];
  /** 내 위치가 있으면 거리 표시 + 가까운 순 */
  myLocation: LatLng | null;
  onSelect: (store: MapStore) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [active, setActive] = useState(0); // 키보드로 고른 결과
  const keyword = normalizeSearch(text);

  /** 검색 결과: 이름이 맞는 매장 → 주소가 맞는 매장, 같은 묶음 안에서는 가까운 순(내 위치가 있을 때) */
  const results = useMemo(() => {
    if (!keyword) return [];
    return stores
      .map((store) => ({
        store,
        match: matchStore(store, keyword),
        distance: myLocation ? distanceKm(myLocation, store) : null,
      }))
      .filter((item) => item.match !== null)
      .sort(
        (a, b) =>
          (a.match === "name" ? 0 : 1) - (b.match === "name" ? 0 : 1) ||
          (a.distance ?? 0) - (b.distance ?? 0) ||
          a.store.name.localeCompare(b.store.name, "ko-KR"),
      )
      .slice(0, MAX_RESULTS);
  }, [keyword, myLocation, stores]);

  const select = (store: MapStore) => {
    onSelect(store);
    onClose();
  };

  /** ↑ ↓ Enter Esc */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") onClose();
    else if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      select(results[active].store);
    }
  };

  return (
    <>
      {/* ===== 입력창 (메시지창 자리) ===== */}
      <input
        // 검색 버튼을 누르자마자 바로 입력할 수 있게
        autoFocus
        type="search"
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls="store-search-results"
        aria-activedescendant={results[active] ? `store-search-${results[active].store.id}` : undefined}
        aria-label="매장명이나 주소로 검색"
        placeholder="매장명이나 주소로 검색"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setActive(0);
        }}
        onKeyDown={handleKeyDown}
        className="barunpen-regular min-w-0 flex-1 bg-transparent text-sm text-brand-dark outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />

      {/* 닫기 */}
      <button
        type="button"
        onClick={onClose}
        aria-label="검색 닫기"
        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-brand/10 text-brand transition-colors hover:bg-brand/20 sm:size-8"
      >
        <X className="size-4" strokeWidth={2.5} />
      </button>

      {/* ===== 결과 (입력창 바로 아래) ===== */}
      {keyword && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] overflow-hidden rounded-2xl border-2 border-brand bg-white shadow-lg">
          {results.length > 0 ? (
            <ul
              id="store-search-results"
              role="listbox"
              aria-label="검색 결과"
              className="max-h-[60dvh] overflow-y-auto p-1.5"
            >
              {results.map(({ store, distance }, i) => (
                <li
                  key={store.id}
                  id={`store-search-${store.id}`}
                  role="option"
                  aria-selected={i === active}
                  // 입력창 포커스를 잃지 않게 mousedown 기본 동작은 막아요
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(store)}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2",
                    i === active && "bg-brand-100",
                  )}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand">
                    <MapPin className="size-4" strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="barunpen-bold truncate text-sm text-brand-dark">{store.name}점</span>
                      {distance !== null && (
                        <span className="barunpen-regular shrink-0 rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] text-brand tabular-nums">
                          {formatDistance(distance)}
                        </span>
                      )}
                    </span>
                    <span className="barunpen-regular block truncate text-xs text-muted-foreground">
                      {store.address}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="barunpen-regular flex items-center justify-center gap-1.5 px-4 py-5 text-sm text-muted-foreground">
              <Search className="size-4" />
              {stores.length === 0 ? "매장 정보를 불러오는 중이에요" : "검색 결과가 없어요"}
            </p>
          )}
        </div>
      )}
    </>
  );
}
