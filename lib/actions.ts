"use server";

import { prisma } from "./db";
import { runSimulation } from "./simulation/engine";
import { getRegionalDemandSignal } from "./tourism-data/fetch-regional-signal";
import type { FestivalCategory, IterationAssumptions, SimulationResult } from "./types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { predictVisitors, type RegressionPrediction } from "./ml/visitor-regression";
import { generateAIReview, type AIReview } from "./llm/review-generator";
import { fetchTotalOutsiderVisitors } from "./tourism-data/kto-client";
import { getMunicipalityCode } from "./tourism-data/area-codes";

// Demo user
const DEMO_USER_EMAIL = "minjun@gimcheon.go.kr";

async function getDemoUser() {
  return prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
}

export async function createProject(formData: FormData) {
  const user = await getDemoUser();
  if (!user) throw new Error("데모 사용자를 찾을 수 없습니다.");

  const workspace = await prisma.workspace.findFirst();
  if (!workspace) throw new Error("워크스페이스를 찾을 수 없습니다.");

  const project = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      name: formData.get("name") as string,
      municipality: formData.get("municipality") as string,
      region: formData.get("region") as string,
      category: formData.get("category") as string,
      venueSummary: formData.get("venueSummary") as string,
      targetAudience: formData.get("targetAudience") as string,
      conceptSummary: formData.get("conceptSummary") as string,
      startDate: new Date(formData.get("startDate") as string),
      endDate: new Date(formData.get("endDate") as string),
      status: "draft",
      createdById: user.id,
    },
  });

  redirect(`/projects/${project.id}`);
}

export async function createIteration(
  projectId: string,
  data: {
    title: string;
    summary: string;
    assumptions: IterationAssumptions;
  }
) {
  const user = await getDemoUser();
  if (!user) throw new Error("데모 사용자를 찾을 수 없습니다.");

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("프로젝트를 찾을 수 없습니다.");

  const count = await prisma.iteration.count({ where: { projectId } });

  const iteration = await prisma.iteration.create({
    data: {
      projectId,
      versionNumber: count + 1,
      title: data.title,
      summary: data.summary,
      assumptionsJson: JSON.stringify(data.assumptions),
      status: "draft",
      createdById: user.id,
    },
  });

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}/iterations/${iteration.id}`);
}

export async function runIterationSimulation(iterationId: string) {
  const iteration = await prisma.iteration.findUnique({
    where: { id: iterationId },
    include: { project: true },
  });
  if (!iteration) throw new Error("반복안을 찾을 수 없습니다.");

  const assumptions: IterationAssumptions = JSON.parse(iteration.assumptionsJson);

  // API 신호 우선 조회, 실패 시 mock fallback
  const regional = await getRegionalDemandSignal(
    iteration.project.municipality,
    iteration.project.region,
    iteration.project.startDate
  );

  const result = runSimulation(
    assumptions,
    iteration.project.municipality,
    iteration.project.category as FestivalCategory,
    iteration.project.startDate,
    regional
  );

  await prisma.iteration.update({
    where: { id: iterationId },
    data: {
      simulationResultJson: JSON.stringify(result),
      scenarioJson: JSON.stringify(result.scenarioSummary),
      status: "simulated",
    },
  });

  revalidatePath(`/projects/${iteration.projectId}/iterations/${iterationId}`);
}

export async function updateIterationStatus(iterationId: string, status: string) {
  const iteration = await prisma.iteration.findUnique({ where: { id: iterationId } });
  if (!iteration) throw new Error("반복안을 찾을 수 없습니다.");

  await prisma.iteration.update({
    where: { id: iterationId },
    data: { status },
  });

  revalidatePath(`/projects/${iteration.projectId}/iterations/${iterationId}`);
  revalidatePath(`/projects/${iteration.projectId}`);
}

export async function addComment(
  iterationId: string,
  data: { type: string; content: string; sectionKey?: string }
) {
  const user = await getDemoUser();
  if (!user) throw new Error("데모 사용자를 찾을 수 없습니다.");

  const iteration = await prisma.iteration.findUnique({ where: { id: iterationId } });
  if (!iteration) throw new Error("반복안을 찾을 수 없습니다.");

  await prisma.comment.create({
    data: {
      iterationId,
      authorId: user.id,
      type: data.type,
      content: data.content,
      sectionKey: data.sectionKey,
    },
  });

  revalidatePath(`/projects/${iteration.projectId}/iterations/${iterationId}`);
}

export async function resolveComment(commentId: string) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { iteration: true },
  });
  if (!comment) throw new Error("댓글을 찾을 수 없습니다.");

  await prisma.comment.update({
    where: { id: commentId },
    data: { resolved: !comment.resolved },
  });

  revalidatePath(
    `/projects/${comment.iteration.projectId}/iterations/${comment.iterationId}`
  );
}

export async function fetchRegionalSignalForForm(
  municipality: string,
  region: string,
  startDateStr: string
) {
  try {
    const signal = await getRegionalDemandSignal(
      municipality,
      region,
      new Date(startDateStr)
    );
    return signal;
  } catch {
    return null;
  }
}

export async function finalizeIteration(iterationId: string, decisionReason: string) {
  const iteration = await prisma.iteration.findUnique({
    where: { id: iterationId },
    include: { project: true },
  });
  if (!iteration) throw new Error("반복안을 찾을 수 없습니다.");

  // Mark as final
  await prisma.iteration.update({
    where: { id: iterationId },
    data: { status: "final" },
  });

  // Update project status
  await prisma.project.update({
    where: { id: iteration.projectId },
    data: { status: "finalized" },
  });

  // Create or update archive
  const existingArchive = await prisma.archive.findUnique({
    where: { projectId: iteration.projectId },
  });

  if (existingArchive) {
    await prisma.archive.update({
      where: { id: existingArchive.id },
      data: {
        finalIterationId: iterationId,
        summary: `${iteration.project.name} 최종 계획 확정 (v${iteration.versionNumber})`,
        decisionReason,
      },
    });
  } else {
    await prisma.archive.create({
      data: {
        projectId: iteration.projectId,
        finalIterationId: iterationId,
        summary: `${iteration.project.name} 최종 계획 확정 (v${iteration.versionNumber})`,
        decisionReason,
      },
    });
  }

  revalidatePath(`/projects/${iteration.projectId}`);
  redirect(`/projects/${iteration.projectId}/archive`);
}

export interface MLAndAIReviewResult {
  mlPrediction: RegressionPrediction | null;
  aiReview: AIReview | null;
  error?: string;
}

export async function getMLAndAIReview(iterationId: string): Promise<MLAndAIReviewResult> {
  try {
    const iteration = await prisma.iteration.findUnique({
      where: { id: iterationId },
      include: { project: true },
    });
    if (!iteration || !iteration.simulationResultJson) {
      return { mlPrediction: null, aiReview: null, error: "시뮬레이션 결과가 없습니다." };
    }

    const assumptions: IterationAssumptions = JSON.parse(iteration.assumptionsJson);
    const simResult: SimulationResult = JSON.parse(iteration.simulationResultJson);

    // 아카이브된 실적 데이터 로드 (실제 방문자 수가 기록된 것만)
    const archives = await prisma.archive.findMany({
      where: { actualVisitors: { not: null } },
      include: { finalIteration: true },
    });
    const extraTrainingData = archives
      .filter((a) => a.finalIteration.simulationResultJson)
      .map((a) => {
        const archiveAssumptions: IterationAssumptions = JSON.parse(
          a.finalIteration.assumptionsJson
        );
        const archiveSim: SimulationResult = JSON.parse(
          a.finalIteration.simulationResultJson!
        );
        return {
          features: [
            archiveAssumptions.targetAudienceSize,
            archiveAssumptions.marketingIntensity,
            archiveAssumptions.viralPotential,
            archiveAssumptions.venueCapacityIndex,
            archiveAssumptions.seasonalBoost,
            archiveAssumptions.nearbyTourismLinkage,
            archiveSim.scores.demand,
          ],
          actual: a.actualVisitors!,
        };
      });

    const [mlPrediction, aiReview] = await Promise.all([
      Promise.resolve(predictVisitors(assumptions, simResult.scores.demand, extraTrainingData)),
      generateAIReview(
        assumptions,
        simResult,
        iteration.project.category,
        iteration.project.municipality
      ),
    ]);

    return { mlPrediction, aiReview };
  } catch (e) {
    return { mlPrediction: null, aiReview: null, error: String(e) };
  }
}

export async function recordActualVisitors(
  archiveId: string,
  actualVisitors: number
) {
  await prisma.archive.update({
    where: { id: archiveId },
    data: { actualVisitors },
  });

  const archive = await prisma.archive.findUnique({ where: { id: archiveId } });
  if (archive) revalidatePath(`/projects/${archive.projectId}/archive`);
}

export async function fetchAndRecordActualVisitors(archiveId: string): Promise<{
  visitors: number | null;
  source: "api" | "unavailable";
}> {
  const archive = await prisma.archive.findUnique({
    where: { id: archiveId },
    include: { project: true },
  });
  if (!archive) return { visitors: null, source: "unavailable" };

  const codes = getMunicipalityCode(archive.project.municipality);
  if (!codes) return { visitors: null, source: "unavailable" };

  // 축제 기간 기준으로 조회
  const start = archive.project.startDate;
  const end = archive.project.endDate;
  const startYmd = `${start.getFullYear()}${String(start.getMonth() + 1).padStart(2, "0")}${String(start.getDate()).padStart(2, "0")}`;
  const endYmd = `${end.getFullYear()}${String(end.getMonth() + 1).padStart(2, "0")}${String(end.getDate()).padStart(2, "0")}`;

  const visitors = await fetchTotalOutsiderVisitors(codes.signguCd, startYmd, endYmd);
  if (!visitors) return { visitors: null, source: "unavailable" };

  // 자동으로 DB에 저장
  await prisma.archive.update({
    where: { id: archiveId },
    data: { actualVisitors: visitors },
  });

  revalidatePath(`/projects/${archive.projectId}/archive`);
  return { visitors, source: "api" };
}
