// ==========================================================
// 스벅 이야기 사진 변환: npm run images
// - assets/images 의 원본(JPG · PNG) → public/images 의 WebP
//   (최대 960×1280, 품질 80, 휴대폰 사진 회전 반영)
// - 매장별 사진 장수 → lib/story-photos.json (페이지가 이 숫자로 사진 주소를 만들어요)
// - 파일 이름 규칙: {매장 id}-{두 자리 번호}.jpg   예) 4883-01.jpg
// - 이미 변환한 사진은 건너뛰어요. (원본이 더 새로우면 다시 변환)
// - 나중에 R2로 옮기면 lib/story-photos.ts의 주소만 바꾸면 돼요.
// ==========================================================

import { mkdir, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const INPUT = path.join(ROOT, "assets/images");
const OUTPUT = path.join(ROOT, "public/images");
const COUNTS = path.join(ROOT, "lib/story-photos.json");

/** "4883-01" */
const NAME_RULE = /^(\d+)-(\d{2})$/;
const kb = (bytes) => `${Math.round(bytes / 1024).toLocaleString()}KB`;
const mtime = (file) =>
  stat(file).then(
    (s) => s.mtimeMs,
    () => 0,
  );

await mkdir(OUTPUT, { recursive: true });

// ---------- 1. 변환 ----------
const sources = (await readdir(INPUT)).filter((file) => /\.(jpe?g|png)$/i.test(file)).sort();
const names = new Set();
let converted = 0;
let before = 0;
let after = 0;

for (const file of sources) {
  const name = path.parse(file).name;
  if (!NAME_RULE.test(name)) {
    console.warn(`⚠️  건너뜀: ${file} (이름은 "매장id-01.jpg" 형식이어야 해요)`);
    continue;
  }
  names.add(name);

  const src = path.join(INPUT, file);
  const out = path.join(OUTPUT, `${name}.webp`);
  if ((await mtime(out)) >= (await mtime(src))) continue; // 이미 변환함

  await sharp(src)
    .rotate() // 휴대폰 사진 회전 정보 반영
    .resize({ width: 960, height: 1280, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 })
    .toFile(out);

  before += (await stat(src)).size;
  after += (await stat(out)).size;
  converted++;
}

// ---------- 2. 원본이 없어진 WebP 지우기 (이 스크립트가 만든 이름만) ----------
for (const file of await readdir(OUTPUT)) {
  const name = path.parse(file).name;
  if (file.endsWith(".webp") && NAME_RULE.test(name) && !names.has(name)) {
    await unlink(path.join(OUTPUT, file));
    console.log(`🗑  지움: ${file} (원본 없음)`);
  }
}

// ---------- 3. 매장별 사진 장수 ----------
const counts = {};
for (const name of [...names].sort()) {
  const id = name.match(NAME_RULE)[1];
  counts[id] = (counts[id] ?? 0) + 1;
}
await writeFile(COUNTS, `${JSON.stringify(counts, null, 2)}\n`);

console.log(converted ? `✅ ${converted}장 변환: ${kb(before)} → ${kb(after)}` : "새로 변환할 사진이 없어요.");
console.log(`📷 매장 ${Object.keys(counts).length}곳 · 사진 ${names.size}장 → lib/story-photos.json`);
