"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

// ==========================================================
// 지도 화면 (/map): 네이버 지도
// - 지도 키: .env.local의 NEXT_PUBLIC_NAVER_MAP_CLIENT_ID
// - 네이버 클라우드 콘솔 → 지도 키의 Web 서비스 URL에 접속 주소를 등록해야 지도가 나와요.
//   (http://localhost:3000, https://sbuckzoa.com)
// ==========================================================

const NAVER_MAP_CLIENT_ID = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID ?? "";
const NAVER_MAP_SCRIPT = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${NAVER_MAP_CLIENT_ID}`;

/** 처음 보여줄 위치: 서울 시청 */
const DEFAULT_CENTER = { lat: 37.5666103, lng: 126.9783882 };

/** 확대 레벨 (숫자가 클수록 가까이) */
const DEFAULT_ZOOM = 15;
const MIN_ZOOM = 7;
const MAX_ZOOM = 21;

export function PageMap() {
  const containerRef = useRef<HTMLDivElement>(null); // 지도가 그려질 영역
  const mapRef = useRef<naver.maps.Map | null>(null); // 만들어진 지도

  // 지도 만들기: 스크립트를 처음 받았을 때 + 다른 페이지에서 돌아올 때마다 실행돼요.
  const createMap = () => {
    if (!containerRef.current || mapRef.current) return;

    mapRef.current = new naver.maps.Map(containerRef.current, {
      center: new naver.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
      zoom: DEFAULT_ZOOM,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
    });
  };

  // 화면을 떠날 때 지도 정리 (메모리 누수 방지)
  useEffect(() => {
    return () => {
      mapRef.current?.destroy();
      mapRef.current = null;
    };
  }, []);

  return (
    <>
      <Script id="naver-map" src={NAVER_MAP_SCRIPT} strategy="afterInteractive" onReady={createMap} />
      <div ref={containerRef} className="h-dvh w-full" aria-label="스타벅스 매장 지도" role="region" />
    </>
  );
}
