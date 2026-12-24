import type { ReactNode } from "react";
import {
  Accessibility,
  Baby,
  Armchair,
  Bike,
  Building2,
  CalendarDays,
  CreditCard,
  CupSoda,
  Laptop,
  MapPinned,
  Moon,
  Mountain,
  PawPrint,
  Phone,
  PlugZap,
  Quote,
  Route,
  ShieldCheck,
  Sparkles,
  SquareParking,
  Store as StoreIcon,
  Toilet,
  TrainFront,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { formatOpened } from "@/lib/stories";
import type { Store, StoreParking } from "@/lib/stores";
import { getParkingLevel, PARKING_LEVELS } from "@/lib/parking-level";
import { parseStudy, STUDY_LEVELS } from "@/lib/study-level";
import { GRADES, parseGrade } from "@/lib/grades";

// ==========================================================
// 매장 상세 본문 (지도 오른쪽 상세창 · 나중에 매장 페이지에서도 써요)
// - 훅이 없어서 서버 컴포넌트에서도 그대로 쓸 수 있어요.
// - 섹션마다 내용이 없으면 그리지 않아요.
// - 스벅 이야기 글(components/story/story-post.tsx)도 섹션을 가져다 써요.
// ==========================================================

/** 목록 카드와 같은 흰 카드 */
const CARD = "rounded-2xl border border-brand-cream bg-white";

/* ===== 편의 서비스: 데이터 표기 → 읽기 쉬운 말 + 아이콘 ===== */

const SERVICE_INFO: Record<string, { label: string; icon: LucideIcon }> = {
  "21시이후영업": { label: "밤 9시 이후에도 영업", icon: Moon },
  패스트서브: { label: "빠른 주문", icon: Zap },
  딜리버스: { label: "배달 주문", icon: Bike },
  현금없는매장: { label: "현금 없는 매장", icon: CreditCard },
  장애인편의시설: { label: "장애인 편의시설", icon: Accessibility },
  위생등급인증: { label: "위생등급 인증", icon: ShieldCheck },
  공기청정기: { label: "공기청정기", icon: Wind },
  전기차충전: { label: "전기차 충전", icon: PlugZap },
  나이트로콜드브루: { label: "나이트로 콜드 브루", icon: CupSoda },
  펫존: { label: "반려동물 동반", icon: PawPrint },
  지하철인접: { label: "지하철역 근처", icon: TrainFront },
};

/** 매장이 있는 곳 종류 (서비스 목록에 섞여 있음) */
const PLACE_LABEL: Record<string, string> = {
  입점: "건물 안",
  병원: "병원",
  대학가: "대학가",
  "터미널·기차역": "터미널·기차역",
  해안가: "해안가",
  리조트: "리조트",
  공항: "공항",
};

/** "1.주차가능\n2.주차장 위치- ..." → 번호를 뗀 줄 목록 */
export function cleanLines(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*\d+\s*\.\s*/, "").trim())
    .filter(Boolean);
}

/**
 * 매장 정보 창 본문 (사진 아래)
 * 1. 매장 소개
 * 2. 네이버 지도 | 카카오 지도 바로가기
 * 3. 공간 · 공부와 노트북 · 주차 · 찾아가는 길 · 화장실 · 뷰 · 편의 서비스 · 매장 정보
 *    (공간 · 공부 · 화장실은 데이터가 있는 매장에만 나온다)
 */
export function StoreInfo({ store }: { store: Store }) {
  return (
    <div className="mt-3 space-y-3">
      {store.description && (
        <figure className={cn(CARD, "relative px-4 pt-4 pb-3.5")}>
          <Quote
            aria-hidden="true"
            className="absolute -top-2.5 left-3.5 size-5 fill-brand-gold text-brand-gold"
          />
          <blockquote className="barunpen-regular text-[13px] leading-relaxed break-keep text-brand">
            {store.description}
          </blockquote>
        </figure>
      )}

      <MapLinks store={store} />
      <SpaceSection store={store} />
      <StudySection study={store.study} />
      <ParkingSection parking={store.parking} />
      <DirectionsSection directions={store.directions} />
      <RestroomSection restroom={store.restroom} />
      <ViewSection view={store.view} />
      <ServiceSection services={store.services} />
      <AboutSection store={store} />
    </div>
  );
}

/* ===== 섹션 ===== */

export function SpaceSection({
  store,
  showScale = true,
}: {
  store: Store;
  /** 규모 표시 (스벅 이야기는 매장 정보 칸에 따로 보여줘서 끈다) */
  showScale?: boolean;
}) {
  const scale = showScale ? store.scale : [];
  if (scale.length === 0 && store.space.length === 0) return null;
  const { level, notes } = parseGrade("space", store.space);
  return (
    <Section icon={Armchair} title="공간 안내">
      {level && (
        <LevelScale
          label="공간 등급"
          levels={GRADES.space.levels}
          current={level}
          bad={GRADES.space.bad}
          className={cn(scale.length > 0 && "mb-2.5")}
        />
      )}
      {scale.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {scale.map((item) => (
            <li
              key={item}
              className="barunpen-bold rounded-full bg-brand-100 px-2.5 py-0.5 text-[12px] text-brand"
            >
              {item}
            </li>
          ))}
        </ul>
      )}
      <BulletList
        items={notes}
        className={cn((scale.length > 0 || level) && "mt-2.5")}
      />
    </Section>
  );
}

export function DirectionsSection({
  directions,
}: {
  directions: string | null;
}) {
  const lines = directions ? cleanLines(directions) : [];
  if (lines.length === 0) return null;
  const { level, notes } = parseGrade("transport", lines);
  return (
    <Section icon={Route} title="찾아가는 길">
      {level && (
        <LevelScale
          label="교통 등급"
          levels={GRADES.transport.levels}
          current={level}
          bad={GRADES.transport.bad}
        />
      )}
      <BulletList items={notes} className={cn(level && "mt-2.5")} />
    </Section>
  );
}

export function RestroomSection({ restroom }: { restroom: string[] }) {
  if (restroom.length === 0) return null;
  const { level, notes } = parseGrade("restroom", restroom);
  return (
    <Section icon={Toilet} title="화장실">
      {level && (
        <LevelScale
          label="화장실 등급"
          levels={GRADES.restroom.levels}
          current={level}
          bad={GRADES.restroom.bad}
        />
      )}
      <BulletList items={notes} className={cn(level && "mt-2.5")} />
    </Section>
  );
}

/** 아이들 (아이 등급 + 유아 의자 · 기저귀 교환대 같은 안내) */
export function ChildrenSection({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  const { level, notes } = parseGrade("children", items);
  return (
    <Section icon={Baby} title="아이들">
      {level && (
        <LevelScale
          label="아이 등급"
          levels={GRADES.children.levels}
          current={level}
          bad={GRADES.children.bad}
        />
      )}
      <BulletList items={notes} className={cn(level && "mt-2.5")} />
    </Section>
  );
}

export function ViewSection({ view }: { view: string[] }) {
  if (view.length === 0) return null;
  return (
    <Section icon={Mountain} title="뷰">
      <IconGrid
        items={view.map((name) => ({
          // 예전 형식 "바다" → "바다 뷰", 새 형식 "리버뷰"는 그대로
          label: name.endsWith("뷰") ? name : `${name} 뷰`,
          icon: Mountain,
        }))}
      />
    </Section>
  );
}

/** 편의 서비스 + 매장이 있는 곳 종류 */
export function ServiceSection({ services }: { services: string[] }) {
  if (services.length === 0) return null;
  return (
    <Section icon={Sparkles} title="편의 서비스">
      <IconGrid
        items={[
          ...services
            .filter((service) => !(service in PLACE_LABEL))
            .map(
              (service) =>
                SERVICE_INFO[service] ?? { label: service, icon: Sparkles },
            ),
          ...services
            .filter((service) => service in PLACE_LABEL)
            .map((place) => ({ label: PLACE_LABEL[place], icon: MapPinned })),
        ]}
      />
    </Section>
  );
}

export function AboutSection({ store }: { store: Store }) {
  if (store.type.length === 0 && !store.opened && !store.phone) return null;
  return (
    <Section icon={Building2} title="매장 정보">
      <dl className="space-y-1.5">
        {store.type.length > 0 && (
          <InfoLine icon={StoreIcon} label="유형">
            {store.type.join(" · ")}
          </InfoLine>
        )}
        {store.opened && (
          <InfoLine icon={CalendarDays} label="오픈">
            {formatOpened(store.opened)}
          </InfoLine>
        )}
        {store.phone && (
          <InfoLine icon={Phone} label="전화">
            {store.phone}
          </InfoLine>
        )}
      </dl>
    </Section>
  );
}

/* ===== 스벅 이야기의 매장 정보 (데이터에 적힌 값을 그대로) ===== */

/**
 * 공간(space) 문구에서 평수 · 좌석수 뽑기 (없으면 "-")
 * - 평수: 2번째 문구 "약 90평 규모의 매장" → "약 90평"
 * - 좌석수: 3번째 문구 "좌석수는 약 1OO석 정도" → "약 100석" (숫자 0 자리에 잘못 들어간 영문 O도 고쳐요)
 */
function spaceValue(line: string | undefined, unit: "평" | "석") {
  const match = line?.match(new RegExp(`(약\\s*)?[\\dOo,]*\\d[\\dOo,]*\\s*${unit}`));
  return match ? match[0].replace(/[Oo]/g, "0") : "-";
}

export function StoreDetailsSection({ store }: { store: Store }) {
  const rows: [string, string][] = [
    ["이름", `${store.name}점`],
    ["주소", store.address],
    ["유형", store.type.join(" · ")],
    ["오픈", store.opened ? formatOpened(store.opened) : ""],
    ["흡연", store.smoking ?? ""],
    ["애견", store.pet ?? ""],
    ["규모", store.scale.join(" · ")],
    ["뷰", store.view.join(" · ")],
    ["평수", spaceValue(store.space[1], "평")],
    ["좌석수", spaceValue(store.space[2], "석")],
  ];

  return (
    <Section icon={Building2} title="매장 정보">
      <dl className="space-y-2">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <DetailRow key={label} label={label}>
              {value}
            </DetailRow>
          ))}

        {/* 영업 시간: 요일마다 한 줄 (매일 같으면 한 줄로) */}
        {store.hours.length > 0 && (
          <DetailRow label="시간">
            <HoursList hours={store.hours} />
          </DetailRow>
        )}
      </dl>
    </Section>
  );
}

/**
 * 영업시간: 같은 시간인 요일끼리 묶어요.
 * ["월요일 07:00-21:00", ..., "일요일 08:00-21:00"] → "월–금 07:00-21:00" / "토–일 08:00-21:00"
 * (모두 같으면 "매일 07:00-21:00", 요일 형식이 아니면 그대로)
 */
export function HoursList({ hours }: { hours: string[] }) {
  const parsed = hours.map((line) => line.match(/^(\S)\S*요일\s*(.+)$/));
  if (parsed.some((match) => !match)) {
    return (
      <ul className="space-y-0.5">
        {hours.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    );
  }

  // 이어진 요일 중 시간이 같은 것끼리 한 묶음
  const groups: { from: string; to: string; time: string }[] = [];
  for (const match of parsed as RegExpMatchArray[]) {
    const [, day, time] = match;
    const last = groups.at(-1);
    if (last && last.time === time) last.to = day;
    else groups.push({ from: day, to: day, time });
  }

  if (groups.length === 1 && hours.length === 7)
    return <>매일 {groups[0].time}</>;
  return (
    <ul className="space-y-0.5">
      {groups.map(({ from, to, time }) => (
        <li key={from}>
          <span className="inline-block min-w-9">
            {from === to ? from : `${from}–${to}`}
          </span>{" "}
          {time}
        </li>
      ))}
    </ul>
  );
}

/** 매장 정보 한 줄: 점 + 항목 이름 | 값 (점은 아래 안내 목록과 같아요) */
function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <dt className="flex w-16 shrink-0 gap-2 text-brand/70">
        <span aria-hidden="true" className="mt-1.75 size-1.5 shrink-0 rounded-full bg-brand/40" />
        {label}
      </dt>
      <dd className="min-w-0 flex-1 text-brand-dark">{children}</dd>
    </div>
  );
}

/* ===== 지도 앱 바로가기 ===== */

/** 네이버 지도 | 카카오 지도: 이 매장 위치를 지도 서비스에서 열기 */
/**
 * 네이버 · 카카오 지도 바로가기
 * - brand: 각 회사 색 (네이버 초록 · 카카오 노랑) – 스벅 이야기 "한눈에 보기"
 */
export function MapLinks({
  store,
  brand = false,
}: {
  store: Store;
  brand?: boolean;
}) {
  const label = `스타벅스 ${store.name}점`;
  const links = [
    {
      name: "네이버 지도",
      href: `https://map.naver.com/p/search/${encodeURIComponent(label)}`,
      // 네이버 초록 (#03C75A) + 흰 글자
      brandClass: "bg-[#03C75A] text-white hover:bg-[#02b350]",
    },
    {
      // 카카오맵: 이름과 좌표로 핀을 꽂아 연다
      name: "카카오 지도",
      href: `https://map.kakao.com/link/map/${encodeURIComponent(label)},${store.lat},${store.lng}`,
      // 카카오 노랑 (#FEE500) + 검정 글자 (#191919)
      brandClass: "bg-[#FEE500] text-[#191919] hover:bg-[#f2da00]",
    },
  ];

  if (brand) {
    return (
      <div className="grid grid-cols-2 gap-2">
        {links.map(({ name, href, brandClass }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "barunpen-bold flex h-9 items-center justify-center gap-1.5 rounded-full text-[13px] transition-colors",
              brandClass,
            )}
          >
            <MapPinned className="size-4" strokeWidth={2.2} />
            {name}
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="flex overflow-hidden rounded-2xl border border-brand-cream bg-white">
      {links.map(({ name, href }, i) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "barunpen-bold flex h-11 flex-1 items-center justify-center gap-1.5 text-[13px] text-brand transition-colors hover:bg-brand-100",
            i > 0 && "border-l border-brand-cream",
          )}
        >
          <MapPinned className="size-4" strokeWidth={2.2} />
          {name}
        </a>
      ))}
    </div>
  );
}

/* ===== 공부 · 노트북 ===== */

/** 5단계 중 이 매장의 등급을 칠해서 보여주고, 아래에 설명을 적는다 */
export function StudySection({ study }: { study: string[] }) {
  if (study.length === 0) return null;
  const { level, notes } = parseStudy(study);

  return (
    <Section icon={Laptop} title="공부 · 노트북">
      {level && (
        <LevelScale
          label="공부 등급"
          levels={STUDY_LEVELS}
          current={level}
          bad={GRADES.study.bad}
        />
      )}
      <BulletList items={notes} className={cn(level && "mt-2.5")} />
    </Section>
  );
}

/* ===== 3. 주차 안내 ===== */

/** 화면에 보여줄 주차 문구 */
function parkingLines(parking: StoreParking): string[] {
  // 새 형식: parking 배열에 적힌 글을 고치거나 빼지 않고 순서 그대로
  // (첫 줄 "주차 편리, 설명"의 등급은 칸으로 보여주므로 설명만 남긴다)
  if (parking.notes.length > 0)
    return parseGrade("parking", parking.notes).notes;

  // 예전 형식: 항목별로 나뉜 값 앞에 항목 이름을 붙인다
  const rows: [string, string | null][] = [
    ["주차 대수", parking.spaces],
    ["주차장 위치", parking.location],
    ["무료 조건", parking.condition],
    ["초과 요금", parking.method?.replace(/^초과\s*시\s*/, "") ?? null],
    ["정산 방법", parking.payment],
  ];
  const details = rows
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);

  if (parking.memo)
    return [...details, ...cleanLines(parking.memo.replaceAll(" / ", "\n"))];
  if (details.length > 0) return details;
  // 정리된 칸이 하나도 없으면 원본 안내 문구를 번호만 떼고 보여준다
  return cleanLines(parking.raw ?? "").filter(
    (line) => !/^주차\s*(불)?가능$/.test(line),
  );
}

export function ParkingSection({ parking }: { parking: StoreParking | null }) {
  if (!parking) return null;
  const lines = parkingLines(parking);
  if (!parking.available && !parking.raw && lines.length === 0) return null;

  const canPark = parking.available === "주차가능";
  const level = getParkingLevel(parking);

  return (
    <Section
      icon={SquareParking}
      title="주차 안내"
      badge={
        <span
          className={cn(
            "barunpen-bold rounded-full px-2.5 py-0.5 text-[11px]",
            canPark ? "bg-brand text-white" : "bg-muted text-muted-foreground",
          )}
        >
          {canPark
            ? parking.fee === "조건부무료"
              ? "조건부 무료"
              : (parking.fee ?? "주차 가능")
            : "주차 불가"}
        </span>
      }
    >
      {level && (
        <LevelScale
          label="주차 등급"
          levels={PARKING_LEVELS}
          current={level}
          bad={GRADES.parking.bad}
        />
      )}

      <BulletList items={lines} className={cn(level && "mt-2.5")} />

      {!canPark && lines.length === 0 && (
        <p className={cn(level && "mt-2.5")}>
          매장 전용 주차장이 없어요. 주변 공영주차장을 이용해 주세요.
        </p>
      )}
    </Section>
  );
}

/* ===== 공통 ===== */

/** 제목(아이콘 + 글자 + 뱃지)이 있는 흰 카드 */
function Section({
  icon: Icon,
  title,
  badge,
  children,
}: {
  icon: LucideIcon;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={cn(CARD, "px-4 py-3.5")}>
      <h3 className="barunpen-bold mb-2.5 flex items-center gap-2 text-[15px] text-brand-dark">
        <span className="grid size-7 place-items-center rounded-full bg-brand-100 text-brand">
          <Icon className="size-4" strokeWidth={2.2} />
        </span>
        {title}
        {badge && <span className="ml-auto">{badge}</span>}
      </h3>
      <div
        data-slot="section-body"
        className="barunpen-regular text-[13px] leading-relaxed break-keep text-brand-dark/80"
      >
        {children}
      </div>
    </section>
  );
}

/** 등급 줄: 단계를 나란히 놓고 이 매장의 등급만 칠한다 (좋은 등급은 초록, 나쁜 등급은 밤색) */
function LevelScale({
  label,
  levels,
  current,
  bad,
  className,
}: {
  label: string;
  levels: readonly string[];
  current: string;
  bad: readonly string[];
  className?: string;
}) {
  return (
    <ol
      aria-label={`${label}: ${current}`}
      className={cn("flex gap-1 rounded-full bg-brand-50 p-1", className)}
    >
      {levels.map((level) => (
        <li
          key={level}
          aria-current={level === current || undefined}
          className={cn(
            "flex-1 rounded-full py-1 text-center text-[12px] leading-4",
            level === current ? "barunpen-bold text-white" : "text-brand/40",
            level === current && (bad.includes(level) ? "bg-bean" : "bg-brand"),
          )}
        >
          {level}
        </li>
      ))}
    </ol>
  );
}

/** 아이콘 + 글자 칸을 2열로 */
function IconGrid({ items }: { items: { label: string; icon: LucideIcon }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-1.5">
      {items.map(({ label, icon: Icon }) => (
        <li
          key={label}
          className="flex items-center gap-2 rounded-xl bg-brand-50 px-2.5 py-2 text-brand-dark"
        >
          <Icon
            aria-hidden="true"
            className="size-4 shrink-0 text-brand"
            strokeWidth={2}
          />
          <span className="leading-tight">{label}</span>
        </li>
      ))}
    </ul>
  );
}

/** 점 목록 */
function BulletList({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <ul className={cn("space-y-1.5", className)}>
      {items.map((line, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-1.75 size-1.5 shrink-0 rounded-full bg-brand/40" />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

function InfoLine({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon aria-hidden="true" className="size-3.5 shrink-0 text-brand/60" />
      <dt className="w-8 shrink-0 text-brand/70">{label}</dt>
      <dd className="text-brand-dark">{children}</dd>
    </div>
  );
}
