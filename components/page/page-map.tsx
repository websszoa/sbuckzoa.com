"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LocateFixed, Minus, Plus, RotateCw, Search } from "lucide-react";
import { cn } from "cn";

import { DialogLocation } from "@/components/dialog/dialog-location";
import { DrawerDetail } from "@/components/drawer/drawer-detail";
import { DrawerList } from "@/components/drawer/drawer-list";
import { SiteLogo } from "@/components/layout/site-logo";
import { ParkingOptions } from "@/components/map/parking-options";
import { StoreSearch } from "@/components/map/store-search";
import { FLOATING_BUTTON_CLASS, SettingsMenu } from "@/components/map/settings-menu";
import { StoreTypeMenu } from "@/components/map/store-type-menu";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { APP_NAME, MAP_STORES_URL } from "@/lib/constants";
import {
  getLocationErrorMessage,
  loadMyLocation,
  requestMyLocation,
  saveMyLocation,
  type LatLng,
} from "@/lib/location";
import { showMyLocation } from "@/lib/my-location-marker";
import { loadNaverMaps } from "@/lib/naver-map";
import { moveToStore, RANGE_RADIUS_KM, renderStores, showRangeCircle, watchRangeCount } from "@/lib/store-markers";
import {
  DEFAULT_PARKING_OPTIONS,
  filterStoresByType,
  getStoreListText,
  type ParkingOptions as ParkingOptionsValue,
  type StoreType,
} from "@/lib/store-types";
import type { MapStore } from "@/lib/stores";

// ==========================================================
// 지도 화면 (/map): 네이버 지도 + 상단 헤더 + 하단 메뉴 + 매장 마커
// - 왼쪽 목록 창: components/drawer/drawer-list.tsx
// - 오른쪽 상세창: components/drawer/drawer-detail.tsx
// - 스크립트 불러오기: lib/naver-map.ts
// - 매장 마커: lib/store-markers.ts · 매장 데이터: /data/map-stores.json
// - 내 위치: lib/location.ts (브라우저에만 저장) · 마커: lib/my-location-marker.ts
// - 네이버 클라우드 콘솔 → 지도 키의 Web 서비스 URL에 접속 주소를 등록해야 지도가 나와요.
//   (http://localhost:3000, https://sbuckzoa.com)
// ==========================================================

/** 처음 보여줄 위치: 서울 시청 */
const DEFAULT_CENTER = { lat: 37.5666103, lng: 126.9783882 };

/** 확대 레벨 (숫자가 클수록 가까이) */
const DEFAULT_ZOOM = 15;
const MIN_ZOOM = 7;
const MAX_ZOOM = 21;

/** 헤더의 동그란 알약 모양 (로고 · 메시지창 · 확대 버튼 공통) */
const PILL = "pointer-events-auto rounded-full border-2 border-brand bg-white text-brand-dark h-11 sm:h-12";

/** 확대 · 축소 버튼 */
const ZOOM_BUTTON_CLASS =
  "size-8 rounded-full bg-brand-100 text-brand hover:bg-brand-cream hover:text-brand disabled:opacity-35 sm:size-9";

export function PageMap() {
  const containerRef = useRef<HTMLDivElement>(null); // 지도가 그려질 영역
  const [map, setMap] = useState<naver.maps.Map | null>(null); // 만들어진 지도
  const [zoom, setZoom] = useState(DEFAULT_ZOOM); // 지금 확대 레벨 (헤더 오른쪽에 표시)
  const isDesktop = useMediaQuery("(min-width: 640px)"); // PC 화면인지

  // 매장 데이터
  const [stores, setStores] = useState<MapStore[]>([]); // 전체 매장
  const [storesFailed, setStoresFailed] = useState(false); // 못 불러왔을 때 안내 + 다시 시도
  const [storesRetry, setStoresRetry] = useState(0); // 숫자를 올리면 다시 받아요

  // 하단 메뉴 리스트 + 주차 옵션
  const [storeType, setStoreType] = useState<StoreType | null>(null); // 고른 리스트 (null = 전체)
  const [parking, setParking] = useState<ParkingOptionsValue>(DEFAULT_PARKING_OPTIONS); // 주차무료 옵션
  const [parkingCollapsed, setParkingCollapsed] = useState(false); // 주차 옵션 창 접힘

  // 상단 검색 (메시지창이 검색창으로 바뀌어요)
  const [searchOpen, setSearchOpen] = useState(false);

  // 내 위치
  const [myLocation, setMyLocation] = useState<LatLng | null>(null); // 내 위치 (없으면 기본 위치)
  const [locationOpen, setLocationOpen] = useState(false); // 내 위치 팝업 열림

  // 목록 창 (PC: 왼쪽 / 모바일: 아래)
  const [listOpen, setListOpen] = useState(false);
  const [listOrigin, setListOrigin] = useState<LatLng | null>(null); // 목록을 연 순간의 지도 가운데

  // 상세창 (PC: 오른쪽 / 모바일: 아래) – 닫혀도 매장은 남겨 둬서 닫히는 동안 내용 유지
  const [selectedStore, setSelectedStore] = useState<MapStore | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // 범위 원 안의 매장 수 (16레벨 미만이면 null)
  const [rangeCount, setRangeCount] = useState<number | null>(null);

  /** 고른 리스트에 맞는 매장만 (지도 · 목록에 표시) */
  const visibleStores = useMemo(() => filterStoresByType(stores, storeType, parking), [stores, storeType, parking]);
  const listText = getStoreListText(storeType, parking);

  // ----------------------------------------------------------
  // 지도 만들기 / 정리
  // - 화면에 나타날 때마다 만들고, 떠날 때 정리해요.
  //   (뒤로 가기로 다시 돌아와도 지도가 새로 만들어져요)
  // ----------------------------------------------------------
  useEffect(() => {
    let cancelled = false; // 스크립트를 받는 사이에 화면을 떠났는지
    let created: naver.maps.Map | null = null;

    loadNaverMaps()
      .then(() => {
        if (cancelled || !containerRef.current) return;

        created = new naver.maps.Map(containerRef.current, {
          center: new naver.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
          zoom: DEFAULT_ZOOM,
          minZoom: MIN_ZOOM,
          maxZoom: MAX_ZOOM,
        });

        // 손가락 · 마우스 휠로 확대해도 헤더 숫자가 따라 바뀌게
        const instance = created;
        naver.maps.Event.addListener(instance, "zoom_changed", () => setZoom(instance.getZoom()));

        setMap(instance);
        setZoom(instance.getZoom());

        // 전에 설정한 내 위치가 브라우저에 저장돼 있으면 불러오기
        const saved = loadMyLocation();
        if (saved) setMyLocation(saved);
      })
      .catch((error) => console.error(error));

    // 화면을 떠날 때 지도 정리 (지도에 연결한 이벤트도 함께 사라져요)
    return () => {
      cancelled = true;
      created?.destroy();
      setMap(null);
    };
  }, []);

  // ----------------------------------------------------------
  // 매장 데이터 받기 (지도 스크립트와 동시에 받아요)
  // ----------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    fetch(MAP_STORES_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`매장 정보를 불러오지 못했어요. (${res.status})`);
        return res.json() as Promise<MapStore[]>;
      })
      .then((list) => {
        if (cancelled) return;
        setStores(list);
        setStoresFailed(false);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) setStoresFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [storesRetry]);

  // ----------------------------------------------------------
  // 매장 고르기 (마커 · 목록 카드)
  // - 그 매장으로 이동하고 상세창을 열어요.
  // - 모바일은 시트가 겹치지 않게 목록을 닫아요.
  // ----------------------------------------------------------
  const handleStoreSelect = (store: MapStore) => {
    if (map) moveToStore(map, store);
    setSelectedStore(store);
    setDetailOpen(true);
    if (!isDesktop) setListOpen(false);
  };

  // 핸들러는 ref로 보관: 바뀌어도 마커 · 목록 카드를 다시 그리지 않게
  const storeSelectRef = useRef(handleStoreSelect);
  useEffect(() => {
    storeSelectRef.current = handleStoreSelect;
  });
  const selectStore = useCallback((store: MapStore) => storeSelectRef.current(store), []);

  // ----------------------------------------------------------
  // 매장 마커 + 범위 원: 지도 · 고른 리스트가 바뀌면 다시 그려요
  // ----------------------------------------------------------
  useEffect(() => {
    if (!map) return;
    return renderStores(map, visibleStores, selectStore);
  }, [map, visibleStores, selectStore]);

  useEffect(() => {
    if (!map) return;
    return showRangeCircle(map);
  }, [map]);

  useEffect(() => {
    if (!map) return;
    return watchRangeCount(map, visibleStores, setRangeCount);
  }, [map, visibleStores]);

  // ----------------------------------------------------------
  // 목록 창
  // ----------------------------------------------------------

  /** 목록 열기 (내 위치가 없으면 지금 지도 가운데에서 가까운 순) */
  const openStoreList = () => {
    const center = map?.getCenter();
    if (center) setListOrigin({ lat: center.lat(), lng: center.lng() });
    setListOpen(true);
  };

  /** 하단 메뉴에서 리스트를 고르면 목록 창도 열어요 */
  const handleStoreTypeChange = (value: StoreType | null) => {
    setStoreType(value);
    openStoreList();
  };

  // ----------------------------------------------------------
  // 내 위치
  // - 위치가 생기면 마커를 표시하고 그 위치로 부드럽게 이동해요.
  //   (저장된 위치는 지도를 만든 직후에 불러와요)
  // ----------------------------------------------------------
  useEffect(() => {
    if (!map || !myLocation) return;
    return showMyLocation(map, myLocation);
  }, [map, myLocation]);

  /** 팝업의 "내 위치 설정하기" (실패하면 팝업에 보여줄 메시지로 reject) */
  const handleConfirmLocation = async () => {
    try {
      const location = await requestMyLocation();
      setMyLocation(location);
      saveMyLocation(location);
    } catch (error) {
      throw new Error(getLocationErrorMessage(error), { cause: error });
    }
  };

  // ----------------------------------------------------------
  // 헤더 메시지창 문구 (위에서부터 먼저 맞는 것)
  // 1. 매장 정보 실패 → 다시 시도
  // 2. 주차무료 · DT → 전국 매장 수
  // 3. 16레벨 이상 → 범위 원 안의 매장 수
  // 4. 내 위치 있음 → 내 위치 주변
  // 5. 기본 위치 → "현재 위치 사용" 버튼
  // ----------------------------------------------------------
  const showTypeCount = stores.length > 0 && (storeType === "free-parking" || storeType === "drive-thru");
  const hasRangeStores = rangeCount !== null && rangeCount > 0;
  /** 버튼 없이 안내만 보여줄 때 */
  const showInfoOnly = !storesFailed && (showTypeCount || hasRangeStores || myLocation !== null);
  /** 주차 옵션 창 (주차무료일 때만 · 검색하는 동안은 숨겨요) */
  const showParkingOptions = storeType === "free-parking" && showTypeCount && !searchOpen;

  /** 헤더 오른쪽 − / + 버튼 */
  const changeZoom = (delta: number) => {
    if (!map) return;
    map.setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, map.getZoom() + delta)), true);
  };

  return (
    <div className="relative h-dvh min-h-120 w-full overflow-hidden bg-stone-100">
      {/* 지도 (isolate: 네이버 지도 안의 z-index가 헤더 위로 올라오지 않게 격리) */}
      <div ref={containerRef} className="isolate h-full w-full" aria-label="스타벅스 매장 지도" role="region" />

      {/* ==================== 상단 헤더 ==================== */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4">
        <h1 className="sr-only">{`${APP_NAME} | 전국 스타벅스 매장 지도`}</h1>

        {/* 왼쪽: 로고 (누르면 메뉴) */}
        <div className={cn(PILL, "inline-flex shrink-0 items-center px-5 pt-0.5")}>
          <SiteLogo />
        </div>

        {/* 가운데: 메시지창 (🔍를 누르면 그 자리에서 검색창으로 바뀌어요)
            - 모바일: 로고 오른쪽 남은 영역을 꽉 채움
            - PC: 화면 가운데 (검색할 때는 넓게) */}
        <div
          className={cn(
            PILL,
            searchOpen || !showInfoOnly ? "pr-1.5 pl-1" : "pr-4 pl-1",
            "barunpen-bold relative flex min-w-0 flex-1 items-center gap-2 text-[13px] whitespace-nowrap sm:absolute sm:top-4 sm:left-1/2 sm:flex-none sm:-translate-x-1/2 sm:text-sm",
            searchOpen && "sm:w-96",
          )}
        >
          {/* 왼쪽: 검색 버튼 (검색 중이면 돋보기 표시만) */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            disabled={searchOpen}
            aria-label="매장 검색"
            title="매장 검색"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-brand-100 text-brand transition-colors outline-none hover:bg-brand-cream focus-visible:ring-3 focus-visible:ring-brand/40 disabled:cursor-default disabled:hover:bg-brand-100 sm:size-9"
          >
            <Search className="size-4" strokeWidth={2.4} />
          </button>

          {searchOpen ? (
            <StoreSearch
              stores={stores}
              myLocation={myLocation}
              onSelect={selectStore}
              onClose={() => setSearchOpen(false)}
            />
          ) : (
            <>
              <p role="status" aria-live="polite" className="min-w-0 flex-1 truncate">
                {storesFailed ? (
                  <>매장 정보를 못 불러왔어요</>
                ) : showTypeCount ? (
                  <>
                    {storeType === "free-parking"
                      ? `${parking.fee} 주차 · ${parking.minSpaces}대 이상${parking.dtOnly ? " · DT" : ""} `
                      : "DT 스타벅스 "}
                    <span className="text-bean">{visibleStores.length}개</span>
                    <span className="hidden sm:inline"> 있어요!</span>
                  </>
                ) : hasRangeStores ? (
                  <>
                    {RANGE_RADIUS_KM}km 안에&nbsp;
                    <span className="text-brand">스타벅스</span> <span className="text-bean">{rangeCount}개</span>
                    <span className="hidden sm:inline">가 있어요!</span>
                  </>
                ) : myLocation ? (
                  <>
                    내 위치 주변&nbsp;<span className="text-brand">스타벅스</span>
                    <span className="hidden sm:inline">를 찾아보세요</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">지금은&nbsp;</span>
                    <span className="text-brand">기본 위치</span>입니다.
                  </>
                )}
              </p>

              {/* 오른쪽 버튼: 실패 → 다시 시도 / 기본 위치 → 현재 위치 사용 (누르면 내 위치 팝업) */}
              {storesFailed ? (
                <button
                  type="button"
                  onClick={() => setStoresRetry((n) => n + 1)}
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-brand px-2.5 text-xs text-white transition-colors outline-none hover:bg-brand-dark focus-visible:ring-3 focus-visible:ring-brand/40 sm:h-8 sm:px-3"
                >
                  <RotateCw className="size-3.5" aria-hidden="true" />
                  다시 시도
                </button>
              ) : (
                !showInfoOnly && (
                  <button
                    type="button"
                    onClick={() => setLocationOpen(true)}
                    className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-brand px-2.5 text-xs text-white transition-colors outline-none hover:bg-brand-dark focus-visible:ring-3 focus-visible:ring-brand/40 sm:h-8 sm:px-3"
                  >
                    <LocateFixed className="size-3.5" aria-hidden="true" />
                    현재 위치<span className="hidden sm:inline"> 사용</span>
                  </button>
                )
              )}
            </>
          )}
        </div>

        {/* 주차 옵션 창: 메시지창 아래 (모바일 오른쪽 / PC 가운데) */}
        {showParkingOptions && (
          <ParkingOptions
            value={parking}
            onChange={setParking}
            collapsed={parkingCollapsed}
            onCollapsedChange={setParkingCollapsed}
            className="pointer-events-auto absolute top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] right-3 sm:top-18 sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
          />
        )}

        {/* 오른쪽: 확대 레벨 (PC만 · 모바일은 손가락으로 확대) */}
        <div
          role="group"
          aria-label="지도 확대 레벨"
          className={cn(PILL, "hidden items-center gap-0.5 p-1 sm:inline-flex")}
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeZoom(-1)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="축소"
            title="축소"
            className={ZOOM_BUTTON_CLASS}
          >
            <Minus className="size-4" />
          </Button>

          <span aria-live="polite" className="barunpen-bold min-w-7 text-center text-base tabular-nums">
            <span className="sr-only">레벨 </span>
            {zoom}
          </span>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeZoom(1)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="확대"
            title="확대"
            className={ZOOM_BUTTON_CLASS}
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </header>

      {/* ==================== 하단 메뉴 ==================== */}

      {/* 왼쪽: 설정 (소개 / 문의하기) */}
      <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-3 z-10 sm:left-4">
        <SettingsMenu />
      </div>

      {/* 가운데: 리스트 메뉴 (좌우 버튼 자리를 피해서) */}
      <div className="pointer-events-none absolute inset-x-16 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 flex justify-center sm:inset-x-20">
        <StoreTypeMenu
          value={storeType}
          onChange={handleStoreTypeChange}
          listOpen={listOpen}
          onListToggle={() => (listOpen ? setListOpen(false) : openStoreList())}
          className="pointer-events-auto"
        />
      </div>

      {/* 오른쪽: 내 위치 (누르면 내 위치 팝업) */}
      <div className="absolute right-3 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 sm:right-4">
        <button
          type="button"
          onClick={() => setLocationOpen(true)}
          aria-label="내 위치 찾기"
          title="내 위치 찾기"
          className={FLOATING_BUTTON_CLASS}
        >
          <LocateFixed className="size-5" />
        </button>
      </div>

      {/* ==================== 창 · 팝업 ==================== */}

      {/* 오른쪽 상세창 */}
      <DrawerDetail store={selectedStore} open={detailOpen} onOpenChange={setDetailOpen} myLocation={myLocation} />

      {/* 왼쪽 목록 창 (리스트가 바뀌면 검색어 · 스크롤 초기화) */}
      <DrawerList
        key={storeType ?? "all"}
        open={listOpen}
        onOpenChange={setListOpen}
        stores={visibleStores}
        title={listText.title}
        description={listText.description}
        myLocation={myLocation}
        onStoreSelect={selectStore}
        selectedId={detailOpen ? selectedStore?.id : undefined}
        showOpened={storeType === "new"}
        // 모바일 "가까운 스타벅스"는 전국 2천여 곳 대신 가까운 50곳만 (오래된 휴대폰에서 느려지지 않게)
        limit={storeType === null && !isDesktop ? 50 : undefined}
        origin={listOrigin}
      />

      {/* 내 위치 안내 팝업 */}
      <DialogLocation open={locationOpen} onOpenChange={setLocationOpen} onConfirm={handleConfirmLocation} />
    </div>
  );
}
