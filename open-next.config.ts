import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// ==========================================================
// OpenNext 설정 (Next.js → Cloudflare Workers 변환)
// - 미리 만든 페이지 · JSON을 정적 파일(Workers static assets)에서 바로 보내요.
//   → 스벅 이야기 · 지도 데이터를 요청마다 다시 그리지 않아요. (빠르고 안정적 · SEO에 유리)
// - 페이지를 주기적으로 다시 만드는 기능(ISR)은 못 써요. 데이터가 바뀌면 다시 배포하세요.
//   https://opennext.js.org/cloudflare/caching
// ==========================================================
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
