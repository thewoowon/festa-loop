/**
 * 시뮬레이션 엔진에 주입할 RegionalDemandSignal을 API 또는 mock에서 조회
 *
 * 우선순위:
 * 1. KTO API (KTO_API_KEY 설정 시)
 * 2. mock 데이터 (fallback)
 */

import { getAreaCode, getMonthSeason } from "./area-codes";
import {
  fetchRegionalDemand,
  fetchDemandIntensity,
  fetchTourismDiversity,
  fetchConcentrationPrediction,
  hasApiKey,
} from "./kto-client";
import { mockRegionalDemand, mockOverflowDestinations } from "./mock";
import type { RegionalDemandSignal, RelatedDestination } from "./types";

function normalizeIndex(raw: string | number | undefined, scale = 100): number {
  const n = Number(raw ?? 0);
  if (isNaN(n)) return 0.5;
  // API 값이 0~100 스케일이면 0~1로 정규화, 이미 0~1이면 그대로
  return scale > 1 ? Math.min(1, n / scale) : Math.min(1, Math.max(0, n));
}

export async function getRegionalDemandSignal(
  municipality: string,
  region: string,
  startDate: Date
): Promise<RegionalDemandSignal> {
  const season = getMonthSeason(startDate.getMonth() + 1);
  const areaCd = getAreaCode(region);

  if (!hasApiKey() || !areaCd) {
    return { ...mockRegionalDemand(municipality, season), source: "mock" };
  }

  // 축제 날짜 기준 전년도 동월 데이터 사용 (예측보다 안정적)
  const year = String(startDate.getFullYear() - 1);
  const month = String(startDate.getMonth() + 1).padStart(2, "0");

  const [demandRaw, intensityRaw, diversityRaw, concentrationRaw] =
    await Promise.allSettled([
      fetchRegionalDemand(areaCd, year, month),
      fetchDemandIntensity(areaCd, year, month),
      fetchTourismDiversity(areaCd, year, month),
      fetchConcentrationPrediction(areaCd),
    ]);

  // API 파싱 실패 시 mock fallback
  const fallback = mockRegionalDemand(municipality, season);

  try {
    const demand = demandRaw.status === "fulfilled" ? demandRaw.value : null;
    const intensity = intensityRaw.status === "fulfilled" ? intensityRaw.value : null;
    const diversity = diversityRaw.status === "fulfilled" ? diversityRaw.value : null;
    const concentration =
      concentrationRaw.status === "fulfilled" ? concentrationRaw.value : null;

    // 각 API에서 첫 번째 아이템 추출
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const di = (demand as any)?.response?.body?.items?.item?.[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ii = (intensity as any)?.response?.body?.items?.item?.[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dvi = (diversity as any)?.response?.body?.items?.item?.[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ci = (concentration as any)?.response?.body?.items?.item?.[0];

    const baseDemandIndex = di
      ? Math.min(10, normalizeIndex(di.tourDemandIndex, 100) * 10)
      : fallback.baseDemandIndex;

    const demandIntensity = ii
      ? normalizeIndex(ii.demandIntensityIndex, 100)
      : fallback.demandIntensity;

    const diversityIndex = dvi
      ? normalizeIndex(dvi.touristDiversityIndex, 100)
      : fallback.diversityIndex;

    const concentrationPrediction = ci
      ? normalizeIndex(ci.concentrationRate, 100)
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
  // 현재는 mock 반환, API 연동 시 fetchAreaBasedTourList 결과로 대체
  const raw = mockOverflowDestinations(municipality);
  return raw.map((d, i) => ({
    id: String(i),
    name: d.name,
    address: `${region} ${municipality}`,
    tags: d.tags,
    distance: d.distance,
    category: "관광지",
  }));
}
