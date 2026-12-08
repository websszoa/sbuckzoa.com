import type { Metadata } from "next";

import { PageIntro } from "@/components/page/page-intro";

// 홈 주소를 대표 주소로 지정 (?utm=... 같은 주소가 따로 색인되지 않게)
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="flex-1">
      {/* 메인 화면: components/page/page-intro.tsx */}
      <PageIntro />
    </main>
  );
}
