// ==========================================================
// 매장 데이터 내려받기: GitHub 데이터 저장소 → .data/ (git에 올리지 않아요)
// - npm run data           : 항상 새로 받기
// - npm run data -- --if-missing : 파일이 없을 때만 받기 (npm run dev 전에 자동)
// - npm run build 전에 자동으로 새로 받아요. (prebuild)
// - 받기에 실패해도 예전에 받은 파일이 있으면 그걸 쓰고 계속해요.
// - stores.json은 손으로 관리해서 늦게 바뀌어요. 그래서 매일 자동으로 갱신되는 두 가지를 함께 받아요.
//   · current.json : 지금 영업 중인 매장 id (공식 위치 목록 16개 지역을 합쳐요) → 폐점 매장 빼기
//   · changes.json : 새로 생긴 매장 초안 (stores.json과 같은 형식) → 신규 매장 넣기
// ==========================================================

import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, ".data");

const RAW = "https://raw.githubusercontent.com/websszoa";

/** 받을 파일: 저장 이름 → 주소 */
const FILES = {
  // 전국 스타벅스 매장 (공식 정보 · 매일 갱신)
  "stores.json": `${RAW}/data-starbucks/main/starbucks/stores.json`,
  // 신규 · 폐점 매장 (매일 자동 갱신)
  "changes.json": `${RAW}/data-starbucks/main/starbucks/changes/latest.json`,
  // 스벅 이야기 (직접 쓴 글)
  "sbuck-basic.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-basic.json`,
  "sbuck-details.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-details.json`,
  "sbuck-ratings.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-ratings.json`,
  "sbuck-reviews.json": `${RAW}/data-cafe/main/data/sbuckzoa/sbuck-reviews.json`,
};

/** 공식 위치 목록 지역 (data-starbucks/starbucks/location/{지역}/latest.json · 매일 자동 갱신) */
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
const locationUrl = (region) => `${RAW}/data-starbucks/main/starbucks/location/${region}/latest.json`;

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
// current.json: 지금 영업 중인 매장 id (16개 지역을 모두 받았을 때만 저장)
// - 한 지역이라도 빠지면 그 지역 매장이 통째로 사라지니까, 그럴 땐 예전 파일을 써요.
// ----------------------------------------------------------
const currentFile = path.join(OUT, "current.json");
if (!(ifMissing && existsSync(currentFile))) {
  try {
    const regions = await Promise.all(
      REGIONS.map(async (region) => {
        const res = await fetch(locationUrl(region));
        if (!res.ok) throw new Error(`${region} HTTP ${res.status}`);
        const data = await res.json();
        if (!Array.isArray(data.item) || data.item.length === 0) throw new Error(`${region} 매장이 비어 있어요`);
        return { date: String(data.date ?? ""), ids: data.item.map((store) => String(store.code)) };
      }),
    );
    const ids = [...new Set(regions.flatMap((region) => region.ids))];
    // 지역마다 갱신 날짜가 달라서 가장 최근 날짜를 적어요
    const date = regions
      .map((region) => region.date)
      .sort()
      .at(-1);
    save(currentFile, JSON.stringify({ date, count: ids.length, ids }));
    console.log(`✅ current.json (영업 중 ${ids.length}곳 · ${date})`);
  } catch (error) {
    fail("current.json", currentFile, error.message);
  }
}

if (failed > 0) process.exit(1);
