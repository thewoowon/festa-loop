import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { ChevronRight, Archive, CheckCircle2, MapPin, Calendar } from "lucide-react";
import type { IterationAssumptions, SimulationResult } from "@/lib/types";
import {
  ITERATION_STATUS_LABEL,
  RISK_LABEL,
  RISK_COLOR,
  CATEGORY_LABEL,
  formatDate,
  formatNumber,
} from "@/lib/utils/format";
import { ActualVisitorsForm } from "@/components/archive/actual-visitors-form";

export default async function ArchivePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      archive: {
        include: {
          finalIteration: {
            include: { createdBy: true, comments: { include: { author: true } } },
          },
        },
      },
      iterations: {
        orderBy: { versionNumber: "asc" },
        include: { _count: { select: { comments: true } } },
      },
    },
  });

  if (!project || !project.archive) notFound();

  const { archive } = project;
  const finalIter = archive.finalIteration;
  const assumptions: IterationAssumptions = JSON.parse(finalIter.assumptionsJson);
  const simResult: SimulationResult | null = finalIter.simulationResultJson
    ? JSON.parse(finalIter.simulationResultJson)
    : null;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          <Link href="/projects" className="hover:text-foreground">프로젝트</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href={`/projects/${projectId}`} className="hover:text-foreground">
            {project.name}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span>아카이브</span>
        </div>
        <div className="flex items-center gap-3">
          <Archive className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">최종 계획 아카이브</h1>
        </div>
        <p className="text-muted-foreground text-sm mt-1">
          {formatDate(archive.createdAt)} 확정
        </p>
      </div>

      {/* Project Info */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="py-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold">{project.name}</h2>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {project.municipality}, {project.region}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(project.startDate)} ~ {formatDate(project.endDate)}
                </span>
                <span className="px-2 py-0.5 bg-white rounded text-slate-600 text-xs">
                  {CATEGORY_LABEL[project.category] ?? project.category}
                </span>
              </div>
            </div>
            <Badge className="bg-green-100 text-green-700" variant="outline">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              확정
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Final Decision */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            최종 결정 사유
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-sm leading-relaxed">{archive.decisionReason}</p>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            채택 반복안: <span className="font-medium">v{finalIter.versionNumber} — {finalIter.title}</span>
          </p>
        </CardContent>
      </Card>

      {/* Simulation Results Summary */}
      {simResult && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">최종 시뮬레이션 결과</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">최소 예상</p>
                <p className="text-xl font-bold mt-0.5">
                  {formatNumber(simResult.attendanceEstimate.min)}명
                </p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-200">
                <p className="text-xs text-blue-600 font-medium">기준 예상</p>
                <p className="text-2xl font-bold text-blue-700 mt-0.5">
                  {formatNumber(simResult.attendanceEstimate.baseline)}명
                </p>
              </div>
              <div className="bg-orange-50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">최대 예상</p>
                <p className="text-xl font-bold mt-0.5">
                  {formatNumber(simResult.attendanceEstimate.max)}명
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge
                className={`${RISK_COLOR[simResult.riskLevel] ?? ""}`}
                variant="outline"
              >
                종합 위험도: {RISK_LABEL[simResult.riskLevel]}
              </Badge>
              <span className="text-sm text-muted-foreground">
                수요 지수: {simResult.scores.demand} / 운영 위험 지수: {simResult.scores.operationalRisk}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {simResult.drivers.map((d) => (
                <span key={d} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full text-xs">
                  {d}
                </span>
              ))}
            </div>

            <Separator />

            <ActualVisitorsForm
              archiveId={archive.id}
              currentValue={archive.actualVisitors ?? null}
              baselineEstimate={simResult.attendanceEstimate.baseline}
            />
          </CardContent>
        </Card>
      )}

      {/* Key Assumptions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">주요 계획 가정</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {(
              [
                ["목표 관객 규모", assumptions.targetAudienceSize],
                ["바이럴 잠재력", assumptions.viralPotential],
                ["마케팅 강도", assumptions.marketingIntensity],
                ["시즌 효과", assumptions.seasonalBoost],
                ["행사장 수용 지수", assumptions.venueCapacityIndex],
                ["인력 준비도", assumptions.staffingReadiness],
                ["오버플로우 처리", assumptions.overflowHandlingReadiness],
                ["인근 관광 연계", assumptions.nearbyTourismLinkage],
              ] as [string, number][]
            ).map(([label, val]) => (
              <div key={label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-xs font-medium tabular-nums">{val}/10</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${val <= 3 ? "bg-green-500" : val <= 6 ? "bg-amber-500" : "bg-red-500"}`}
                    style={{ width: `${val * 10}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          {assumptions.plannerNotes && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-1">기획자 메모</p>
              <p className="text-sm">{assumptions.plannerNotes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Iteration History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">반복안 이력</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {project.iterations.map((iter) => (
              <div
                key={iter.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  iter.id === finalIter.id ? "bg-green-50 border border-green-200" : "bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      v{iter.versionNumber} — {iter.title}
                    </span>
                    {iter.id === finalIter.id && (
                      <Badge className="bg-green-100 text-green-700 text-xs" variant="outline">
                        최종 채택
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    의견 {iter._count.comments}개 · {formatDate(iter.createdAt)}
                  </p>
                </div>
                <Link
                  href={`/projects/${projectId}/iterations/${iter.id}`}
                  className="text-xs text-primary hover:underline"
                >
                  보기
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Review Trail */}
      {finalIter.comments.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">검토 이력</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {finalIter.comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-2 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">
                      {comment.author.name} ({comment.author.role}) · {formatDate(comment.createdAt)}
                    </p>
                    <p className="text-sm mt-0.5">{comment.content}</p>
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
