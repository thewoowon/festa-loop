/**
 * Claude API를 사용해 시뮬레이션 결과에 대한
 * AI 기획 검토 의견을 생성
 *
 * ANTHROPIC_API_KEY 미설정 시 fallback 텍스트 반환
 */

import Anthropic from "@anthropic-ai/sdk";
import type { SimulationResult, IterationAssumptions } from "../types";
import { RISK_LABEL, CATEGORY_LABEL } from "../utils/format";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function hasApiKey(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

export interface AIReview {
  summary: string;        // 2-3문장 핵심 요약
  concerns: string[];     // 주요 우려사항 2-3개
  suggestions: string[];  // 구체적 개선 제안 2-3개
  outlook: "positive" | "cautious" | "warning";
  generated: boolean;     // true = LLM 생성, false = fallback
}

function buildPrompt(
  assumptions: IterationAssumptions,
  simResult: SimulationResult,
  category: string,
  municipality: string
): string {
  const riskLabel = RISK_LABEL[simResult.riskLevel] ?? simResult.riskLevel;
  const categoryLabel = CATEGORY_LABEL[category] ?? category;

  return `당신은 지방자치단체 축제 기획 전문 컨설턴트입니다. 다음 축제 기획 시뮬레이션 결과를 검토하고 실무적인 의견을 제시하세요.

## 축제 개요
- 지역: ${municipality}
- 카테고리: ${categoryLabel}

## 기획 가정 (1-10 척도)
- 목표 관객 규모: ${assumptions.targetAudienceSize}
- 마케팅 강도: ${assumptions.marketingIntensity}
- 바이럴 잠재력: ${assumptions.viralPotential}
- 행사장 수용 지수: ${assumptions.venueCapacityIndex}
- 인력 준비도: ${assumptions.staffingReadiness}
- 음식·서비스 준비도: ${assumptions.foodServiceReadiness}
- 오버플로우 처리: ${assumptions.overflowHandlingReadiness}
- 시즌 효과: ${assumptions.seasonalBoost}

## 시뮬레이션 결과
- 예상 방문객: ${simResult.attendanceEstimate.min.toLocaleString()}~${simResult.attendanceEstimate.max.toLocaleString()}명 (기준 ${simResult.attendanceEstimate.baseline.toLocaleString()}명)
- 종합 위험도: ${riskLabel}
- 수요 지수: ${simResult.scores.demand} / 운영 위험: ${simResult.scores.operationalRisk}
- 주요 영향 요인: ${simResult.drivers.join(", ")}

## 준비 권고
- 인력: ${simResult.recommendations.staffing}
- 오버플로우 전략: ${simResult.recommendations.overflowStrategy}

다음 형식으로 응답하세요 (JSON):
{
  "summary": "2-3문장으로 이 기획안의 핵심 상황 요약 (기획자가 바로 이해할 수 있는 평이한 문어체)",
  "concerns": ["우려사항1", "우려사항2", "우려사항3"],
  "suggestions": ["구체적 개선제안1", "구체적 개선제안2", "구체적 개선제안3"],
  "outlook": "positive 또는 cautious 또는 warning 중 하나"
}

JSON만 응답하세요. 마크다운 코드블록 없이.`;
}

function fallbackReview(simResult: SimulationResult): AIReview {
  const risk = simResult.riskLevel;
  const baseline = simResult.attendanceEstimate.baseline;

  if (risk === "very_high") {
    return {
      summary: `이 기획안은 기준 방문객 ${baseline.toLocaleString()}명으로 매우 높은 집중 위험이 예측됩니다. 현재 운영 준비 수준으로는 과밀 상황 대응이 어려울 수 있습니다.`,
      concerns: [
        "행사장 수용 인원 대비 예상 방문객이 지나치게 높습니다",
        "오버플로우 처리 준비가 미흡하면 안전 문제로 이어질 수 있습니다",
        "인력·음식 공급이 피크 시간대를 감당하기 어려울 수 있습니다",
      ],
      suggestions: [
        "행사장 수용 인원을 확대하거나 분산 운영 방식을 검토하세요",
        "인근 연계 관광지와 셔틀 노선을 사전 협의하세요",
        "입장 시간 분산 예약제 도입을 고려하세요",
      ],
      outlook: "warning",
      generated: false,
    };
  }

  if (risk === "high") {
    return {
      summary: `기준 방문객 ${baseline.toLocaleString()}명으로 높은 수요가 예측됩니다. 성공 가능성은 충분하지만 운영 준비를 강화해야 합니다.`,
      concerns: [
        "피크 시간대 집중이 예상되어 운영 부담이 클 수 있습니다",
        "음식·서비스 공급 준비가 수요를 충족하지 못할 수 있습니다",
      ],
      suggestions: [
        "인력을 피크 시간대(개장 후 2-3시간) 기준으로 증원 배치하세요",
        "음식 부스와 편의시설을 예상 방문객 수 기준으로 재점검하세요",
        "실시간 혼잡도 안내 채널(SNS, 현장 안내판)을 준비하세요",
      ],
      outlook: "cautious",
      generated: false,
    };
  }

  return {
    summary: `기준 방문객 ${baseline.toLocaleString()}명으로 안정적인 수요가 예측됩니다. 현재 가정이 유지된다면 관리 가능한 수준의 축제 운영이 기대됩니다.`,
    concerns: [
      "바이럴 확산 시 예상보다 많은 방문객이 몰릴 수 있습니다",
    ],
    suggestions: [
      "공격적 시나리오에 대한 비상 운영 계획도 간략히 준비하세요",
      "SNS 반응을 행사 전 1주일간 모니터링하여 수요 재추정하세요",
    ],
    outlook: "positive",
    generated: false,
  };
}

export async function generateAIReview(
  assumptions: IterationAssumptions,
  simResult: SimulationResult,
  category: string,
  municipality: string
): Promise<AIReview> {
  if (!hasApiKey()) {
    return fallbackReview(simResult);
  }

  try {
    const prompt = buildPrompt(assumptions, simResult, category, municipality);

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 800,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const parsed = JSON.parse(text);

    return {
      summary: parsed.summary ?? "",
      concerns: parsed.concerns ?? [],
      suggestions: parsed.suggestions ?? [],
      outlook: parsed.outlook ?? "cautious",
      generated: true,
    };
  } catch {
    return fallbackReview(simResult);
  }
}
