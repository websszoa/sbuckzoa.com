import { PageStatus } from "@/components/page/page-status";

// ==========================================================
// 로딩 화면: 다음 페이지를 받아오는 동안 잠깐 보여요
// ==========================================================

export default function Loading() {
  return (
    <main className="flex-1" aria-busy="true">
      <PageStatus
        title="불러오는 중이에요"
        message={
          // 점 세 개가 차례로 통통 (움직임 줄이기 설정이면 멈춤)
          <span role="status" className="inline-flex gap-1.5 pt-1" aria-label="불러오는 중">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                style={{ animationDelay: `${delay}ms` }}
                className="size-2 animate-bounce rounded-full bg-sprout motion-reduce:animate-none"
              />
            ))}
          </span>
        }
      />
    </main>
  );
}
