/**
 * 시뮬레이션 엔진에 주입할 RegionalDemandSignal을 API 또는 mock에서 조회
 *
 * 우선순위:
 * 1. KTO API (KTO_ENCODING_API_KEY 설정 시)
 * 2. mock 데이터 (fallback)
 */

import { getMunicipalityCode, getMonthSeason } from "./area-codes";
import {
  fetchSvcDem,
  fetchSjrnDs,
  fetchTouDiv,
  fetchCnctrRate,
  hasApiKey,
} from "./kto-client";
import { mockRegionalDemand, mockOverflowDestinations } from "./mock";
import type { RegionalDemandSignal, RelatedDestination } from "./types";

function toNumber(val: string | number | undefined): number {
  const n = Number(val ?? 0);
  return isNaN(n) ? 0 : n;
}

// API 값이 절대값(소비액, 방문자수 등)이므로 상대적 정규화
function normalize(val: number, max: number): number {
  return Math.min(1, Math.max(0, val / max));
}

export async function getRegionalDemandSignal(
  municipality: string,
  region: string,
  startDate: Date
): Promise<RegionalDemandSignal> {
  const season = getMonthSeason(startDate.getMonth() + 1);
  const codes = getMunicipalityCode(municipality);

  if (!hasApiKey() || !codes) {
    return { ...mockRegionalDemand(municipality, season), source: "mock" };
  }

  const { areaCd, signguCd } = codes;
  // 축제 날짜 기준 전년도 동월 데이터 사용 (예측보다 안정적)
  const baseYm = `${startDate.getFullYear() - 1}${String(startDate.getMonth() + 1).padStart(2, "0")}`;

  const [svcDemRes, sjrnDsRes, touDivRes, cnctrRes] = await Promise.allSettled([
    fetchSvcDem(areaCd, signguCd, baseYm),
    fetchSjrnDs(areaCd, signguCd, baseYm),
    fetchTouDiv(areaCd, signguCd, baseYm),
    fetchCnctrRate(areaCd, signguCd),
  ]);

  const fallback = mockRegionalDemand(municipality, season);

  try {
    // 각 API 첫 번째 아이템 추출
    const svcItem = svcDemRes.status === "fulfilled"
      ? svcDemRes.value?.response?.body?.items?.item?.[0]
      : null;
    const sjrnItem = sjrnDsRes.status === "fulfilled"
      ? sjrnDsRes.value?.response?.body?.items?.item?.[0]
      : null;
    const divItem = touDivRes.status === "fulfilled"
      ? touDivRes.value?.response?.body?.items?.item?.[0]
      : null;
    const cnctrItem = cnctrRes.status === "fulfilled"
      ? cnctrRes.value?.response?.body?.items?.item?.[0]
      : null;

    // baseDemandIndex: 관광 서비스 수요 지수값 (0~10 스케일로 변환)
    // tarSvcDemIxVal이 지수값 (보통 0~200 범위)
    const baseDemandIndex = svcItem
      ? Math.min(10, normalize(toNumber(svcItem.tarSvcDemIxVal), 200) * 10)
      : fallback.baseDemandIndex;

    // demandIntensity: 체류 강도 지수 (타권역 방문자 비중 등, 0~100%)
    const demandIntensity = sjrnItem
      ? normalize(toNumber(sjrnItem.tarSjrnDsIxVal), 100)
      : fallback.demandIntensity;

    // diversityIndex: 관광객 다양성 지수 (0~100)
    const diversityIndex = divItem
      ? normalize(toNumber(divItem.touDivIxVal), 100)
      : fallback.diversityIndex;

    // concentrationPrediction: 집중률 (0~100%)
    const concentrationPrediction = cnctrItem
      ? normalize(toNumber(cnctrItem.cnctrRate), 100)
      : fallback.concentrationPrediction;

    return {
      municipality,
      season,
      baseDemandIndex,
      demandIntensity,
      diversityIndex,
      concentrationPrediction,
      source: "api",
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return { ...fallback, source: "mock" };
  }
}

export async function getRelatedDestinations(
  municipality: string,
  region: string
): Promise<RelatedDestination[]> {
  const raw = mockOverflowDestinations(municipality);
  return raw.map((d, i) => ({
    id: String(i),
    name: d.name,
    regionName: `${region} ${municipality}`,
    tags: d.tags,
    distance: d.distance,
    category: "관광지",
    rank: i + 1,
  }));
}
