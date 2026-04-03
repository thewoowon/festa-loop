/**
 * 한국관광공사 TourAPI 클라이언트
 * https://apis.data.go.kr/B551011/
 *
 * API 키는 .env.local의 KTO_API_KEY에 설정
 * 미설정 시 mock 데이터로 fallback
 */

const BASE_URL = "https://apis.data.go.kr/B551011";
const API_KEY = process.env.KTO_API_KEY;

function hasApiKey(): boolean {
  return !!API_KEY && API_KEY !== "YOUR_API_KEY_HERE";
}

async function ktoFetch<T>(
  endpoint: string,
  params: Record<string, string>
): Promise<T | null> {
  if (!hasApiKey()) return null;

  const url = new URL(`${BASE_URL}/${endpoint}`);
  url.searchParams.set("serviceKey", API_KEY!);
  url.searchParams.set("MobileOS", "ETC");
  url.searchParams.set("MobileApp", "FESTA_LOOP");
  url.searchParams.set("_type", "json");
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  try {
    const res = await fetch(url.toString(), {
      next: { revalidate: 86400 }, // 하루 캐시 (공공데이터는 자주 변하지 않음)
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ─── 1. 지역별 관광 자원 수요 ────────────────────────────────────────────────
export async function fetchRegionalDemand(areaCd: string, year: string, month: string) {
  return ktoFetch("TouristResourceDemandService/getTouristResourceDemandList", {
    areaCd,
    year,
    month,
    numOfRows: "1",
    pageNo: "1",
  });
}

// ─── 2. 지역별 관광 수요 강도 ────────────────────────────────────────────────
export async function fetchDemandIntensity(areaCd: string, year: string, month: string) {
  return ktoFetch("TourismDemandIntensityService/getTourismDemandIntensityList", {
    areaCd,
    year,
    month,
    numOfRows: "1",
    pageNo: "1",
  });
}

// ─── 3. 지역별 관광 다양성 ───────────────────────────────────────────────────
export async function fetchTourismDiversity(areaCd: string, year: string, month: string) {
  return ktoFetch("TourismDiversityService/getTourismDiversityList", {
    areaCd,
    year,
    month,
    numOfRows: "1",
    pageNo: "1",
  });
}

// ─── 4. 관광지 집중률 방문자 추이 예측 ──────────────────────────────────────
export async function fetchConcentrationPrediction(areaCd: string) {
  return ktoFetch("TourismConcentrationPredictionService/getTourismConcentrationPredictionList", {
    areaCd,
    numOfRows: "5",
    pageNo: "1",
  });
}

// ─── 5. 관광지별 연관 관광지 ─────────────────────────────────────────────────
export async function fetchRelatedDestinations(contentId: string, contentTypeId = "15") {
  return ktoFetch("KorService1/detailCommon1", {
    contentId,
    contentTypeId,
    defaultYN: "Y",
    firstImageYN: "Y",
    areacodeYN: "Y",
    addrinfoYN: "Y",
    mapinfoYN: "Y",
    numOfRows: "10",
    pageNo: "1",
  });
}

// ─── 6. 기초지자체 중심 관광지 ───────────────────────────────────────────────
export async function fetchCentralTouristSpots(areaCd: string, sigunguCd?: string) {
  return ktoFetch("CentralTouristSpotService/getCentralTouristSpotList", {
    areaCd,
    ...(sigunguCd ? { sigunguCd } : {}),
    numOfRows: "10",
    pageNo: "1",
  });
}

// ─── 7. 관광 빅데이터 방문자수 ───────────────────────────────────────────────
export async function fetchBigDataVisitorCount(areaCd: string, year: string, month: string) {
  return ktoFetch("TourismBigDataService/getTourismBigDataList", {
    areaCd,
    year,
    month,
    numOfRows: "1",
    pageNo: "1",
  });
}

// ─── 국문 관광정보 (지역기반 관광지 검색) ────────────────────────────────────
export async function fetchAreaBasedTourList(
  areaCd: string,
  sigunguCd: string,
  contentTypeId = "15" // 15=축제공연행사
) {
  return ktoFetch("KorService1/areaBasedList1", {
    areaCode: areaCd,
    sigunguCode: sigunguCd,
    contentTypeId,
    numOfRows: "10",
    pageNo: "1",
    arrange: "P", // 인기순
  });
}

export { hasApiKey };
