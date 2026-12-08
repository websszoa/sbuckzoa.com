"use client";

import { Pizza } from "lucide-react";

import { DialogHero, dialogContentClassName, dialogOverlayClassName } from "@/components/dialog/dialog-hero";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

// ==========================================================
// 스벅조아 소개 팝업 (설정 메뉴 → 소개)
// ==========================================================

export function DialogAbout({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} overlayClassName={dialogOverlayClassName} className={dialogContentClassName}>
        {/* 상단 초록 헤더 + 물결 */}
        <DialogHero title="스벅조아를 소개해요!" description="가고 싶은 스타벅스를 쉽게 찾아보세요!" />

        {/* 소개 글 */}
        <div className="flex flex-col gap-4 px-4 pt-3 pb-4 min-[400px]:px-5 min-[400px]:pb-5">
          <div className="barunpen-regular flex flex-col gap-2.5 rounded-2xl bg-brand-cream/30 px-4 py-4 text-sm leading-relaxed break-keep text-brand-dark">
            <p className="text-brand">스타벅스에서 커피를 마시며 공부하거나 노트북으로 작업하는 걸 좋아하는 평범한 1인입니다. ☕</p>
            <p>여러 매장을 다니다 보니 어느 순간 커피 맛보다 주차장과 콘센트 위치를 먼저 확인하게 되더라고요. 😅</p>
            <p>주차하기 편하고, 조용히 공부하거나 오래 머물기 좋은 스타벅스를 찾는 게 생각보다 쉽지 않았어요.</p>
            <p>그래서 매번 검색하는 것도 귀찮고... 그냥 제가 필요해서 직접 만들었습니다. 😂</p>
            <p>
              혼자 만들고 운영하다 보니 부족한 점도 많겠지만, 저처럼 스타벅스를 좋아하는 분들에게 조금이나마 도움이 되었으면
              좋겠습니다.
            </p>
          </div>

          {/* 닫기 버튼 */}
          <DialogClose
            render={
              <Button
                size="lg"
                className="barunpen-regular h-12 w-full rounded-xl bg-brand text-base text-white hover:bg-brand-dark"
              />
            }
          >
            <Pizza className="size-5" strokeWidth={2} />잘 확인했어요!
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
