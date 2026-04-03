import type { OverflowDestination, RegionalDemandSignal } from "../types";

const REGIONAL_DATA: RegionalDemandSignal[] = [
  // 김천 (경상북도)
  { municipality: "김천시", season: "spring", baseDemandIndex: 6.5, demandIntensity: 0.72, diversityIndex: 0.65, concentrationPrediction: 0.78 },
  { municipality: "김천시", season: "summer", baseDemandIndex: 5.8, demandIntensity: 0.65, diversityIndex: 0.60, concentrationPrediction: 0.70 },
  { municipality: "김천시", season: "fall", baseDemandIndex: 7.2, demandIntensity: 0.80, diversityIndex: 0.70, concentrationPrediction: 0.82 },
  { municipality: "김천시", season: "winter", baseDemandIndex: 4.5, demandIntensity: 0.55, diversityIndex: 0.50, concentrationPrediction: 0.60 },
  // 전주 (전라북도)
  { municipality: "전주시", season: "spring", baseDemandIndex: 8.2, demandIntensity: 0.88, diversityIndex: 0.82, concentrationPrediction: 0.85 },
  { municipality: "전주시", season: "summer", baseDemandIndex: 7.5, demandIntensity: 0.82, diversityIndex: 0.78, concentrationPrediction: 0.80 },
  { municipality: "전주시", season: "fall", baseDemandIndex: 8.8, demandIntensity: 0.92, diversityIndex: 0.85, concentrationPrediction: 0.88 },
  { municipality: "전주시", season: "winter", baseDemandIndex: 6.0, demandIntensity: 0.68, diversityIndex: 0.65, concentrationPrediction: 0.72 },
  // 강릉 (강원도)
  { municipality: "강릉시", season: "spring", baseDemandIndex: 7.8, demandIntensity: 0.85, diversityIndex: 0.80, concentrationPrediction: 0.80 },
  { municipality: "강릉시", season: "summer", baseDemandIndex: 9.2, demandIntensity: 0.95, diversityIndex: 0.88, concentrationPrediction: 0.92 },
  { municipality: "강릉시", season: "fall", baseDemandIndex: 7.0, demandIntensity: 0.78, diversityIndex: 0.75, concentrationPrediction: 0.78 },
  { municipality: "강릉시", season: "winter", baseDemandIndex: 8.5, demandIntensity: 0.90, diversityIndex: 0.82, concentrationPrediction: 0.85 },
  // 기타 지역 기본값
  { municipality: "default", season: "spring", baseDemandIndex: 5.5, demandIntensity: 0.65, diversityIndex: 0.60, concentrationPrediction: 0.65 },
  { municipality: "default", season: "summer", baseDemandIndex: 5.8, demandIntensity: 0.68, diversityIndex: 0.62, concentrationPrediction: 0.68 },
  { municipality: "default", season: "fall", baseDemandIndex: 6.0, demandIntensity: 0.70, diversityIndex: 0.65, concentrationPrediction: 0.70 },
  { municipality: "default", season: "winter", baseDemandIndex: 4.5, demandIntensity: 0.55, diversityIndex: 0.55, concentrationPrediction: 0.58 },
];

const OVERFLOW_DESTINATIONS: Record<string, OverflowDestination[]> = {
  김천시: [
    { name: "직지사", tags: ["문화", "역사", "저강도 대안"], distance: "8km" },
    { name: "황악산 자연휴양림", tags: ["아웃도어", "가족친화", "저강도 대안"], distance: "12km" },
    { name: "김천 레포츠공원", tags: ["아웃도어", "가족친화"], distance: "3km" },
    { name: "부항댐 생태공원", tags: ["자연", "사진명소"], distance: "20km" },
    { name: "구성 온천", tags: ["웰니스", "보완활동"], distance: "15km" },
  ],
  전주시: [
    { name: "전주 한옥마을", tags: ["전통문화", "음식", "보완활동"], distance: "2km" },
    { name: "덕진공원", tags: ["자연", "저강도 대안", "가족친화"], distance: "4km" },
    { name: "완산칠봉꽃동산", tags: ["자연", "사진명소"], distance: "6km" },
    { name: "전주동물원", tags: ["가족친화", "저강도 대안"], distance: "5km" },
    { name: "모악산 도립공원", tags: ["아웃도어", "자연"], distance: "18km" },
  ],
  강릉시: [
    { name: "경포해변", tags: ["해변", "아웃도어", "분산 필요"], distance: "5km" },
    { name: "오죽헌", tags: ["역사", "문화", "저강도 대안"], distance: "3km" },
    { name: "주문진 수산시장", tags: ["음식", "보완활동"], distance: "20km" },
    { name: "정동진", tags: ["명소", "사진", "분산 필요"], distance: "30km" },
    { name: "강릉커피거리", tags: ["음식", "카페", "보완활동"], distance: "2km" },
  ],
};

export function mockRegionalDemand(
  municipality: string,
  season: "spring" | "summer" | "fall" | "winter"
): RegionalDemandSignal {
  const match = REGIONAL_DATA.find(
    (d) => d.municipality === municipality && d.season === season
  );
  if (match) return match;

  // 기본값 fallback
  return REGIONAL_DATA.find((d) => d.municipality === "default" && d.season === season)!;
}

export function mockOverflowDestinations(municipality: string): OverflowDestination[] {
  return OVERFLOW_DESTINATIONS[municipality] ?? OVERFLOW_DESTINATIONS["전주시"];
}
