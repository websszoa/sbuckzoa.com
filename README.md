```bash
# 1. Next.js 프로젝트 생성
npx create-next-app@latest ./

# 2. shadcn/ui 초기화
npx shadcn@latest init

# 3. 폼 처리 & 유효성 검사
npm install react-hook-form zod @hookform/resolvers

# 4. Supabase (데이터베이스 & 인증)
npm install @supabase/supabase-js @supabase/ssr

# 5. 이메일 발송
npm install resend
```

```bash
# 컴포넌트 추가
npx shadcn@latest add button
npx shadcn@latest add sonner
npx shadcn@latest add sheet
npx shadcn@latest add scroll-area
npx shadcn@latest add input
npx shadcn@latest add badge
npx shadcn@latest add dialog
npx shadcn@latest add checkbox
npx shadcn@latest add avatar
npx shadcn@latest add select
npx shadcn@latest add field
npx shadcn@latest add label
npx shadcn@latest add tooltip
```

```bash
# 매장 데이터 받기 (GitHub → .data/)
npm run data      # 지금 새로 받기
npm run dev       # 없을 때만 받기
npm run build     # 항상 새로 받기
```

```bash
# 데이터 주소 (scripts/sync-data.mjs)
.data/stores.json         # websszoa/data-starbucks/main/starbucks/stores.json   전체 매장 (지도)
.data/changes.json        # websszoa/data-starbucks/main/starbucks/changes/latest.json   신규 매장 초안 (매일 갱신)
.data/current.json        # websszoa/data-starbucks/main/starbucks/location/{16개 지역}/latest.json   영업 중 매장 id (매일 갱신)
.data/sbuck-basic.json    # websszoa/data-cafe/main/data/sbuckzoa/sbuck-basic.json    스벅 이야기 기본
.data/sbuck-details.json  # websszoa/data-cafe/main/data/sbuckzoa/sbuck-details.json  스벅 이야기 상세
.data/sbuck-ratings.json  # websszoa/data-cafe/main/data/sbuckzoa/sbuck-ratings.json  평점 (아직 안 씀)
.data/sbuck-reviews.json  # websszoa/data-cafe/main/data/sbuckzoa/sbuck-reviews.json  리뷰 (아직 안 씀)
```

```bash
# 데이터 흐름
.data/*.json → lib/stores.ts → /data/map-stores.json   # 지도 마커 · 목록
                             → /data/stores/{id}       # 지도 상세창
                             → /story                  # 스벅 이야기
```

```bash
# 데이터가 바뀌었을 때
npm run deploy                  # 다시 배포해야 사이트에 반영돼요
python3 scripts/split-fonts.py  # 새 글자(매장 이름 등)가 생기면 글꼴 다시 나누기
```
