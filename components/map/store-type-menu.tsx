"use client";

import { useRef, useState } from "react";
import { Check, ChevronUp, Menu, X } from "lucide-react";
import { cn } from "cn";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { STORE_TYPE_OPTIONS, getStoreTypeOption, type StoreType } from "@/lib/store-types";

// ==========================================================
// 하단 가운데: [☰ 메뉴 버튼] [지금 리스트 제목 ⌄]
// - 제목을 누르면 위로 열리는 메뉴에서 리스트를 골라요.
// - 왼쪽 메뉴 버튼을 누르면 지금 리스트의 목록 창을 열고, 다시 누르면 닫아요. (열리면 ✕)
// - 메뉴 안 글자색은 !로 고정: 기본 메뉴의 포커스 글자색이 덮어쓰지 않게
// ==========================================================

export function StoreTypeMenu({
  value,
  onChange,
  listOpen,
  onListToggle,
  className,
}: {
  /** null = 가까운 스타벅스 (전체) */
  value: StoreType | null;
  onChange: (value: StoreType | null) => void;
  /** 목록 창이 열려 있는지 (메뉴 버튼 모양이 바뀌어요) */
  listOpen: boolean;
  /** 왼쪽 메뉴 버튼: 목록 창 열기 / 닫기 */
  onListToggle: () => void;
  className?: string;
}) {
  const current = getStoreTypeOption(value);
  const [open, setOpen] = useState(false);
  /** 메뉴를 아이콘까지 포함한 버튼 전체의 가운데에 맞추는 기준 */
  const pillRef = useRef<HTMLDivElement>(null);

  return (
    // modal={false}: 화면을 덮는 막 없이 열고 닫아요 (다시 눌러 닫을 때 깜빡임 방지)
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <div
        ref={pillRef}
        data-open={open || undefined}
        className={cn(
          "flex h-11 max-w-full items-center rounded-full border-2 border-brand bg-white pl-1 text-brand transition-colors sm:h-12",
          "data-open:border-brand-dark data-open:bg-brand-dark data-open:text-white",
          className,
        )}
      >
        {/* 왼쪽 메뉴 버튼: 누르면 목록 창 열기 / 닫기 (진한 초록 원 → 눌러 볼 수 있는 버튼처럼) */}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onListToggle();
          }}
          aria-label={listOpen ? "목록 닫기" : `${current.title} 목록 열기`}
          aria-expanded={listOpen}
          title={listOpen ? "목록 닫기" : "목록 열기"}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-brand text-white shadow-sm transition-all outline-none hover:bg-brand-dark focus-visible:ring-3 focus-visible:ring-brand/40 active:scale-95 sm:size-9"
        >
          {listOpen ? <X className="size-4" strokeWidth={2.5} /> : <Menu className="size-4" strokeWidth={2.5} />}
        </button>

        {/* 제목 + 화살표: 누르면 메뉴 */}
        <DropdownMenuTrigger className="group flex h-full min-w-0 cursor-pointer items-center gap-1.5 rounded-r-full pr-2.5 pl-1.5 outline-none focus-visible:underline min-[380px]:gap-2 min-[380px]:pr-3 min-[380px]:pl-2">
          <span className="barunpen-bold truncate text-[13px] sm:text-sm">{current.title}</span>
          <ChevronUp
            className="size-4 shrink-0 rotate-180 transition-transform duration-200 group-data-popup-open:rotate-0"
            strokeWidth={2.5}
          />
        </DropdownMenuTrigger>
      </div>

      <DropdownMenuContent
        anchor={pillRef}
        side="top"
        align="center"
        sideOffset={10}
        className="w-[min(20rem,calc(100vw-2rem))] rounded-2xl border-2 border-brand bg-white p-1.5 shadow-none ring-0 data-open:zoom-in-100! data-closed:zoom-out-100!"
      >
        {STORE_TYPE_OPTIONS.map(({ value: optionValue, title, description, icon: Icon }) => {
          const isSelected = optionValue === value;
          return (
            <DropdownMenuItem
              key={optionValue ?? "nearby"}
              onClick={() => onChange(optionValue)}
              className={cn(
                "cursor-pointer gap-3 rounded-xl px-2.5 py-2.5 focus:bg-brand-100 data-highlighted:bg-brand-100",
                isSelected && "bg-brand-50",
              )}
            >
              {/* 아이콘 (고른 항목은 진한 초록) */}
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg",
                  isSelected ? "bg-brand text-white!" : "bg-brand-cream/40 text-brand!",
                )}
              >
                <Icon className="size-4.5 text-current!" strokeWidth={1.8} />
              </span>

              {/* 제목 + 설명 */}
              <span className="min-w-0 flex-1">
                <span className="barunpen-bold block truncate text-sm text-brand-dark!">{title}</span>
                <span className="barunpen-regular mt-0.5 block truncate text-xs text-muted-foreground!">{description}</span>
              </span>

              {isSelected && <Check className="size-4 text-brand!" strokeWidth={2.5} />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
