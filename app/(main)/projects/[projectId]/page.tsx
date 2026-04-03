import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { Plus, MapPin, Calendar, ChevronRight, GitCompare, Archive } from "lucide-react";
import {
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_COLOR,
  ITERATION_STATUS_LABEL,
  ITERATION_STATUS_COLOR,
  CATEGORY_LABEL,
  formatDate,
  formatDateShort,
} from "@/lib/utils/format";

export default async function ProjectDetailPage({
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
      archive: true,
    },
  });

  if (!project) notFound();

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <Link href="/projects" className="hover:text-foreground">프로젝트</Link>
            <ChevronRight className="w-3 h-3" />
            <span>{project.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
            <Badge
              className={`${PROJECT_STATUS_COLOR[project.status] ?? ""}`}
              variant="outline"
            >
              {PROJECT_STATUS_LABEL[project.status] ?? project.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {project.municipality}, {project.region}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(project.startDate)} ~ {formatDate(project.endDate)}
            </span>
            <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 text-xs">
              {CATEGORY_LABEL[project.category] ?? project.category}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {project.iterations.length >= 2 && (
            <Link href={`/projects/${projectId}/compare`}>
              <Button variant="outline" className="gap-2" size="sm">
                <GitCompare className="w-4 h-4" />
                반복안 비교
              </Button>
            </Link>
          )}
          {project.archive && (
            <Link href={`/projects/${projectId}/archive`}>
              <Button variant="outline" className="gap-2" size="sm">
                <Archive className="w-4 h-4" />
                아카이브
              </Button>
            </Link>
          )}
          <Link href={`/projects/${projectId}/iterations/new`}>
            <Button className="gap-2" size="sm">
              <Plus className="w-4 h-4" />
              새 반복안
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Iterations Timeline */}
        <div className="col-span-2 space-y-3">
          <h2 className="text-base font-semibold">반복안 타임라인</h2>
          {project.iterations.length === 0 ? (
            <Card>
              <CardContent className="py-12 flex flex-col items-center gap-3">
                <p className="text-muted-foreground text-sm">아직 반복안이 없습니다.</p>
                <Link href={`/projects/${projectId}/iterations/new`}>
                  <Button variant="outline" className="gap-2">
                    <Plus className="w-4 h-4" />
                    첫 반복안 작성
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="relative">
              <div className="absolute left-4 top-5 bottom-5 w-px bg-border" />
              <div className="space-y-3">
                {project.iterations.map((iter, index) => (
                  <Link
                    key={iter.id}
                    href={`/projects/${projectId}/iterations/${iter.id}`}
                  >
                    <div className="flex gap-4 group">
                      <div className="relative z-10 w-8 h-8 rounded-full border-2 border-border bg-card flex items-center justify-center shrink-0 group-hover:border-primary transition-colors">
                        <span className="text-xs font-semibold text-muted-foreground">
                          {iter.versionNumber}
                        </span>
                      </div>
                      <Card className="flex-1 hover:border-primary/50 transition-colors">
                        <CardContent className="py-3 px-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{iter.title}</p>
                              {iter.summary && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                  {iter.summary}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1">
                                {iter.createdBy.name} · {formatDateShort(iter.createdAt)}
                                {iter._count.comments > 0 && ` · 의견 ${iter._count.comments}개`}
                              </p>
                            </div>
                            <Badge
                              className={`text-xs shrink-0 ${ITERATION_STATUS_COLOR[iter.status] ?? ""}`}
                              variant="outline"
                            >
                              {ITERATION_STATUS_LABEL[iter.status] ?? iter.status}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Project Summary */}
        <div className="space-y-3">
          <h2 className="text-base font-semibold">프로젝트 개요</h2>
          <Card>
            <CardContent className="py-4 px-4 space-y-3">
              {project.venueSummary && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">행사 장소</p>
                  <p className="text-sm mt-0.5">{project.venueSummary}</p>
                </div>
              )}
              {project.targetAudience && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">대상 관객</p>
                  <p className="text-sm mt-0.5">{project.targetAudience}</p>
                </div>
              )}
              {project.conceptSummary && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">축제 개념</p>
                  <p className="text-sm mt-0.5">{project.conceptSummary}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
