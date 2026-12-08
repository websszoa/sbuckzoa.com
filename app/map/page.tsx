import type { Metadata } from "next";
import { preconnect, preload } from "react-dom";

import { PageMap } from "@/components/page/page-map";
import { MAP_STORES_URL } from "@/lib/constants";
import { NAVER_MAP_ORIGINS, NAVER_MAP_SCRIPT } from "@/lib/naver-map";

export const metadata: Metadata = {
  title: "스타벅스 지도",
  description: "전국 스타벅스 매장을 지도에서 한눈에 찾아보세요. 내 주변 매장, 주차, 드라이브스루 매장까지 확인할 수 있어요.",
  alternates: { canonical: "/map" },
};

export default function MapPage() {
  // 지도를 빨리 띄우기: 페이지를 받자마자 네이버 지도 서버에 미리 연결하고 스크립트를 받기 시작해요.
  // (화면이 준비된 뒤에 받기 시작하면 그만큼 늦어져요)
  NAVER_MAP_ORIGINS.forEach((origin) => preconnect(origin));
  preload(NAVER_MAP_SCRIPT, { as: "script" });
  preload(MAP_STORES_URL, { as: "fetch", crossOrigin: "anonymous" }); // 매장 데이터

  return (
    <main className="flex-1">
      <PageMap />
    </main>
  );
}
