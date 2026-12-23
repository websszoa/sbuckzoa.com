"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, LoaderCircle, RotateCw } from "lucide-react";

import { DrawerHeader, drawerPanelClassName } from "@/components/drawer/drawer-header";
import { StoreInfo } from "@/components/drawer/store-info";
import { StorePhotoSlider } from "@/components/drawer/store-photo-slider";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { storeDetailUrl } from "@/lib/constants";
import { distanceKm, formatDistance, type LatLng } from "@/lib/location";
import { storyPath } from "@/lib/stories";
import type { MapStore, Store } from "@/lib/stores";

// ==========================================================
// 매장 상세창 (디자인은 왼쪽 목록 창과 같은 계열)
// - PC(640px 이상): 오른쪽 패널 (왼쪽 목록과 함께 열 수 있어요)
// - 모바일: 아래에서 올라오는 시트
// - 이름 · 주소는 바로 보여주고, 사진 · 자세한 정보는 /data/stores/{id}에서 받아요.
// - 지도 페이지 · 리스트 페이지가 같이 써요. (리스트는 좌표 · 내 위치 없이 열어요)
// ==========================================================

/** 상세창을 여는 데 필요한 매장 정보 (좌표가 있으면 내 위치와의 거리도 보여줘요) */
export type DetailStore = Pick<MapStore, "id" | "name" | "address" | "story"> & Partial<LatLng>;

export function DrawerDetail({
  store,
  open,
  onOpenChange,
  myLocation,
}: {
  /** 고른 매장 (닫혀도 남겨 둬서 닫히는 동안 내용이 유지돼요) */
  store: DetailStore | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  myLocation?: LatLng | null;
}) {
  const isDesktop = useMediaQuery("(min-width: 640px)");

  return (
    <Drawer
      open={open && store !== null}
      onOpenChange={onOpenChange}
      swipeDirection={isDesktop ? "right" : "down"}
      modal={!isDesktop}
      // PC에서는 지도를 눌러도 닫히지 않게 (다른 매장을 바로 눌러 볼 수 있게)
      disablePointerDismissal={isDesktop}
    >
      <DrawerContent className={drawerPanelClassName}>
        {store && <StoreDetail key={store.id} store={store} myLocation={myLocation ?? null} />}
      </DrawerContent>
    </Drawer>
  );
}

// ----------------------------------------------------------
// 상세 정보 받기 (한 번 받은 매장은 다시 받지 않아요)
// ----------------------------------------------------------

const detailCache = new Map<string, Store>();

async function fetchStoreDetail(id: string): Promise<Store> {
  const cached = detailCache.get(id);
  if (cached) return cached;

  const res = await fetch(storeDetailUrl(id));
  if (!res.ok) throw new Error(`매장 정보를 불러오지 못했어요. (${res.status})`);
  const store = (await res.json()) as Store;
  detailCache.set(id, store);
  return store;
}

function StoreDetail({ store, myLocation }: { store: DetailStore; myLocation: LatLng | null }) {
  const [detail, setDetail] = useState<Store | null>(() => detailCache.get(store.id) ?? null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0); // 숫자를 올리면 다시 받아요

  useEffect(() => {
    let cancelled = false;
    fetchStoreDetail(store.id)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [store.id, retry]);

  const { lat, lng } = store;
  const distance = myLocation && lat !== undefined && lng !== undefined ? distanceKm(myLocation, { lat, lng }) : null;

  return (
    // 헤더까지 함께 스크롤
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {/* ===== 초록 헤더 ===== */}
      <DrawerHeader
        title={`${store.name}점`}
        description={store.address || "주소 정보가 없어요"}
        badge={distance !== null ? formatDistance(distance) : undefined}
      />

      {/* ===== 본문 ===== */}
      <div className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {detail ? (
          <>
            {/* 사진: 헤더 아래로 반쯤 걸쳐 보이게 */}
            <div className="-mt-10 mb-6">
              <StorePhotoSlider images={detail.images} name={detail.name} />
            </div>

            {/* 스벅 이야기 글이 있는 매장: 글로 연결 */}
            {store.story && <StoryLink id={store.id} />}

            {/* 소개 · 지도 바로가기 · 공간 · 공부 · 주차 · 찾아가는 길 · 화장실 · 뷰 · 편의 서비스 · 매장 정보 */}
            <StoreInfo store={detail} />
          </>
        ) : failed ? (
          <div className="barunpen-regular pt-6 flex flex-col items-center gap-3 text-center text-sm text-muted-foreground">
            매장 정보를 못 불러왔어요
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                setRetry((n) => n + 1);
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-brand px-3 text-xs text-white transition-colors hover:bg-brand-dark"
            >
              <RotateCw className="size-3.5" />
              다시 시도
            </button>
          </div>
        ) : (
          // 받는 동안: 사진 자리에 로딩 표시
          <div
            aria-label="매장 정보를 불러오는 중"
            className="relative z-20 -mt-10 grid aspect-4/3 place-items-center rounded-3xl border-3 border-white bg-brand-100 text-brand/60 shadow-[0_8px_24px_rgb(23_74_49/0.18)]"
          >
            <LoaderCircle className="size-7 animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}

/** 스벅 이야기 글로 가는 카드 (사진 아래 · 소개 위) */
function StoryLink({ id }: { id: string }) {
  return (
    <Link
      href={storyPath(id)}
      className="group mb-3 flex items-center gap-3 rounded-2xl bg-brand px-4 py-3 text-white transition-colors hover:bg-brand-dark"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sprout text-brand-dark">
        <BookOpen className="size-4.5" strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="barunpen-bold block text-[15px]">스벅 이야기 읽기</span>
        <span className="barunpen-regular mt-0.5 block truncate text-xs text-white/75">
          공간 · 주차 · 공부 환경을 사진과 글로 자세히 봐요
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-white/70 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
