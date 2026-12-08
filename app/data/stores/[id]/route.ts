import { getStore, getStores } from "@/lib/stores";

// ==========================================================
// /data/stores/{매장 id} : 매장 하나의 상세 정보 (지도 오른쪽 상세창이 받아요)
// - 빌드할 때 매장마다 정적 파일로 미리 만들어요. (2천여 개)
// - 없는 id는 404
// - 나중에 매장 페이지 · 토스 미니앱도 같은 데이터를 쓸 수 있어요.
// ==========================================================

export const dynamicParams = false;

export function generateStaticParams() {
  return getStores().map((store) => ({ id: store.id }));
}

export async function GET(_request: Request, { params }: RouteContext<"/data/stores/[id]">) {
  const { id } = await params;
  const store = getStore(id);
  if (!store) return new Response("Not Found", { status: 404 });
  return Response.json(store);
}
