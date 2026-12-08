import { APP_NAME, APP_SITE_URL } from "@/lib/constants";
import { getRegion, storyPath, storyTitle } from "@/lib/stories";
import { getStories } from "@/lib/stores";

// ==========================================================
// /story/rss.xml : 스벅 이야기 RSS (새 글 알림 목록)
// - 네이버 서치어드바이저에 제출하면 새 글을 더 빨리 가져가요.
// - 빌드할 때 정적 파일로 미리 만들어요.
// - 글 작성일 데이터가 아직 없어서 pubDate는 넣지 않았어요.
// ==========================================================

export const dynamic = "force-static";

/** XML에서 특수문자(& < > " ')가 깨지지 않게 */
const escapeXml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot", "'": "apos" }[char]};`);

export function GET() {
  const listUrl = `${APP_SITE_URL}/story`;

  const items = getStories()
    .map((store) => {
      const url = `${APP_SITE_URL}${storyPath(store.id)}`;
      const description = store.description ?? `${getRegion(store)}에 있는 스타벅스 ${store.name}점 이야기`;
      return `    <item>
      <title>${escapeXml(storyTitle(store))}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(description)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`스벅 이야기 | ${APP_NAME}`)}</title>
    <link>${listUrl}</link>
    <description>직접 다녀온 스타벅스 매장 이야기. 공간과 좌석, 주차와 공부 환경, 화장실까지 사진과 글로 자세히 소개해요.</description>
    <language>ko</language>
    <atom:link href="${listUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
