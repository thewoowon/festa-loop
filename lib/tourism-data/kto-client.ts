/**
 * 한국관광공사 TourAPI 클라이언트
 * 공공데이터포털 인코딩 키를 URL에 직접 삽입 (이중 인코딩 방지)
 */

import type {
  KTOSvcDemRaw,
  KTOCulResDemRaw,
  KTOSjrnDsRaw,
  KTOExpDsRaw,
  KTOTouDivRaw,
  KTOCnctrRateRaw,
  KTORlteRaw,
  KTOVisitorRaw,
} from "./types";

// 인코딩 키를 URL에 직접 삽입 (searchParams.set() 사용 시 이중 인코딩 발생)
const ENCODING_KEY = process.env.KTO_ENCODING_API_KEY;

export function hasApiKey(): boolean {
  return !!ENCODING_KEY && ENCODING_KEY !== "YOUR_API_KEY_HERE";
}

async function ktoFetch<T>(
  baseUrl: string,
  endpoint: string,
  params: Record<string, string>
): Promise<T | null> {
  if (!hasApiKey()) return null;

  const queryParams = new URLSearchParams({
    MobileOS: "ETC",
    MobileApp: "FESTA_LOOP",
    _type: "json",
    numOfRows: "10",
    pageNo: "1",
    ...params,
  });

  const rawUrl = `${baseUrl}/${endpoint}?serviceKey=${ENCODING_KEY}&${queryParams.toString()}`;

  try {
    const res = await fetch(rawUrl, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const SVC_DEM = "https://apis.data.go.kr/B551011/AreaTarResDemService";
const DEM_DS  = "https://apis.data.go.kr/B551011/AreaTarDemDsService";
const DIV     = "https://apis.data.go.kr/B551011/AreaTarDivService";
const CNCTR   = "https://apis.data.go.kr/B551011/TatsCnctrRateService";
const RLTE    = "https://apis.data.go.kr/B551011/TarRlteTarService1";
const DATALAB = "https://apis.data.go.kr/B551011/DataLabService";

// ─── 1. 지역별 관광 서비스 수요 (SNS 언급량, 소비액, 내비 검색량) ──────────
export async function fetchSvcDem(areaCd: string, signguCd: string, baseYm: string) {
  return ktoFetch<KTOSvcDemRaw>(SVC_DEM, "areaTarSvcDemList", {
    areaCd, signguCd, baseYm, tarSvcDemIxCd: "11",
  });
}

// ─── 2. 지역별 문화 자원 수요 (내비 문화관광 유형 검색량) ────────────────────
export async function fetchCulResDem(areaCd: string, signguCd: string, baseYm: string) {
  return ktoFetch<KTOCulResDemRaw>(SVC_DEM, "areaCulResDemList", {
    areaCd, signguCd, baseYm, culResDemIxCd: "12",
  });
}

// ─── 3. 지역별 관광 체류 강도 (타권역 방문자 비중, 숙박 비중) ────────────────
export async function fetchSjrnDs(areaCd: string, signguCd: string, baseYm: string) {
  return ktoFetch<KTOSjrnDsRaw>(DEM_DS, "areaTarSjrnDsList", {
    areaCd, signguCd, baseYm, tarSjrnDsIxCd: "21",
  });
}

// ─── 4. 지역별 관광 소비 강도 (외지인 소비액, 방문 소비액) ──────────────────
export async function fetchExpDs(areaCd: string, signguCd: string, baseYm: string) {
  return ktoFetch<KTOExpDsRaw>(DEM_DS, "areaTarExpDsList", {
    areaCd, signguCd, baseYm, tarExpDsIxCd: "22",
  });
}

// ─── 5. 지역별 관광객 다양성 (연령대별 방문객 수) ───────────────────────────
export async function fetchTouDiv(areaCd: string, signguCd: string, baseYm: string) {
  return ktoFetch<KTOTouDivRaw>(DIV, "areaTouDivList", {
    areaCd, signguCd, baseYm, touDivIxCd: "31",
  });
}

// ─── 6. 관광지 집중률 방문자 추이 예측 (향후 30일) ──────────────────────────
export async function fetchCnctrRate(areaCd: string, signguCd: string) {
  return ktoFetch<KTOCnctrRateRaw>(CNCTR, "tatsCnctrRatedList", {
    areaCd, signguCd, numOfRows: "5",
  });
}

// ─── 7. 관광지별 연관 관광지 (지역 기반) ────────────────────────────────────
export async function fetchRlteList(areaCd: string, signguCd: string, baseYm: string) {
  return ktoFetch<KTORlteRaw>(RLTE, "areaBasedList1", {
    areaCd, signguCd, baseYm, numOfRows: "5",
  });
}

// ─── 8. 기초 지자체 방문자수 빅데이터 ───────────────────────────────────────
export async function fetchVisitorCount(signguCode: string, startYmd: string, endYmd: string) {
  return ktoFetch<KTOVisitorRaw>(DATALAB, "locgoRegnVisitrDDList", {
    startYmd, endYmd, numOfRows: "100",
  });
}

// ─── 시군구별 외지인 방문자수 집계 ───────────────────────────────────────────
// touDivCd=2 (외지인)만 필터링하여 합산
export async function fetchTotalOutsiderVisitors(
  signguCode: string,
  startYmd: string,
  endYmd: string
): Promise<number | null> {
  const raw = await fetchVisitorCount(signguCode, startYmd, endYmd);
  const items = raw?.response?.body?.items?.item;
  if (!items || items.length === 0) return null;

  const total = items
    .filter((item) => item.signguCode === signguCode && item.touDivCd === "2")
    .reduce((sum, item) => sum + parseFloat(item.touNum || "0"), 0);

  return Math.round(total);
}
