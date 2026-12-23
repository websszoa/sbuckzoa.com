import type { Metadata } from "next";

import { PageList } from "@/components/page/page-list";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";
import { getMapStores } from "@/lib/stores";

// ==========================================================
// /list : 전국 스타벅스 매장 리스트 (표 · 빌드할 때 정적 HTML로 만들어요)
// - 표를 서버에서 다 그려서 보내요. (검색엔진이 매장 이름 · 주소를 바로 읽어요)
// ==========================================================

const TITLE = "전체 매장 리스트";
const DESCRIPTION =
  "전국 스타벅스 매장을 한 표로 정리했어요. 매장 이름, 주소, 매장 유형, 오픈일, 주차 요금을 한눈에 확인하세요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/list" },
  // openGraph는 루트 설정과 합쳐지지 않아서 사진 · 사이트 이름까지 다시 적어요.
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    title: `${TITLE} | ${APP_NAME}`,
    description: DESCRIPTION,
    url: "/list",
    images: [{ url: APP_OG_IMAGE, width: 1200, height: 630 }],
  },
};

export default function ListPage() {
  // 주소(지역) 순서 → 같은 지역 안에서는 매장 이름 순서
  const stores = getMapStores().sort(
    (a, b) => a.address.localeCompare(b.address, "ko") || a.name.localeCompare(b.name, "ko"),
  );

  return (
    <main className="flex-1">
      {/* 화면: components/page/page-list.tsx */}
      <PageList stores={stores} />
    </main>
  );
}
