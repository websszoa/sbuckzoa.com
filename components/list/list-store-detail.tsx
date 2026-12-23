"use client";

import { useEffect, useState } from "react";

import { DrawerDetail, type DetailStore } from "@/components/drawer/drawer-detail";

// ==========================================================
// 리스트에서 매장명을 누르면: 지도 페이지와 같은 매장 상세창
// - 표는 서버에서 그려 두고, 표 전체에 클릭 하나만 걸어요. (매장 2천여 개에 하나씩 걸지 않아요)
// - 이름 · 주소는 그 줄에서 읽고, 사진 · 자세한 정보는 상세창이 받아요.
// - 스벅 이야기 링크: 그냥 누르면 상세창 / 새 탭(Ctrl · ⌘ · 가운데 버튼)은 원래대로 글로 가요
// ==========================================================

/** 주소 칸 위치 (번호 · 매장명 · 지역 · 주소 …) */
const ADDRESS_CELL = 3;

export function ListStoreDetail() {
  const [store, setStore] = useState<DetailStore | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const table = document.getElementById("store-table");
    if (!table) return;

    const onClick = (event: MouseEvent) => {
      const name = (event.target as Element).closest<HTMLElement>("[data-store]");
      if (!name) return;
      // 새 탭 · 새 창으로 열기는 막지 않아요
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      const row = name.closest("tr");
      setStore({
        id: name.dataset.store!,
        name: name.textContent ?? "",
        address: row?.cells[ADDRESS_CELL]?.textContent ?? "",
        story: name.tagName === "A" ? true : undefined,
      });
      setOpen(true);
    };

    table.addEventListener("click", onClick);
    return () => table.removeEventListener("click", onClick);
  }, []);

  return <DrawerDetail store={store} open={open} onOpenChange={setOpen} />;
}
