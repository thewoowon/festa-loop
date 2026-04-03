import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { IterationForm } from "@/components/iterations/iteration-form";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function NewIterationPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      iterations: { orderBy: { versionNumber: "desc" }, take: 1 },
    },
  });

  if (!project) notFound();

  const lastIteration = project.iterations[0];

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          <Link href="/projects" className="hover:text-foreground">
            프로젝트
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href={`/projects/${projectId}`} className="hover:text-foreground">
            {project.name}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span>새 반복안</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">새 반복안 작성</h1>
        <p className="text-muted-foreground text-sm mt-1">
          계획 가정을 입력하고 시뮬레이션을 실행하세요.
        </p>
      </div>
      <IterationForm
        projectId={projectId}
        municipality={project.municipality}
        region={project.region}
        startDate={project.startDate.toISOString()}
        previousAssumptions={
          lastIteration
            ? JSON.parse(lastIteration.assumptionsJson)
            : undefined
        }
      />
    </div>
  );
}
