import type {
  FestivalCategory,
  IterationAssumptions,
  RiskLevel,
  SimulationResult,
} from "../types";
import type { RegionalDemandSignal } from "../tourism-data/types";
import { mockRegionalDemand, mockOverflowDestinations } from "../tourism-data/mock";

const CATEGORY_WEIGHT: Record<FestivalCategory, number> = {
  food: 1.3,
  culture: 1.1,
  traditional: 1.0,
  music: 1.2,
  outdoor: 0.9,
  wellness: 0.8,
  family: 1.1,
  "local-specialty": 1.0,
};

function getSeasonFromMonth(month: number): "spring" | "summer" | "fall" | "winter" {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "fall";
  return "winter";
}

function scoreToRisk(score: number): RiskLevel {
  if (score < 40) return "low";
  if (score < 60) return "medium";
  if (score < 80) return "high";
  return "very_high";
}

export function calculateDemandScore(
  assumptions: IterationAssumptions,
  category: FestivalCategory,
  regional: RegionalDemandSignal
): number {
  const base = regional.baseDemandIndex * regional.demandIntensity * 10;
  const categoryMult = CATEGORY_WEIGHT[category] ?? 1.0;
  const audienceFactor = assumptions.targetAudienceSize * 2;
  const awarenessBoost = assumptions.localAwarenessLevel * 1.5;
  const marketingBoost = assumptions.marketingIntensity * 2;
  const viralBoost = assumptions.viralPotential * 2.5;
  const linkageBoost = assumptions.nearbyTourismLinkage * 1.5;
  const seasonalBoost = assumptions.seasonalBoost * 1.2;

  const raw =
    (base * categoryMult +
      audienceFactor +
      awarenessBoost +
      marketingBoost +
      viralBoost +
      linkageBoost +
      seasonalBoost) *
    (regional.diversityIndex * 0.5 + 0.5);

  return Math.min(100, Math.round(raw));
}

export function calculateCapacityPressure(
  demandScore: number,
  venueCapacityIndex: number
): number {
  const pressure = (demandScore / (venueCapacityIndex * 10)) * 100;
  return Math.min(100, Math.round(pressure));
}

export function calculatePeakRisk(
  capacityPressure: number,
  regional: RegionalDemandSignal
): number {
  const peak = capacityPressure * (regional.concentrationPrediction * 0.3 + 0.7);
  return Math.min(100, Math.round(peak));
}

export function calculateOperationalRisk(
  peakRisk: number,
  assumptions: IterationAssumptions
): number {
  const staffingInverse = (10 - assumptions.staffingReadiness) * 2;
  const supplyInverse = (10 - assumptions.foodServiceReadiness) * 1.5;
  const overflowInverse = (10 - assumptions.overflowHandlingReadiness) * 1.5;
  const raw = peakRisk * 0.6 + staffingInverse + supplyInverse + overflowInverse;
  return Math.min(100, Math.round(raw));
}

export function generateScenarios(
  demandScore: number,
  baseVisitors: number
): SimulationResult["scenarioSummary"] {
  const conservativeVisitors = Math.round(baseVisitors * 0.75);
  const aggressiveVisitors = Math.round(baseVisitors * 1.3);

  return [
    {
      name: "conservative",
      estimatedVisitors: conservativeVisitors,
      risk: scoreToRisk(demandScore * 0.7),
      attendanceScore: Math.round(demandScore * 0.7),
    },
    {
      name: "baseline",
      estimatedVisitors: baseVisitors,
      risk: scoreToRisk(demandScore),
      attendanceScore: demandScore,
    },
    {
      name: "aggressive",
      estimatedVisitors: aggressiveVisitors,
      risk: scoreToRisk(Math.min(100, demandScore * 1.3)),
      attendanceScore: Math.min(100, Math.round(demandScore * 1.3)),
    },
  ];
}

export function generateResourceRecommendations(
  operationalRisk: number,
  peakRisk: number,
  overflowReadiness: number
): SimulationResult["recommendations"] {
  const staffing =
    operationalRisk > 70 ? "high" : operationalRisk > 45 ? "medium" : "low";
  const supplyReadiness =
    peakRisk > 70 ? "expanded" : peakRisk > 45 ? "standard" : "conservative";
  const overflowStrategy =
    peakRisk > 75 || overflowReadiness < 4
      ? "strongly_recommended"
      : peakRisk > 50
      ? "recommended"
      : "not_needed";
  const communications =
    operationalRisk > 70 ? "crisis_ready" : operationalRisk > 45 ? "enhanced" : "standard";

  return { staffing, supplyReadiness, overflowStrategy, communications };
}

export function buildDrivers(
  assumptions: IterationAssumptions,
  demandScore: number,
  category: FestivalCategory,
  regional: RegionalDemandSignal
): string[] {
  const drivers: string[] = [];
  if (assumptions.viralPotential >= 7) drivers.push("높은 바이럴 잠재력");
  if (assumptions.nearbyTourismLinkage >= 7) drivers.push("강한 인근 관광 연계");
  if (assumptions.marketingIntensity >= 7) drivers.push("적극적 마케팅 계획");
  if (assumptions.seasonalBoost >= 7) drivers.push("성수기 시즌 효과");
  if (CATEGORY_WEIGHT[category] >= 1.2) drivers.push(`${category} 카테고리 높은 수요`);
  if (assumptions.venueCapacityIndex <= 4) drivers.push("제한적 행사장 수용 인원");
  if (assumptions.staffingReadiness <= 4) drivers.push("인력 준비 부족");
  if (assumptions.foodServiceReadiness <= 4) drivers.push("음식·서비스 공급 준비 미흡");
  if (demandScore >= 70) drivers.push("높은 지역 관광 수요 지수");
  if (regional.source === "api") drivers.push("실제 관광공사 데이터 기반");
  if (drivers.length === 0) drivers.push("전반적으로 균형잡힌 계획");
  return drivers;
}

/**
 * 순수 동기 시뮬레이션 (Server Action 내부, seed 등에서 사용)
 * regional 신호를 직접 주입받음
 */
export function runSimulation(
  assumptions: IterationAssumptions,
  municipality: string,
  category: FestivalCategory,
  startDate: Date,
  regionalOverride?: RegionalDemandSignal
): SimulationResult {
  const season = getSeasonFromMonth(startDate.getMonth() + 1);
  const regional = regionalOverride ?? {
    ...mockRegionalDemand(municipality, season),
    source: "mock" as const,
  };

  const demandScore = calculateDemandScore(assumptions, category, regional);
  const capacityPressure = calculateCapacityPressure(demandScore, assumptions.venueCapacityIndex);
  const peakRisk = calculatePeakRisk(capacityPressure, regional);
  const operationalRisk = calculateOperationalRisk(peakRisk, assumptions);

  const baseVisitors = Math.round(
    assumptions.venueCapacityIndex * 1000 * (demandScore / 100) * 1.5
  );
  const scenarios = generateScenarios(demandScore, baseVisitors);
  const recommendations = generateResourceRecommendations(
    operationalRisk,
    peakRisk,
    assumptions.overflowHandlingReadiness
  );
  const drivers = buildDrivers(assumptions, demandScore, category, regional);
  const overflowDestinations = mockOverflowDestinations(municipality);

  return {
    attendanceEstimate: {
      min: scenarios[0].estimatedVisitors,
      baseline: scenarios[1].estimatedVisitors,
      max: scenarios[2].estimatedVisitors,
    },
    scores: {
      demand: demandScore,
      capacityPressure,
      peakRisk,
      operationalRisk,
    },
    riskLevel: scoreToRisk(operationalRisk),
    recommendations,
    scenarioSummary: scenarios,
    drivers,
    overflowDestinations,
    dataSource: regional.source,
  };
}
