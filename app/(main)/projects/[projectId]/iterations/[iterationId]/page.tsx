import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { ChevronRight, Play, MessageSquare } from "lucide-react";
import {
  ITERATION_STATUS_LABEL,
  ITERATION_STATUS_COLOR,
  RISK_LABEL,
  RISK_COLOR,
  COMMENT_TYPE_LABEL,
  formatDate,
  formatDateShort,
  formatNumber,
} from "@/lib/utils/format";
import type { SimulationResult, IterationAssumptions } from "@/lib/types";
import { SimulationPanel } from "@/components/iterations/simulation-panel";
import { CommentPanel } from "@/components/iterations/comment-panel";
import { StatusActions } from "@/components/iterations/status-actions";
import { AIReviewPanel } from "@/components/iterations/ai-review-panel";

export default async function IterationDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; iterationId: string }>;
}) {
  const { projectId, iterationId } = await params;

  const iteration = await prisma.iteration.findUnique({
    where: { id: iterationId },
    include: {
      project: true,
      createdBy: true,
      comments: { include: { author: true }, orderBy: { createdAt: "asc" } },
    },
  });

  if (!iteration || iteration.projectId !== projectId) notFound();

  const assumptions: IterationAssumptions = JSON.parse(iteration.assumptionsJson);
  const simResult: SimulationResult | null = iteration.simulationResultJson
    ? JSON.parse(iteration.simulationResultJson)
    : null;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <Link href="/projects" className="hover:text-foreground">프로젝트</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href={`/projects/${projectId}`} className="hover:text-foreground">
              {iteration.project.name}
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span>v{iteration.versionNumber}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold tracking-tight">{iteration.title}</h1>
            <Badge
              className={`${ITERATION_STATUS_COLOR[iteration.status] ?? ""}`}
              variant="outline"
            >
              {ITERATION_STATUS_LABEL[iteration.status] ?? iteration.status}
            </Badge>
          </div>
          {iteration.summary && (
            <p className="text-sm text-muted-foreground mt-1">{iteration.summary}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            {iteration.createdBy.name} · {formatDate(iteration.createdAt)}
          </p>
        </div>
        <StatusActions
          iterationId={iterationId}
          projectId={projectId}
          currentStatus={iteration.status}
          hasSimulation={!!simResult}
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="col-span-2 space-y-5">
          {/* Simulation Panel */}
          <SimulationPanel
            iterationId={iterationId}
            simResult={simResult}
          />

          {/* Assumptions Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">계획 가정 요약</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <AssumptionRow
                  label="목표 관객 규모"
                  value={assumptions.targetAudienceSize}
                />
                <AssumptionRow
                  label="지역 인지도"
                  value={assumptions.localAwarenessLevel}
                />
                <AssumptionRow
                  label="마케팅 강도"
                  value={assumptions.marketingIntensity}
                />
                <AssumptionRow
                  label="바이럴 잠재력"
                  value={assumptions.viralPotential}
                />
                <AssumptionRow
                  label="행사장 수용 지수"
                  value={assumptions.venueCapacityIndex}
                />
                <AssumptionRow
                  label="시즌 효과"
                  value={assumptions.seasonalBoost}
                />
                <AssumptionRow
                  label="인력 준비도"
                  value={assumptions.staffingReadiness}
                />
                <AssumptionRow
                  label="음식·서비스 준비도"
                  value={assumptions.foodServiceReadiness}
                />
                <AssumptionRow
                  label="접근 편의성"
                  value={assumptions.accessibilityConvenience}
                />
                <AssumptionRow
                  label="오버플로우 처리"
                  value={assumptions.overflowHandlingReadiness}
                />
                <AssumptionRow
                  label="인근 관광 연계"
                  value={assumptions.nearbyTourismLinkage}
                />
              </div>
              {assumptions.plannerNotes && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground mb-1">기획자 메모</p>
                  <p className="text-sm">{assumptions.plannerNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          {simResult && (
            <AIReviewPanel iterationId={iterationId} />
          )}
          <CommentPanel
            iterationId={iterationId}
            comments={iteration.comments.map((c) => ({
              ...c,
              authorName: c.author.name,
              authorRole: c.author.role,
            }))}
          />
        </div>
      </div>
    </div>
  );
}

function AssumptionRow({ label, value }: { label: string; value: number }) {
  const barWidth = `${value * 10}%`;
  const color =
    value <= 3 ? "bg-green-500" : value <= 6 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs font-medium tabular-nums">{value}/10</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: barWidth }} />
      </div>
    </div>
  );
}
