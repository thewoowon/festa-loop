import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FolderOpen,
  ClipboardList,
  CheckCircle2,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import {
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_COLOR,
  ITERATION_STATUS_LABEL,
  ITERATION_STATUS_COLOR,
  formatDateShort,
  CATEGORY_LABEL,
} from "@/lib/utils/format";

export default async function DashboardPage() {
  const [projects, recentComments, archives] = await Promise.all([
    prisma.project.findMany({
      include: {
        iterations: { orderBy: { versionNumber: "desc" }, take: 1 },
        _count: { select: { iterations: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.comment.findMany({
      include: { iteration: { include: { project: true } }, author: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.archive.findMany({
      include: { project: true, finalIteration: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const active = projects.filter((p) => !["finalized", "archived"].includes(p.status));
  const inReview = projects.filter((p) => p.status === "in_review");
  const finalized = projects.filter((p) => p.status === "finalized");

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">대시보드</h1>
        <p className="text-muted-foreground text-sm mt-1">김천시 문화관광과 축제 기획 현황</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">진행 중 프로젝트</p>
                <p className="text-3xl font-bold mt-1">{active.length}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <FolderOpen className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">검토 중</p>
                <p className="text-3xl font-bold mt-1">{inReview.length}</p>
              </div>
              <div className="p-2 bg-amber-100 rounded-lg">
                <ClipboardList className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">확정 완료</p>
                <p className="text-3xl font-bold mt-1">{finalized.length}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Projects */}
        <div className="col-span-3 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">축제 프로젝트</h2>
            <Link
              href="/projects"
              className="text-xs text-primary flex items-center gap-1 hover:underline"
            >
              전체 보기 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            {projects.map((project) => {
              const latestIter = project.iterations[0];
              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="py-4 px-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{project.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {project.municipality} · {CATEGORY_LABEL[project.category] ?? project.category}
                            {" · "}반복안 {project._count.iterations}개
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {latestIter && (
                            <Badge
                              className={`text-xs ${ITERATION_STATUS_COLOR[latestIter.status] ?? ""}`}
                              variant="outline"
                            >
                              {ITERATION_STATUS_LABEL[latestIter.status] ?? latestIter.status}
                            </Badge>
                          )}
                          <Badge
                            className={`text-xs ${PROJECT_STATUS_COLOR[project.status] ?? ""}`}
                            variant="outline"
                          >
                            {PROJECT_STATUS_LABEL[project.status] ?? project.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Comments */}
        <div className="col-span-2 space-y-3">
          <h2 className="text-base font-semibold">최근 검토 의견</h2>
          <Card>
            <CardContent className="p-0">
              {recentComments.length === 0 ? (
                <p className="text-sm text-muted-foreground p-4">의견이 없습니다.</p>
              ) : (
                <div className="divide-y divide-border">
                  {recentComments.map((comment) => (
                    <div key={comment.id} className="p-3">
                      <div className="flex items-start gap-2">
                        <MessageSquare className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground font-medium">
                            {comment.iteration.project.name}
                          </p>
                          <p className="text-xs mt-0.5 line-clamp-2">{comment.content}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {comment.author.name} · {formatDateShort(comment.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {archives.length > 0 && (
            <>
              <h2 className="text-base font-semibold pt-2">아카이브 완료</h2>
              <div className="space-y-2">
                {archives.map((archive) => (
                  <Link key={archive.id} href={`/projects/${archive.projectId}/archive`}>
                    <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                      <CardContent className="py-3 px-4">
                        <p className="text-xs font-medium">{archive.project.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {archive.summary}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
