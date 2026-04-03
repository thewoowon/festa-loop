import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Archive, MapPin, Calendar, CheckCircle2 } from "lucide-react";
import { CATEGORY_LABEL, formatDate } from "@/lib/utils/format";

export default async function ArchivesPage() {
  const archives = await prisma.archive.findMany({
    include: {
      project: true,
      finalIteration: { include: { createdBy: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">아카이브</h1>
        <p className="text-muted-foreground text-sm mt-1">
          확정 완료된 축제 기획 기록 ({archives.length}건)
        </p>
      </div>

      {archives.length === 0 ? (
        <Card>
          <CardContent className="py-16 flex flex-col items-center gap-3">
            <Archive className="w-8 h-8 text-muted-foreground" />
            <p className="text-muted-foreground text-sm">아직 아카이브된 프로젝트가 없습니다.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {archives.map((archive) => (
            <Link
              key={archive.id}
              href={`/projects/${archive.projectId}/archive`}
            >
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="py-4 px-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Archive className="w-4 h-4 text-primary shrink-0" />
                        <h3 className="text-sm font-semibold">{archive.project.name}</h3>
                        <Badge className="bg-green-100 text-green-700 text-xs shrink-0" variant="outline">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          확정
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {archive.project.municipality}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(archive.project.startDate)}
                        </span>
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">
                          {CATEGORY_LABEL[archive.project.category] ?? archive.project.category}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 line-clamp-1">
                        {archive.summary}
                      </p>
                    </div>
                    <div className="shrink-0 text-right text-xs text-muted-foreground">
                      <p>최종 반복안: v{archive.finalIteration.versionNumber}</p>
                      <p className="mt-0.5">확정일: {formatDate(archive.createdAt)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
