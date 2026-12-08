import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// ==========================================================
// OpenNext 설정 (Next.js → Cloudflare Workers 변환)
// - 지금은 기본값이에요.
// - 매장 페이지가 많아져 캐시(ISR)를 저장해야 하면 R2 캐시를 여기에 연결해요.
//   https://opennext.js.org/cloudflare/caching
// ==========================================================
export default defineCloudflareConfig();
