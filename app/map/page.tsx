import type { Metadata } from "next";

import { PageMap } from "@/components/page/page-map";

export const metadata: Metadata = {
  title: "스타벅스 지도",
  description: "전국 스타벅스 매장을 지도에서 한눈에 찾아보세요. 내 주변 매장, 주차, 드라이브스루 매장까지 확인할 수 있어요.",
  alternates: { canonical: "/map" },
};

export default function MapPage() {
  return (
    <main className="flex-1">
      <PageMap />
    </main>
  );
}
