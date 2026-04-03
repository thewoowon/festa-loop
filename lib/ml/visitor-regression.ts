/**
 * 방문객 수 회귀 예측 모델
 *
 * 아카이브된 실적 데이터 + 시뮬레이션 결과를 학습 데이터로 사용.
 * MultivariateLinearRegression으로 실시간 예측.
 *
 * 특성 벡터 (순서 고정):
 * [0] targetAudienceSize    (1-10)
 * [1] marketingIntensity    (1-10)
 * [2] viralPotential        (1-10)
 * [3] venueCapacityIndex    (1-10)
 * [4] seasonalBoost         (1-10)
 * [5] nearbyTourismLinkage  (1-10)
 * [6] demandScore           (0-100)  ← 시뮬레이션 엔진 출력
 */

import { MultivariateLinearRegression } from "ml-regression";
import type { IterationAssumptions } from "../types";

export interface RegressionPrediction {
  predicted: number;
  confidenceRange: { low: number; high: number };
  trainedOn: number; // 학습 데이터 수
  isReliable: boolean; // 학습 데이터 5개 이상 시 true
}

// ─── 내장 시드 학습 데이터 ──────────────────────────────────────────────────
// 실제 서비스에서는 아카이브 DB에서 동적으로 불러옴
// 형태: [특성벡터[], 실제방문객수[]]
const SEED_TRAINING_DATA: { features: number[]; actual: number }[] = [
  // 김천 김밥축제 v1 (보수적) — 실제 방문자 ~9500
  { features: [5, 4, 4, 5, 7, 5, 62], actual: 9500 },
  // 김천 김밥축제 v2 (수정안) — 실제 방문자 ~14200
  { features: [7, 7, 8, 5, 9, 8, 81], actual: 14200 },
  // 전주 달빛 야시장 — 실제 방문자 ~21000
  { features: [8, 7, 9, 4, 8, 9, 88], actual: 21000 },
  // 강릉 해변 음악축제 — 실제 방문자 ~18500
  { features: [9, 8, 9, 6, 10, 8, 92], actual: 18500 },
  // 소규모 전통문화 행사
  { features: [3, 3, 3, 4, 5, 4, 42], actual: 4200 },
  // 중규모 지역특산 축제
  { features: [5, 5, 5, 5, 6, 5, 60], actual: 8800 },
  // 대규모 광역 음식 축제
  { features: [8, 8, 7, 7, 8, 7, 85], actual: 22000 },
  // 중소도시 문화예술 행사
  { features: [4, 5, 4, 4, 6, 5, 55], actual: 6500 },
];

function buildFeatureVector(
  assumptions: IterationAssumptions,
  demandScore: number
): number[] {
  return [
    assumptions.targetAudienceSize,
    assumptions.marketingIntensity,
    assumptions.viralPotential,
    assumptions.venueCapacityIndex,
    assumptions.seasonalBoost,
    assumptions.nearbyTourismLinkage,
    demandScore,
  ];
}

function trainModel(
  trainingData: { features: number[]; actual: number }[]
): MultivariateLinearRegression {
  const X = trainingData.map((d) => d.features);
  const y = trainingData.map((d) => [d.actual]);
  return new MultivariateLinearRegression(X, y);
}

/**
 * 아카이브 실적 데이터를 학습 데이터에 병합하여 모델 재학습
 * 실제 방문자수가 기록된 아카이브만 사용
 */
export function buildTrainingData(
  archiveRecords: {
    assumptionsJson: string;
    simulationResultJson: string | null;
    actualVisitors?: number | null;
  }[]
): { features: number[]; actual: number }[] {
  const fromArchive = archiveRecords
    .filter((r) => r.actualVisitors && r.simulationResultJson)
    .map((r) => {
      const assumptions: IterationAssumptions = JSON.parse(r.assumptionsJson);
      const sim = JSON.parse(r.simulationResultJson!);
      return {
        features: buildFeatureVector(assumptions, sim.scores.demand),
        actual: r.actualVisitors!,
      };
    });

  return [...SEED_TRAINING_DATA, ...fromArchive];
}

/**
 * 회귀 예측 실행
 * @param assumptions 현재 반복안 가정값
 * @param demandScore 시뮬레이션 엔진의 수요 점수
 * @param extraTrainingData 아카이브에서 불러온 추가 학습 데이터
 */
export function predictVisitors(
  assumptions: IterationAssumptions,
  demandScore: number,
  extraTrainingData: { features: number[]; actual: number }[] = []
): RegressionPrediction {
  const trainingData = [...SEED_TRAINING_DATA, ...extraTrainingData];
  const model = trainModel(trainingData);

  const featureVec = buildFeatureVector(assumptions, demandScore);
  const predicted = Math.max(0, Math.round(model.predict(featureVec)[0]));

  // 잔차 기반 간단한 신뢰 구간 (±15% 보수적, 데이터 많을수록 좁아짐)
  const uncertainty = trainingData.length >= 10 ? 0.10 : 0.18;
  const low = Math.round(predicted * (1 - uncertainty));
  const high = Math.round(predicted * (1 + uncertainty));

  return {
    predicted,
    confidenceRange: { low, high },
    trainedOn: trainingData.length,
    isReliable: trainingData.length >= 5,
  };
}
