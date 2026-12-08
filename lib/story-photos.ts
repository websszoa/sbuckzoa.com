import PHOTO_COUNTS from "@/lib/story-photos.json";

// ==========================================================
// 스벅 이야기 사진 (직접 찍은 사진)
// - 원본: assets/images → npm run images → public/images/{매장 id}-{번호}.webp
// - 매장별 장수: lib/story-photos.json (npm run images가 자동으로 만들어요)
// - 나중에 R2로 옮기면 PHOTO_BASE_URL만 R2 주소로 바꾸면 돼요.
// ==========================================================

const PHOTO_BASE_URL = "/images";

/** 매장 사진 주소 목록 (없으면 빈 목록) */
export function getStoryPhotos(storeId: string): string[] {
  const count = (PHOTO_COUNTS as Record<string, number>)[storeId] ?? 0;
  return Array.from({ length: count }, (_, i) => `${PHOTO_BASE_URL}/${storeId}-${String(i + 1).padStart(2, "0")}.webp`);
}
