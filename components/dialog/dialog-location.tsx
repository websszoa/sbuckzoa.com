"use client";

import { useState } from "react";
import { LoaderCircle, LocateFixed } from "lucide-react";

import { DialogHero, dialogContentClassName, dialogOverlayClassName } from "@/components/dialog/dialog-hero";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

// ==========================================================
// 내 위치 안내 팝업 (헤더 "현재 위치 사용" · 오른쪽 아래 버튼)
// - "내 위치 설정하기" → 위치 권한 요청 → 현재 위치 설정
// ==========================================================

type DialogLocationProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "내 위치 설정하기"를 누르면 실행 (실패하면 보여줄 메시지로 reject) */
  onConfirm: () => Promise<void>;
};

export function DialogLocation({ open, onOpenChange, onConfirm }: DialogLocationProps) {
  const [loading, setLoading] = useState(false); // 위치 찾는 중
  const [error, setError] = useState<string | null>(null); // 실패 메시지

  const handleOpenChange = (next: boolean) => {
    if (loading) return; // 위치 찾는 중에는 닫히지 않게
    if (!next) setError(null);
    onOpenChange(next);
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={false} overlayClassName={dialogOverlayClassName} className={dialogContentClassName}>
        {/* 상단 초록 헤더 + 물결 */}
        <DialogHero title="위치 정보는 당신의 것!" description="걱정 마세요, 아무것도 안 가져가요 🔒" />

        <div className="flex flex-col gap-4 px-4 pt-3 pb-4 min-[400px]:px-5 min-[400px]:pb-5">
          {/* 안내 글 */}
          <div className="barunpen-regular flex flex-col gap-2.5 rounded-2xl bg-brand-cream/30 px-4 py-4 text-sm leading-relaxed break-keep text-brand-dark">
            <p className="text-brand">
              위치 정보를 허용하시면 가까운 스타벅스를 찾고, 매장까지의 거리도 더 쉽게 확인할 수 있어요. 📍
            </p>
            <p>
              여러분의 위치 정보는 따로 수집하거나 서버에 저장하지 않아요. 위치 정보와 찜한 스타벅스는 여러분의 휴대폰에만
              저장되니 안심하세요!
            </p>
            <p>다만, 휴대폰을 바꾸거나 앱 데이터를 삭제하면 소중한 찜 목록이 사라질 수도 있다는 점은 기억해 주세요.</p>
            <p>여러분이 어디 있는지보다, 어디서 커피 마실지가 더 궁금합니다. ☕</p>
          </div>

          {/* 실패 메시지 */}
          {error && (
            <p
              role="alert"
              className="barunpen-regular -mt-1 text-center text-xs leading-relaxed break-keep text-destructive"
            >
              {error}
            </p>
          )}

          {/* 버튼 */}
          <div className="flex flex-col gap-1">
            <Button
              size="lg"
              disabled={loading}
              onClick={handleConfirm}
              className="barunpen-regular h-12 w-full rounded-xl bg-brand text-base text-white hover:bg-brand-dark disabled:opacity-80"
            >
              {loading ? (
                <>
                  <LoaderCircle className="size-5 animate-spin" />
                  위치 찾는 중...
                </>
              ) : (
                <>
                  <LocateFixed className="size-5" strokeWidth={1.8} />
                  {error ? "다시 시도하기" : "내 위치 설정하기"}
                </>
              )}
            </Button>

            <DialogClose
              disabled={loading}
              render={
                <Button
                  variant="ghost"
                  className="barunpen-regular h-8 w-full rounded-xl text-sm text-muted-foreground hover:bg-transparent hover:text-brand"
                />
              }
            >
              다음에 할게요
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
