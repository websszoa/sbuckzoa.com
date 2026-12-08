import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false, // 개발 화면 왼쪽 아래의 Next.js 버튼 숨기기 (오류 창은 그대로 떠요)

  // 이미지는 원본 그대로 보내요.
  // Cloudflare Workers에서 크기 줄이기를 쓰려면 Cloudflare Images(유료)를 연결해야 해서,
  // 미리 작게 만든 이미지(public/icons/*-sm.png 등)를 써요.
  images: {
    unoptimized: true,
  },

  // 글꼴은 바뀌지 않는 파일이라 브라우저에 1년 동안 저장해요.
  // (글꼴이 바뀌면 파일 이름도 자동으로 바뀌어요: scripts/split-fonts.py)
  // - Cloudflare에 배포하면 public/_headers가 이 역할을 해요. (여기는 next dev · next start용)
  async headers() {
    return [
      {
        source: "/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },

  experimental: {
    agentFeedback: true,
  },
  // Cache Components는 꺼 둬요. Cloudflare Workers(OpenNext)에서 켜면 페이지가 멈춰서 500 오류가 나요.
  // 지원되면 다시 켜세요: https://github.com/opennextjs/opennextjs-cloudflare/pull/1318
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// next dev에서도 Cloudflare 기능(바인딩 · 환경변수)을 쓸 수 있게 해요.
initOpenNextCloudflareForDev();
