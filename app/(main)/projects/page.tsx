import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, MapPin, Calendar } from "lucide-react";
import {
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_COLOR,
  CATEGORY_LABEL,
  formatDateShort,
} from "@/lib/utils/format";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    include: {
      iterations: { orderBy: { versionNumber: "desc" }, take: 1 },
      _count: { select: { iterations: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">축제 프로젝트</h1>
          <p className="text-muted-foreground text-sm mt-1">전체 {projects.length}개 프로젝트</p>
        </div>
        <Link href="/projects/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            새 프로젝트
          </Button>
        </Link>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-16 flex flex-col items-center gap-3">
            <p className="text-muted-foreground text-sm">아직 프로젝트가 없습니다.</p>
            <Link href="/projects/new">
              <Button variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                첫 프로젝트 만들기
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {projects.map((project) => {
            const latestIter = project.iterations[0];
            return (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="py-4 px-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold">{project.name}</h3>
                          <Badge
                            className={`text-xs shrink-0 ${PROJECT_STATUS_COLOR[project.status] ?? ""}`}
                            variant="outline"
                          >
                            {PROJECT_STATUS_LABEL[project.status] ?? project.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {project.municipality}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateShort(project.startDate)} ~ {formatDateShort(project.endDate)}
                          </span>
                          <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">
                            {CATEGORY_LABEL[project.category] ?? project.category}
                          </span>
                        </div>
                        {project.conceptSummary && (
                          <p className="text-xs text-muted-foreground mt-1.5 line-clamp-1">
                            {project.conceptSummary}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-muted-foreground">
                          반복안 {project._count.iterations}개
                        </p>
                        {latestIter && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            최신: v{latestIter.versionNumber}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-0.5">
                          수정 {formatDateShort(project.updatedAt)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
