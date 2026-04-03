"use client";

import { useState, useTransition } from "react";
import { runIterationSimulation } from "@/lib/actions";
import type { SimulationResult } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, AlertTriangle, Database, FlaskConical } from "lucide-react";
import { RISK_LABEL, RISK_COLOR, formatNumber } from "@/lib/utils/format";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from "recharts";

export function SimulationPanel({
  iterationId,
  simResult,
}: {
  iterationId: string;
  simResult: SimulationResult | null;
}) {
  const [isPending, startTransition] = useTransition();

  function handleRun() {
    startTransition(async () => {
      await runIterationSimulation(iterationId);
    });
  }

  if (!simResult) {
    return (
      <Card>
        <CardContent className="py-12 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Play className="w-6 h-6 text-primary" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">시뮬레이션 미실행</p>
            <p className="text-xs text-muted-foreground mt-1">
              계획 가정 기반의 수요·위험 분석 결과를 확인하세요.
            </p>
          </div>
          <Button onClick={handleRun} disabled={isPending} className="gap-2">
            <Play className="w-4 h-4" />
            {isPending ? "분석 중..." : "시뮬레이션 실행"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const scenarioData = simResult.scenarioSummary.map((s) => ({
    name: s.name === "conservative" ? "보수적" : s.name === "baseline" ? "기준" : "공격적",
    visitors: s.estimatedVisitors,
    fill: s.name === "conservative" ? "#6b7280" : s.name === "baseline" ? "#3b82f6" : "#f97316",
  }));

  const scoreData = [
    { name: "수요 지수", score: simResult.scores.demand, fill: "#3b82f6" },
    { name: "수용 압박", score: simResult.scores.capacityPressure, fill: "#f97316" },
    { name: "피크 위험", score: simResult.scores.peakRisk, fill: "#ef4444" },
    { name: "운영 위험", score: simResult.scores.operationalRisk, fill: "#8b5cf6" },
  ];

  const { recommendations } = simResult;
  const recLabels: Record<string, Record<string, string>> = {
    staffing: { low: "기본", medium: "강화", high: "대폭 강화" },
    supplyReadiness: { conservative: "보수적", standard: "표준", expanded: "확장" },
    overflowStrategy: { not_needed: "불필요", recommended: "권고", strongly_recommended: "강력 권고" },
    communications: { standard: "표준", enhanced: "강화", crisis_ready: "위기 대응" },
  };

  return (
    <div className="space-y-4">
      {/* Top line */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">시뮬레이션 결과</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRun}
              disabled={isPending}
              className="gap-1.5 h-7 text-xs"
            >
              <Play className="w-3 h-3" />
              {isPending ? "재실행 중..." : "재실행"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Attendance Estimate */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">최소 예상</p>
              <p className="text-xl font-bold mt-0.5">
                {formatNumber(simResult.attendanceEstimate.min)}
              </p>
              <p className="text-xs text-muted-foreground">명</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-200">
              <p className="text-xs text-blue-600 font-medium">기준 예상</p>
              <p className="text-2xl font-bold text-blue-700 mt-0.5">
                {formatNumber(simResult.attendanceEstimate.baseline)}
              </p>
              <p className="text-xs text-blue-500">명</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">최대 예상</p>
              <p className="text-xl font-bold mt-0.5">
                {formatNumber(simResult.attendanceEstimate.max)}
              </p>
              <p className="text-xs text-muted-foreground">명</p>
            </div>
          </div>

          {/* Risk Level + Data Source */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              className={`text-sm px-3 py-1 ${RISK_COLOR[simResult.riskLevel] ?? ""}`}
              variant="outline"
            >
              <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
              종합 위험도: {RISK_LABEL[simResult.riskLevel] ?? simResult.riskLevel}
            </Badge>
            {simResult.dataSource === "api" ? (
              <Badge className="bg-blue-100 text-blue-700 text-xs" variant="outline">
                <Database className="w-3 h-3 mr-1" />
                한국관광공사 실제 데이터
              </Badge>
            ) : (
              <Badge className="bg-slate-100 text-slate-500 text-xs" variant="outline">
                <FlaskConical className="w-3 h-3 mr-1" />
                내부 참조 데이터
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Scenario Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">시나리오별 예상 방문객</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={scenarioData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v) => [`${formatNumber(Number(v))}명`, "예상 방문객"]}
                contentStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="visitors" radius={[4, 4, 0, 0]}>
                {scenarioData.map((entry, index) => (
                  <rect key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            {simResult.scenarioSummary.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs">
                <div
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{
                    background:
                      s.name === "conservative"
                        ? "#6b7280"
                        : s.name === "baseline"
                        ? "#3b82f6"
                        : "#f97316",
                  }}
                />
                <span className="text-muted-foreground">
                  {s.name === "conservative"
                    ? "보수적"
                    : s.name === "baseline"
                    ? "기준"
                    : "공격적"}
                  :{" "}
                </span>
                <Badge
                  className={`text-xs px-1.5 py-0 ${RISK_COLOR[s.risk] ?? ""}`}
                  variant="outline"
                >
                  {RISK_LABEL[s.risk]}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Score Grid */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">분석 지표</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {scoreData.map((item) => (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                  <span className="text-xs font-semibold tabular-nums">{item.score}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${item.score}%`, background: item.fill }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">준비 권고 사항</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <RecItem
              label="인력 배치"
              value={recLabels.staffing[recommendations.staffing]}
              level={recommendations.staffing === "low" ? 1 : recommendations.staffing === "medium" ? 2 : 3}
            />
            <RecItem
              label="음식·서비스 재고"
              value={recLabels.supplyReadiness[recommendations.supplyReadiness]}
              level={recommendations.supplyReadiness === "conservative" ? 1 : recommendations.supplyReadiness === "standard" ? 2 : 3}
            />
            <RecItem
              label="오버플로우 전략"
              value={recLabels.overflowStrategy[recommendations.overflowStrategy]}
              level={recommendations.overflowStrategy === "not_needed" ? 1 : recommendations.overflowStrategy === "recommended" ? 2 : 3}
            />
            <RecItem
              label="커뮤니케이션"
              value={recLabels.communications[recommendations.communications]}
              level={recommendations.communications === "standard" ? 1 : recommendations.communications === "enhanced" ? 2 : 3}
            />
          </div>

          {/* Drivers */}
          {simResult.drivers.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-2">주요 영향 요인</p>
              <div className="flex flex-wrap gap-1.5">
                {simResult.drivers.map((d) => (
                  <span
                    key={d}
                    className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full text-xs"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Overflow Destinations */}
      {simResult.overflowDestinations.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">제안 분산/연계 관광지</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">
              과밀 시 방문객 분산 또는 연계 방문을 유도할 수 있는 인근 관광지입니다.
            </p>
            <div className="space-y-2">
              {simResult.overflowDestinations.map((dest) => (
                <div key={dest.name} className="flex items-start gap-3 text-sm">
                  <div className="flex-1">
                    <span className="font-medium">{dest.name}</span>
                    <span className="text-muted-foreground text-xs ml-2">{dest.distance}</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {dest.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function RecItem({ label, value, level }: { label: string; value: string; level: number }) {
  const levelColor =
    level === 1
      ? "bg-green-100 text-green-700"
      : level === 2
      ? "bg-amber-100 text-amber-700"
      : "bg-red-100 text-red-700";
  return (
    <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
      <span className="text-xs text-muted-foreground">{label}</span>
      <Badge className={`text-xs ${levelColor}`} variant="outline">
        {value}
      </Badge>
    </div>
  );
}
