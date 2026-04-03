"use client";

import { useState, useTransition } from "react";
import { createIteration, fetchRegionalSignalForForm } from "@/lib/actions";
import type { IterationAssumptions } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Database } from "lucide-react";
import Link from "next/link";

interface SliderFieldProps {
  name: string;
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
  lowLabel?: string;
  highLabel?: string;
}

function SliderField({
  name,
  label,
  description,
  value,
  onChange,
  lowLabel = "낮음",
  highLabel = "높음",
}: SliderFieldProps) {
  const colorClass =
    value <= 3
      ? "text-green-600"
      : value <= 6
      ? "text-amber-600"
      : "text-red-600";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <span className={`text-sm font-semibold tabular-nums ${colorClass}`}>
          {value} / 10
        </span>
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground w-8">{lowLabel}</span>
        <input
          type="range"
          min={1}
          max={10}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-primary"
          name={name}
        />
        <span className="text-xs text-muted-foreground w-8 text-right">{highLabel}</span>
      </div>
    </div>
  );
}

const DEFAULT_ASSUMPTIONS: IterationAssumptions = {
  targetAudienceSize: 5,
  localAwarenessLevel: 5,
  marketingIntensity: 5,
  viralPotential: 5,
  accessibilityConvenience: 6,
  nearbyTourismLinkage: 5,
  venueCapacityIndex: 5,
  staffingReadiness: 5,
  foodServiceReadiness: 5,
  overflowHandlingReadiness: 5,
  seasonalBoost: 5,
  plannerNotes: "",
};

export function IterationForm({
  projectId,
  municipality,
  region,
  startDate,
  previousAssumptions,
}: {
  projectId: string;
  municipality?: string;
  region?: string;
  startDate?: string;
  previousAssumptions?: IterationAssumptions;
}) {
  const [isPending, startTransition] = useTransition();
  const [isAutoFilling, startAutoFill] = useTransition();
  const base = previousAssumptions ?? DEFAULT_ASSUMPTIONS;
  const [assumptions, setAssumptions] = useState<IterationAssumptions>(base);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [dataSource, setDataSource] = useState<"api" | "mock" | null>(null);

  function update(key: keyof IterationAssumptions) {
    return (v: number) => setAssumptions((prev) => ({ ...prev, [key]: v }));
  }

  function handleAutoFill() {
    if (!municipality || !region || !startDate) return;
    startAutoFill(async () => {
      const signal = await fetchRegionalSignalForForm(municipality, region, startDate);
      if (!signal) return;

      // 지역 신호 → 슬라이더 초기값으로 변환 (0-1 → 1-10)
      const toScale = (v: number) => Math.max(1, Math.min(10, Math.round(v * 10)));
      setAssumptions((prev) => ({
        ...prev,
        seasonalBoost: toScale(signal.concentrationPrediction * 0.7 + signal.demandIntensity * 0.3),
        nearbyTourismLinkage: toScale(signal.diversityIndex),
        targetAudienceSize: toScale(signal.baseDemandIndex / 10),
      }));
      setDataSource(signal.source);
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    startTransition(async () => {
      await createIteration(projectId, { title, summary, assumptions });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 데이터 기반 자동 세팅 배너 */}
      {municipality && region && startDate && (
        <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2.5">
            <Database className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-800">관광공사 데이터 기반 자동 세팅</p>
              <p className="text-xs text-blue-600 mt-0.5">
                {municipality}({region}) 지역의 관광 수요 신호로 초기값을 자동 입력합니다.
              </p>
              {dataSource && (
                <Badge
                  className={`mt-1 text-xs ${dataSource === "api" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"}`}
                  variant="outline"
                >
                  {dataSource === "api" ? "한국관광공사 실제 API 데이터" : "내부 참조 데이터 (API 키 미설정)"}
                </Badge>
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 border-blue-300 text-blue-700 hover:bg-blue-100 shrink-0"
            onClick={handleAutoFill}
            disabled={isAutoFilling}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isAutoFilling ? "조회 중..." : "자동 세팅"}
          </Button>
        </div>
      )}

      {/* Basic Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">기본 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">반복안 제목 *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 초안 — 보수적 수요 추정"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="summary">요약 설명</Label>
            <Textarea
              id="summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="이 반복안의 주요 변경 내용이나 접근 방식을 설명하세요."
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Audience & Concept */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">관객 및 콘셉트 가정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <SliderField
            name="targetAudienceSize"
            label="목표 관객 규모"
            description="이 축제가 끌어들일 수 있는 관객의 범위 (지역 vs. 광역)"
            value={assumptions.targetAudienceSize}
            onChange={update("targetAudienceSize")}
            lowLabel="지역"
            highLabel="전국"
          />
          <SliderField
            name="localAwarenessLevel"
            label="지역 인지도"
            description="지역 주민과 방문객 사이에서의 기존 인지도"
            value={assumptions.localAwarenessLevel}
            onChange={update("localAwarenessLevel")}
          />
          <SliderField
            name="seasonalBoost"
            label="시즌 효과"
            description="행사 기간의 계절적 관광 수요 (황금연휴, 단풍철 등)"
            value={assumptions.seasonalBoost}
            onChange={update("seasonalBoost")}
          />
        </CardContent>
      </Card>

      {/* Marketing */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">마케팅 가정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <SliderField
            name="marketingIntensity"
            label="마케팅 강도"
            description="홍보 활동의 규모 (SNS, 미디어, 지자체 홍보)"
            value={assumptions.marketingIntensity}
            onChange={update("marketingIntensity")}
          />
          <SliderField
            name="viralPotential"
            label="바이럴 잠재력"
            description="SNS 확산, 인플루언서 참여 가능성"
            value={assumptions.viralPotential}
            onChange={update("viralPotential")}
          />
        </CardContent>
      </Card>

      {/* Operations */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">운영 가정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <SliderField
            name="venueCapacityIndex"
            label="행사장 수용 인원 지수"
            description="행사장이 수용 가능한 최대 인원 (10 = 매우 큰 규모)"
            value={assumptions.venueCapacityIndex}
            onChange={update("venueCapacityIndex")}
            lowLabel="소규모"
            highLabel="대규모"
          />
          <SliderField
            name="staffingReadiness"
            label="인력 배치 준비도"
            description="행사 인력 계획 및 준비 수준"
            value={assumptions.staffingReadiness}
            onChange={update("staffingReadiness")}
            lowLabel="미준비"
            highLabel="완비"
          />
          <SliderField
            name="foodServiceReadiness"
            label="음식·서비스 공급 준비도"
            description="음식 부스, 편의시설, 서비스 공급 준비 수준"
            value={assumptions.foodServiceReadiness}
            onChange={update("foodServiceReadiness")}
            lowLabel="미준비"
            highLabel="완비"
          />
          <SliderField
            name="overflowHandlingReadiness"
            label="오버플로우 처리 준비도"
            description="과밀 시 인근 관광지 연계, 교통 분산 계획 수준"
            value={assumptions.overflowHandlingReadiness}
            onChange={update("overflowHandlingReadiness")}
            lowLabel="없음"
            highLabel="완비"
          />
        </CardContent>
      </Card>

      {/* Context */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">외부 맥락 가정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <SliderField
            name="accessibilityConvenience"
            label="접근 편의성"
            description="대중교통, 주차, 인근 교통 여건"
            value={assumptions.accessibilityConvenience}
            onChange={update("accessibilityConvenience")}
            lowLabel="불편"
            highLabel="편리"
          />
          <SliderField
            name="nearbyTourismLinkage"
            label="인근 관광 연계 강도"
            description="인근 관광지와의 연계 방문 가능성"
            value={assumptions.nearbyTourismLinkage}
            onChange={update("nearbyTourismLinkage")}
          />
          <div className="space-y-1.5">
            <Label htmlFor="plannerNotes">기획자 메모</Label>
            <Textarea
              id="plannerNotes"
              value={assumptions.plannerNotes}
              onChange={(e) =>
                setAssumptions((prev) => ({ ...prev, plannerNotes: e.target.value }))
              }
              placeholder="이 반복안의 주요 가정 근거나 특이사항을 메모하세요."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3 justify-end">
        <Link href={`/projects/${projectId}`}>
          <Button type="button" variant="outline">
            취소
          </Button>
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending ? "저장 중..." : "반복안 저장"}
        </Button>
      </div>
    </form>
  );
}
