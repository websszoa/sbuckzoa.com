// ==========================================================
// 매장 데이터 (.data/*.json) – 서버에서만 불러요
// - 빌드할 때 GitHub에서 내려받아요. (scripts/sync-data.mjs)
// - stores.json        : 전체 매장 (스타벅스 공식 정보 · data-starbucks · 손으로 관리)
// - current.json       : 지금 영업 중인 매장 id (매일 자동 갱신) → 폐점 매장은 빼요
// - changes.json       : 새로 생긴 매장 초안 (매일 자동 갱신) → stores.json에 없으면 넣어요
// - sbuck-basic.json   : 스벅 이야기 기본 정보 (이름 · 소개 · 유형 · 뷰 · 위치) – 매장 id 키
// - sbuck-details.json : 스벅 이야기 상세 정보 (영업시간 · 공간 · 공부 · 주차 · 화장실 · 교통 · 사진)
// - 지도는 stores.json만, 스벅 이야기는 sbuck-*.json만 써요. (서로 섞지 않아요)
// - 브라우저로는 정적 JSON으로 보내요.
//   지도용 가벼운 목록 → app/data/map-stores.json/route.ts
//   매장 하나 상세     → app/data/stores/[id]/route.ts
// - 클라이언트 코드에서는 타입만 가져다 쓰세요. (import type)
// ==========================================================

import storesFile from "@/.data/stores.json";
import currentFile from "@/.data/current.json";
import changesFile from "@/.data/changes.json";
import storyBasicFile from "@/.data/sbuck-basic.json";
import storyDetailsFile from "@/.data/sbuck-details.json";
import { normalizeGrade } from "@/lib/grades";
import { getParkingSpaces, type ParkingLevel } from "@/lib/parking-level";

/** 주차 정보 (값이 없으면 null) */
export type StoreParking = {
  /** "주차가능" | "주차불가능" */
  available: string | null;
  /** "무료" | "조건부무료" | "유료" */
  fee: string | null;
  location: string | null;
  spaces: string | null;
  condition: string | null;
  /** 초과 요금 ("초과 시 10분당 300원") */
  method: string | null;
  /** 정산 방법 */
  payment: string | null;
  memo: string | null;
  /** 원본 주차 안내 문구 ("1.주차가능 2.주차장위치-..." 형식) */
  raw: string | null;
  /** 새 형식의 안내 문구 (적힌 글 그대로, 순서 그대로 보여줘요) */
  notes: string[];
  /** 데이터에 직접 적은 등급 ("주차 편리, 설명"). 없으면 요금·대수로 계산 (parking-level.ts) */
  level: ParkingLevel | null;
};

/** 매장 상세 정보 (상세창 · 나중에 매장 페이지) */
export type Store = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  /** "DT" | "리저브" | "워크스루" | "입점" ... ("DT 매장" → "DT"로 통일) */
  type: string[];
  description: string | null;
  /** 찾아가는 길 (줄바꿈으로 구분) */
  directions: string | null;
  /** 오픈 날짜 "2026-06-04" */
  opened: string | null;
  view: string[];
  smoking: string | null;
  pet: string | null;
  phone: string | null;
  services: string[];
  parking: StoreParking | null;
  /** 규모 ("약 117평", "약 100석") – 아래 4개는 새 형식 매장에만 있어요 */
  scale: string[];
  /** 공간 안내 */
  space: string[];
  /** 공부 · 노트북 */
  study: string[];
  /** 화장실 */
  restroom: string[];
  /** 아이와 함께 (첫 줄은 "아이 가능, 설명" 같은 등급 줄) */
  children: string[];
  /** 영업 시간 ["월요일 07:00-22:00", ...] */
  hours: string[];
  /** 매장 사진 주소 (스타벅스 공식 사진) */
  images: string[];
};

/** 지도 마커 · 목록 · 필터에 필요한 항목만 (가볍게) */
export type MapStore = Pick<Store, "id" | "name" | "address" | "lat" | "lng" | "type" | "opened"> & {
  /** 주차 요금 "무료" | "조건부무료" | "유료" */
  parkingFee: string | null;
  /** 주차 대수 (숫자만) */
  parkingSpaces: number | null;
  /** 목록 썸네일 (첫 번째 사진, 없으면 null) */
  image: string | null;
  /** 스벅 이야기 글이 있으면 true (상세창에서 글로 연결해요) */
  story?: true;
};

// ----------------------------------------------------------
// 읽기 도우미
// ----------------------------------------------------------

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const strList = (v: unknown) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : [];

/** 아직 조사하지 못한 항목의 자리 채움 문구 ("면적 확인 필요") – 화면에 보여주지 않아요 */
const UNKNOWN_NOTE = /(여부|위치|상태|면적|좌석 수|정류장) 확인 필요$/;

/** 문구 목록 (예전 형식의 문자열 하나도 목록으로) */
const noteList = (v: unknown) =>
  strList(typeof v === "string" ? [v] : v)
    .map((line) => line.trim())
    .filter((line) => !UNKNOWN_NOTE.test(line));

// ----------------------------------------------------------
// 주차 정보
// ----------------------------------------------------------

/** 예전 형식: { available, fee, location, spaces, ... } */
function parseParkingObject(p: Record<string, unknown>): StoreParking {
  return {
    available: str(p.available),
    fee: str(p.fee),
    location: str(p.location),
    spaces: str(p.spaces),
    condition: str(p.condition),
    method: str(p.method),
    payment: str(p.payment),
    memo: str(p.memo),
    raw: str(p.raw),
    notes: [],
    level: null,
  };
}

/**
 * 새 형식: ["주차 편리, 설명", "조건부무료", "약 35대 주차 가능", ...]
 * - 가능 여부 · 요금 · 대수 · 등급은 필터와 등급 계산에만 써요.
 * - 화면에는 notes(적힌 글 그대로)를 보여줘요.
 */
function parseParkingList(value: unknown[]): StoreParking | null {
  const notes = strList(value);
  if (notes.length === 0) return null;

  let available: string | null = null;
  let fee: string | null = null;
  let spaces: string | null = null;
  let level: ParkingLevel | null = null;

  for (const note of notes) {
    const line = note.trim();
    const levelMatch = line.match(/^주차\s*(최적|편리|가능|불편|어려움|부적합|불가)\s*,/);
    const availability = line.match(/^주차\s*(가능|불가능|불가)$/);
    // "조건부무료, 무료"처럼 여러 개면 첫 번째를 대표로
    const feeMatch = line.match(/^(조건부\s*무료|무료|유료)(\s*,.*)?$/);

    if (!level && levelMatch) level = normalizeGrade("parking", levelMatch[1]) as ParkingLevel;
    else if (!available && availability) available = availability[1] === "가능" ? "주차가능" : "주차불가능";
    else if (!fee && feeMatch) fee = feeMatch[1].replace(/\s/g, "");
    else if (!spaces && /^(약\s*)?[\d,]+대/.test(line)) spaces = line;
  }

  return {
    // 등급 줄만으로는 주차 가능으로 보지 않아요 ("주차 불가, ..."도 등급 줄)
    available: available ?? (fee || spaces ? "주차가능" : null),
    fee,
    spaces,
    location: null,
    condition: null,
    method: null,
    payment: null,
    memo: null,
    raw: null,
    notes,
    level,
  };
}

function parseParking(value: unknown): StoreParking | null {
  if (Array.isArray(value)) return parseParkingList(value);
  if (value && typeof value === "object") return parseParkingObject(value as Record<string, unknown>);
  return null;
}

// ----------------------------------------------------------
// 원본 → Store
// ----------------------------------------------------------

/** 원본 한 줄 → Store (좌표 · 이름 · id가 없으면 건너뛰어요) */
function toStore(raw: unknown): Store | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.lat !== "number" || typeof r.lng !== "number") return null;
  if (typeof r.id !== "string" && typeof r.id !== "number") return null;
  if (typeof r.name !== "string") return null;

  return {
    id: String(r.id),
    name: r.name,
    address: str(r.address) ?? "",
    lat: r.lat,
    lng: r.lng,
    type: strList(r.type).map((type) => type.trim().replace(/\s*매장$/, "")),
    description: str(r.description),
    directions: str(r.directions) ?? str(noteList(r.transport).join("\n")),
    opened: str(r.opened),
    // "리버뷰, 도시뷰"처럼 한 칸에 여러 개 적힌 것도 나눠요
    view: strList(r.view).flatMap((view) => view.split(/\s*,\s*/).filter(Boolean)),
    smoking: str(r.smoking),
    // 문구 목록이면 첫 줄 ("반려견 동반 가능", "매일 09:00~18:00 …")
    pet: str(r.pet) ?? strList(r.pet)[0] ?? null,
    phone: str(r.phone),
    services: strList(r.services),
    parking: parseParking(r.parking),
    scale: noteList(r.scale),
    space: noteList(r.space),
    study: noteList(r.study),
    restroom: noteList(r.restroom),
    children: noteList(r.children),
    hours: strList(r.hours),
    // http 사진은 https로 (보안 페이지에서 섞인 콘텐츠로 막히지 않게)
    images: strList(r.images).map((url) => url.replace(/^http:\/\//, "https://")),
  };
}

const toList = (file: { item?: unknown[] }) =>
  (file.item ?? []).map(toStore).filter((store): store is Store => store !== null);

// ----------------------------------------------------------
// 내보내기
// ----------------------------------------------------------

let cache: Map<string, Store> | null = null;

/**
 * 전체 매장 (id → Store) – 공식 정보
 * 1. stores.json (손으로 관리하는 기본 정보)
 * 2. + 새로 생긴 매장 (changes.json 초안 · stores.json에 없는 것만)
 * 3. − 문 닫은 매장 (current.json 영업 중 목록에 없는 것)
 */
function getStoreMap(): Map<string, Store> {
  if (cache) return cache;

  const map = new Map(toList(storesFile).map((store) => [store.id, store]));
  const drafts = (changesFile.added ?? []).map((added: { draft?: unknown }) => added.draft);
  for (const store of toList({ item: drafts })) if (!map.has(store.id)) map.set(store.id, store);

  // 영업 중 목록이 비어 있으면 (받기 실패) 빼지 않고 그대로 써요
  const open = new Set(currentFile.ids);
  if (open.size > 0) for (const id of map.keys()) if (!open.has(id)) map.delete(id);

  cache = map;
  return cache;
}

/** 전체 매장 */
export const getStores = (): Store[] => [...getStoreMap().values()];

/** 매장 하나 (없으면 null) */
export const getStore = (id: string): Store | null => getStoreMap().get(id) ?? null;

/** 지도용 가벼운 목록 */
export function getMapStores(): MapStore[] {
  // 스벅 이야기 글이 있는 매장
  const storyIds = new Set(Object.keys(storyBasics));

  return getStores().map((store) => ({
    id: store.id,
    name: store.name,
    address: store.address,
    lat: store.lat,
    lng: store.lng,
    type: store.type,
    opened: store.opened,
    parkingFee: store.parking?.fee ?? null,
    parkingSpaces: getParkingSpaces(store.parking),
    image: store.images[0] ?? null,
    ...(storyIds.has(store.id) && { story: true as const }),
  }));
}

// ----------------------------------------------------------
// 스벅 이야기 (sbuck-basic.json + sbuck-details.json)
// ----------------------------------------------------------

type StoryBasic = {
  name?: string;
  summary?: string;
  description?: string;
  type?: string[];
  view?: string[];
  location?: { address?: string; latitude?: number; longitude?: number };
};

type StoryDetails = {
  // 값 형식은 toStore에서 확인해요 (반려동물은 문구 목록일 때도 있어요)
  info?: { opened?: unknown; smoking?: unknown; pet?: unknown; phone?: unknown };
  transport?: string[];
  images?: string[];
  [key: string]: unknown;
};

/**
 * 매장 id → 데이터
 * - 새 구조: { kind, date, count, item: { "4883": {...} } }
 * - 예전 구조: { "4883": {...} } (둘 다 읽어요)
 */
function itemsOf<T>(file: unknown): Record<string, T> {
  const data = file as { item?: Record<string, T> } & Record<string, T>;
  return data.item ?? data;
}

const storyBasics = itemsOf<StoryBasic>(storyBasicFile);
const storyDetails = itemsOf<StoryDetails>(storyDetailsFile);

let storyCache: Store[] | null = null;

/**
 * 스벅 이야기 글 하나 = sbuck-basic.json + sbuck-details.json 만 써요. (공식 정보는 섞지 않아요)
 * - 교통(transport)은 "찾아오는 길"로 보여줘요.
 */
function toStory(id: string): Store | null {
  const basic = storyBasics[id];
  if (!basic) return null;
  const { info = {}, ...details } = storyDetails[id] ?? {};

  return toStore({
    ...details,
    id,
    name: basic.name,
    address: basic.location?.address,
    lat: basic.location?.latitude,
    lng: basic.location?.longitude,
    type: basic.type,
    view: basic.view,
    description: basic.description,
    opened: info.opened,
    smoking: info.smoking,
    pet: info.pet,
    phone: info.phone,
  });
}

/**
 * 스벅 이야기 글 목록 (최근에 오픈한 매장부터)
 * - 사진은 직접 찍은 사진 (sbuck-details.json의 images · img.sbuckzoa.com)
 */
export function getStories(): Store[] {
  if (storyCache) return storyCache;
  storyCache = Object.keys(storyBasics)
    .map(toStory)
    .filter((store): store is Store => store !== null)
    .sort((a, b) => (b.opened ?? "").localeCompare(a.opened ?? ""));
  return storyCache;
}

/** 스벅 이야기 글 하나 (없으면 null) */
export const getStory = (id: string): Store | null => getStories().find((store) => store.id === id) ?? null;
