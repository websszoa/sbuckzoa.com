// ==========================================================
// 매장 데이터 내려받기: GitHub 데이터 저장소 → .data/ (git에 올리지 않아요)
// - npm run data           : 항상 새로 받기
// - npm run data -- --if-missing : 파일이 없을 때만 받기 (npm run dev 전에 자동)
// - npm run build 전에 자동으로 새로 받아요. (prebuild)
// - 받기에 실패해도 예전에 받은 파일이 있으면 그걸 쓰고 계속해요.
// - starbucks.json : 전국 스타벅스 매장 (data-starbucks 16개 지역 · 매일 자동 갱신)
//   · location/{지역}/latest.json : 지금 영업 중인 매장 (오픈일 · 좌표) → 폐점 매장은 저절로 빠져요
//   · details/{지역}/latest.json  : 매장 상세 (소개 · 주차 · 사진) → 영업 중 매장에 붙여요
//   · 바꾸는 규칙은 lib/starbucks.ts
// ==========================================================

import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, ".data");

const RAW = "https://raw.githubusercontent.com/websszoa";

/** 받을 파일: 저장 이름 → 주소 */
const FILES = {
  // 스벅 이야기 (직접 쓴 글)
  "sbuck-basic.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-basic.json`,
  "sbuck-details.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-details.json`,
  "sbuck-ratings.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-ratings.json`,
  "sbuck-reviews.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-reviews.json`,
};

/** 지역 (data-starbucks/starbucks/{location · details}/{지역}/latest.json) */
const REGIONS = [
  "seoul",
  "gyeonggi",
  "incheon",
  "gangwon",
  "chungbuk",
  "chungnam",
  "daejeon",
  "sejong",
  "jeonbuk",
  "jeonnam-gwangju",
  "gyeongbuk",
  "gyeongnam",
  "daegu",
  "busan",
  "ulsan",
  "jeju",
];
const regionUrl = (folder, region) => `${RAW}/data-starbucks/main/starbucks/${folder}/${region}/latest.json`;

const ifMissing = process.argv.includes("--if-missing");
mkdirSync(OUT, { recursive: true });

let failed = 0;

/** 임시 파일에 쓴 뒤 바꿔치기 (받다가 끊겨도 예전 파일이 남아요) */
function save(file, text) {
  writeFileSync(`${file}.tmp`, text);
  renameSync(`${file}.tmp`, file);
}

/** 받기 실패: 예전 파일이 있으면 그걸 쓰고, 없으면 실패로 세요 */
function fail(name, file, message) {
  if (existsSync(file)) {
    console.warn(`⚠️  ${name}: 받지 못해서 예전 파일을 써요 (${message})`);
  } else {
    console.error(`❌ ${name}: 받지 못했어요 (${message})`);
    failed++;
  }
}

for (const [name, url] of Object.entries(FILES)) {
  const file = path.join(OUT, name);
  if (ifMissing && existsSync(file)) continue;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    JSON.parse(text); // 깨진 JSON이면 저장하지 않아요
    save(file, text);
    console.log(`✅ ${name} (${(text.length / 1024).toFixed(0)}KB)`);
  } catch (error) {
    fail(name, file, `${error.message} ← ${url}`);
  }
}

// ----------------------------------------------------------
// starbucks.json: 전국 매장 (16개 지역을 모두 받았을 때만 저장)
// - 한 지역이라도 빠지면 그 지역 매장이 통째로 사라지니까, 그럴 땐 예전 파일을 써요.
// - 영업 중 목록(location)이 기준이에요. 상세(details)는 같은 매장 코드에 붙여요.
// ----------------------------------------------------------

/** 한 지역 파일 받기 (매장이 비어 있으면 실패) */
async function fetchRegion(folder, region) {
  const res = await fetch(regionUrl(folder, region));
  if (!res.ok) throw new Error(`${folder}/${region} HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data.item) || data.item.length === 0) throw new Error(`${folder}/${region} 매장이 비어 있어요`);
  return data;
}

const starbucksFile = path.join(OUT, "starbucks.json");
if (!(ifMissing && existsSync(starbucksFile))) {
  try {
    const regions = await Promise.all(
      REGIONS.map(async (region) => {
        const [location, details] = await Promise.all([
          fetchRegion("location", region),
          fetchRegion("details", region),
        ]);
        const detailByCode = new Map(details.item.map((store) => [String(store.code), store]));
        const item = location.item.map((store) => {
          const detail = detailByCode.get(String(store.code)) ?? {};
          // 테마 코드는 둘을 합쳐요 (위생등급 · 리조트 같은 코드는 위치 목록에만 있어요)
          const themeCodes = [...new Set([...(detail.theme_codes ?? []), ...(store.theme_codes ?? [])])];
          return { ...detail, ...store, code: String(store.code), theme_codes: themeCodes };
        });
        return { date: String(location.date ?? ""), item };
      }),
    );

    // 같은 매장이 두 지역에 있으면 한 번만
    const item = [...new Map(regions.flatMap((region) => region.item).map((store) => [store.code, store])).values()];
    // 지역마다 갱신 날짜가 달라서 가장 최근 날짜를 적어요
    const date = regions
      .map((region) => region.date)
      .sort()
      .at(-1);
    const text = JSON.stringify({ date, count: item.length, item });
    save(starbucksFile, text);
    console.log(`✅ starbucks.json (영업 중 ${item.length}곳 · ${date} · ${(text.length / 1024).toFixed(0)}KB)`);
  } catch (error) {
    fail("starbucks.json", starbucksFile, error.message);
  }
}

if (failed > 0) process.exit(1);
