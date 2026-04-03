import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { IterationAssumptions, SimulationResult } from "@/lib/types";
import {
  ITERATION_STATUS_LABEL,
  ITERATION_STATUS_COLOR,
  RISK_LABEL,
  RISK_COLOR,
  formatNumber,
  formatDateShort,
} from "@/lib/utils/format";

const ASSUMPTION_LABELS: Record<keyof IterationAssumptions, string> = {
  targetAudienceSize: "목표 관객 규모",
  localAwarenessLevel: "지역 인지도",
  marketingIntensity: "마케팅 강도",
  viralPotential: "바이럴 잠재력",
  accessibilityConvenience: "접근 편의성",
  nearbyTourismLinkage: "인근 관광 연계",
  venueCapacityIndex: "행사장 수용 지수",
  staffingReadiness: "인력 준비도",
  foodServiceReadiness: "음식·서비스 준비도",
  overflowHandlingReadiness: "오버플로우 처리",
  seasonalBoost: "시즌 효과",
  plannerNotes: "기획자 메모",
};

export default async function CompareIterationsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      iterations: {
        include: {
          createdBy: true,
          _count: { select: { comments: true } },
        },
        orderBy: { versionNumber: "asc" },
      },
    },
  });

  if (!project) notFound();
  if (project.iterations.length < 2) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">비교하려면 반복안이 2개 이상 필요합니다.</p>
      </div>
    );
  }

  const iterations = project.iterations.map((iter) => ({
    ...iter,
    assumptions: JSON.parse(iter.assumptionsJson) as IterationAssumptions,
    simResult: iter.simulationResultJson
      ? (JSON.parse(iter.simulationResultJson) as SimulationResult)
      : null,
  }));

  const numericKeys = (
    Object.keys(ASSUMPTION_LABELS) as (keyof IterationAssumptions)[]
  ).filter((k) => k !== "plannerNotes");

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          <Link href="/projects" className="hover:text-foreground">프로젝트</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href={`/projects/${projectId}`} className="hover:text-foreground">
            {project.name}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span>반복안 비교</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">반복안 비교</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {iterations.length}개 반복안의 가정 및 시뮬레이션 결과를 비교합니다.
        </p>
      </div>

      {/* Overview Row */}
      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: `180px repeat(${iterations.length}, 1fr)` }}
      >
        <div />
        {iterations.map((iter) => (
          <Link key={iter.id} href={`/projects/${projectId}/iterations/${iter.id}`}>
            <Card className="hover:border-primary/50 transition-colors">
              <CardContent className="py-3 px-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold">v{iter.versionNumber}</span>
                  <Badge
                    className={`text-xs ${ITERATION_STATUS_COLOR[iter.status] ?? ""}`}
                    variant="outline"
                  >
                    {ITERATION_STATUS_LABEL[iter.status]}
                  </Badge>
                </div>
                <p className="text-xs font-medium truncate">{iter.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {iter.createdBy.name} · {formatDateShort(iter.createdAt)}
                </p>
                <p className="text-xs text-muted-foreground">
                  의견 {iter._count.comments}개
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Simulation Results */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">시뮬레이션 결과 비교</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="grid gap-x-4 gap-y-3 text-sm"
            style={{ gridTemplateColumns: `180px repeat(${iterations.length}, 1fr)` }}
          >
            <div className="text-xs font-medium text-muted-foreground py-1.5 border-b">항목</div>
            {iterations.map((iter) => (
              <div key={iter.id} className="text-xs font-medium text-muted-foreground py-1.5 border-b text-center">
                v{iter.versionNumber}
              </div>
            ))}

            {/* Attendance */}
            <div className="text-xs text-muted-foreground py-2">기준 예상 방문객</div>
            {iterations.map((iter) => (
              <div key={iter.id} className="py-2 text-center">
                {iter.simResult ? (
                  <span className="text-sm font-semibold">
                    {formatNumber(iter.simResult.attendanceEstimate.baseline)}명
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">미실행</span>
                )}
              </div>
            ))}

            <div className="text-xs text-muted-foreground py-2">방문객 범위</div>
            {iterations.map((iter) => (
              <div key={iter.id} className="py-2 text-center text-xs text-muted-foreground">
                {iter.simResult
                  ? `${formatNumber(iter.simResult.attendanceEstimate.min)} ~ ${formatNumber(iter.simResult.attendanceEstimate.max)}`
                  : "-"}
              </div>
            ))}

            <div className="text-xs text-muted-foreground py-2">종합 위험도</div>
            {iterations.map((iter) => (
              <div key={iter.id} className="py-2 flex justify-center">
                {iter.simResult ? (
                  <Badge
                    className={`text-xs ${RISK_COLOR[iter.simResult.riskLevel] ?? ""}`}
                    variant="outline"
                  >
                    {RISK_LABEL[iter.simResult.riskLevel]}
                  </Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">-</span>
                )}
              </div>
            ))}

            <div className="text-xs text-muted-foreground py-2">수요 지수</div>
            {iterations.map((iter) => (
              <div key={iter.id} className="py-2 text-center text-sm">
                {iter.simResult ? iter.simResult.scores.demand : "-"}
              </div>
            ))}

            <div className="text-xs text-muted-foreground py-2">운영 위험 지수</div>
            {iterations.map((iter) => (
              <div key={iter.id} className="py-2 text-center text-sm">
                {iter.simResult ? iter.simResult.scores.operationalRisk : "-"}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Assumption Comparison */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">계획 가정 비교</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="grid gap-x-4 gap-y-0 text-sm"
            style={{ gridTemplateColumns: `180px repeat(${iterations.length}, 1fr)` }}
          >
            <div className="text-xs font-medium text-muted-foreground py-1.5 border-b">항목</div>
            {iterations.map((iter) => (
              <div key={iter.id} className="text-xs font-medium text-muted-foreground py-1.5 border-b text-center">
                v{iter.versionNumber}
              </div>
            ))}

            {numericKeys.map((key) => {
              const values = iterations.map((iter) => iter.assumptions[key] as number);
              const minVal = Math.min(...values);
              const maxVal = Math.max(...values);
              const hasChange = minVal !== maxVal;

              return [
                <div key={`label-${key}`} className="text-xs text-muted-foreground py-2 flex items-center">
                  {ASSUMPTION_LABELS[key]}
                  {hasChange && (
                    <span className="ml-1 w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                  )}
                </div>,
                ...iterations.map((iter) => {
                  const val = iter.assumptions[key] as number;
                  const isMax = val === maxVal && hasChange;
                  const isMin = val === minVal && hasChange;
                  return (
                    <div key={`val-${key}-${iter.id}`} className="py-2 text-center">
                      <span
                        className={`text-sm font-medium tabular-nums px-2 rounded ${
                          isMax
                            ? "bg-orange-50 text-orange-700"
                            : isMin
                            ? "bg-blue-50 text-blue-700"
                            : ""
                        }`}
                      >
                        {val}
                      </span>
                    </div>
                  );
                }),
              ];
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
            변경된 항목
            <span className="px-1.5 rounded bg-orange-50 text-orange-700 text-xs ml-3">최대값</span>
            <span className="px-1.5 rounded bg-blue-50 text-blue-700 text-xs ml-1">최소값</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
