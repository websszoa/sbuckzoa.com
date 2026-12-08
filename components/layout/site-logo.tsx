"use client";

import Link from "next/link";
import { Fragment } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { BookOpen, ChevronDown, House, Map } from "lucide-react";
import { cn } from "cn";

import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { APP_NAME } from "@/lib/constants";

// ==========================================================
// 로고 (누르면 홈 · 지도 · 스벅 이야기 메뉴가 열려요)
// - 메뉴 항목은 링크(<a>)라서 검색엔진도 따라갈 수 있어요.
// ==========================================================

/** 메뉴 공통 스타일 */
const MENU_CONTENT_CLASS = "mt-1 w-auto min-w-44 rounded-xl border-2 border-brand bg-white p-1.5 text-brand-dark ring-0";
const MENU_ITEM_CLASS =
  "barunpen-bold flex cursor-pointer items-center gap-2.5 rounded-sm px-3 py-2 text-sm text-brand-dark outline-hidden transition-all select-none data-highlighted:bg-brand-100 [&_svg]:size-4 [&_svg]:text-brand";
const MENU_SEPARATOR_CLASS = "bg-brand/20";

/** 메뉴 항목 */
const MENU_LINKS = [
  { href: "/", label: "홈으로 가기", icon: House },
  { href: "/map", label: "지도로 보기", icon: Map },
  { href: "/story", label: "스벅 이야기", icon: BookOpen },
];

export function SiteLogo({ className }: { className?: string }) {
  return (
    // modal={false}: 화면을 덮는 막 없이 열고 닫아요 (다시 눌러 닫을 때 깜빡임 방지)
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`${APP_NAME} 메뉴 열기`}
        className={cn("group flex cursor-pointer items-center gap-1 text-brand outline-none", className)}
      >
        <span className="cafe24-proup text-xl leading-none tracking-tight sm:text-2xl">
          <span className="text-forest">스벅</span>
          <span className="text-bean">조아</span>
        </span>
        <ChevronDown className="size-4 transition-transform group-data-popup-open:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent sideOffset={14} alignOffset={-20} className={MENU_CONTENT_CLASS}>
        {MENU_LINKS.map(({ href, label, icon: Icon }, i) => (
          <Fragment key={href}>
            {i > 0 && <DropdownMenuSeparator className={MENU_SEPARATOR_CLASS} />}
            <MenuPrimitive.LinkItem closeOnClick render={<Link href={href} />} className={MENU_ITEM_CLASS}>
              <Icon aria-hidden="true" />
              {label}
            </MenuPrimitive.LinkItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
