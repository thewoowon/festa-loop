import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../lib/generated/prisma/client";
import { runSimulation } from "../lib/simulation/engine";
import type { IterationAssumptions } from "../lib/types";
import { resolve } from "path";

const url = process.env.TURSO_DATABASE_URL ?? `file:${resolve(process.cwd(), "prisma/dev.db")}`;
const authToken = process.env.TURSO_AUTH_TOKEN;
const adapter = new PrismaLibSql({ url, authToken });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean up
  await prisma.archive.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.iteration.deleteMany();
  await prisma.project.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.user.deleteMany();

  // Users
  const planner = await prisma.user.create({
    data: { name: "김민준", email: "minjun@gimcheon.go.kr", role: "planner" },
  });
  const reviewer = await prisma.user.create({
    data: { name: "이서연", email: "seoyeon@gimcheon.go.kr", role: "reviewer" },
  });
  const approver = await prisma.user.create({
    data: { name: "박철수", email: "chulsoo@gimcheon.go.kr", role: "approver" },
  });

  // Workspace
  const workspace = await prisma.workspace.create({
    data: {
      name: "김천시 문화관광과",
      description: "김천시 축제 및 문화관광 기획 워크스페이스",
    },
  });

  // ─── Project 1: 김천 황금 김밥 축제 (demo narrative) ───────────────────────
  const project1 = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      name: "2027 김천 황금 김밥 축제",
      municipality: "김천시",
      region: "경상북도",
      category: "food",
      venueSummary: "김천종합스포츠공원 일원 (야외 특설무대 및 푸드존)",
      targetAudience: "가족 단위, 음식 문화 관심층, 경상북도 지역 주민",
      conceptSummary:
        "김천의 특산물을 활용한 대형 김밥 퍼포먼스와 체험 부스를 중심으로, 지역 음식 문화를 알리는 2박 3일 음식 축제",
      startDate: new Date("2027-05-14"),
      endDate: new Date("2027-05-16"),
      status: "finalized",
      createdById: planner.id,
    },
  });

  // Iteration 1 – 초기 기획 (수요 과소추정)
  const assumptions1: IterationAssumptions = {
    targetAudienceSize: 5,
    localAwarenessLevel: 4,
    marketingIntensity: 4,
    viralPotential: 4,
    accessibilityConvenience: 6,
    nearbyTourismLinkage: 5,
    venueCapacityIndex: 5,
    staffingReadiness: 5,
    foodServiceReadiness: 5,
    overflowHandlingReadiness: 4,
    seasonalBoost: 7,
    plannerNotes: "초기 기획 단계. 보수적으로 추정했습니다.",
  };
  const simResult1 = runSimulation(assumptions1, "김천시", "food", new Date("2027-05-14"));

  const iter1 = await prisma.iteration.create({
    data: {
      projectId: project1.id,
      versionNumber: 1,
      title: "초안 — 보수적 수요 추정",
      summary: "첫 번째 기획안. 마케팅 강도와 바이럴 효과를 낮게 추정한 초안.",
      assumptionsJson: JSON.stringify(assumptions1),
      simulationResultJson: JSON.stringify(simResult1),
      scenarioJson: JSON.stringify(simResult1.scenarioSummary),
      status: "under_review",
      createdById: planner.id,
    },
  });

  await prisma.comment.createMany({
    data: [
      {
        iterationId: iter1.id,
        authorId: reviewer.id,
        type: "assumption",
        content:
          "최근 SNS에서 김천 음식 콘텐츠가 급증하고 있습니다. 바이럴 잠재력을 4로 잡기엔 너무 보수적인 것 같습니다. 최소 7 이상으로 재검토 필요합니다.",
        resolved: true,
        sectionKey: "viralPotential",
      },
      {
        iterationId: iter1.id,
        authorId: approver.id,
        type: "operations",
        content:
          "행사장 인근 직지사와 황악산 연계 방문객 유입 효과도 고려해야 합니다. 인근 관광 연계 지수를 상향 조정 검토 바랍니다.",
        resolved: true,
        sectionKey: "nearbyTourismLinkage",
      },
      {
        iterationId: iter1.id,
        authorId: reviewer.id,
        type: "marketing",
        content:
          "5월 황금연휴 기간과 겹치므로 계절 효과가 실제로는 더 높을 수 있습니다. 시뮬레이션 결과상 집중 위험도를 주의 깊게 봐야 합니다.",
        resolved: false,
      },
    ],
  });

  // Iteration 2 – 수정안 (현실적 반영)
  const assumptions2: IterationAssumptions = {
    targetAudienceSize: 7,
    localAwarenessLevel: 6,
    marketingIntensity: 7,
    viralPotential: 8,
    accessibilityConvenience: 7,
    nearbyTourismLinkage: 8,
    venueCapacityIndex: 5,
    staffingReadiness: 6,
    foodServiceReadiness: 6,
    overflowHandlingReadiness: 5,
    seasonalBoost: 9,
    plannerNotes:
      "검토 의견 반영. SNS 바이럴 가능성과 황금연휴 효과, 인근 관광 연계를 상향 조정. 행사장 수용 인원은 현상 유지.",
  };
  const simResult2 = runSimulation(assumptions2, "김천시", "food", new Date("2027-05-14"));

  const iter2 = await prisma.iteration.create({
    data: {
      projectId: project1.id,
      versionNumber: 2,
      title: "수정안 — 바이럴 효과 및 연휴 반영",
      summary: "검토팀 피드백 반영. 바이럴 잠재력, 관광 연계, 시즌 효과 상향 조정.",
      assumptionsJson: JSON.stringify(assumptions2),
      simulationResultJson: JSON.stringify(simResult2),
      scenarioJson: JSON.stringify(simResult2.scenarioSummary),
      status: "final",
      createdById: planner.id,
    },
  });

  await prisma.comment.createMany({
    data: [
      {
        iterationId: iter2.id,
        authorId: approver.id,
        type: "approval",
        content:
          "수정안 검토 완료. 공격적 시나리오 기준 집중 위험도가 높으므로 오버플로우 전략 강화가 필요합니다. 직지사 주차장 예약 및 셔틀 운행 계획 사전 협의 요망.",
        resolved: false,
      },
      {
        iterationId: iter2.id,
        authorId: reviewer.id,
        type: "operations",
        content:
          "인력 배치를 행사 첫날 피크 시간대(오전 11시~오후 2시) 기준으로 증원 계획 수립 권고.",
        resolved: true,
      },
    ],
  });

  // Archive
  await prisma.archive.create({
    data: {
      projectId: project1.id,
      finalIterationId: iter2.id,
      summary:
        "2027 김천 황금 김밥 축제 최종 계획 확정. 바이럴 잠재력과 황금연휴 시즌 효과를 반영한 수정안(v2) 채택.",
      decisionReason:
        "초안(v1) 대비 수정안(v2)은 SNS 바이럴 효과와 연휴 시즌 특수를 현실적으로 반영했으며, 인근 관광지 연계 오버플로우 전략도 포함. 검토팀 전원 수정안 채택 동의.",
    },
  });

  // ─── Project 2: 전주 전통문화 야시장 (in_review) ──────────────────────────
  const project2 = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      name: "2027 전주 달빛 전통문화 야시장",
      municipality: "전주시",
      region: "전라북도",
      category: "traditional",
      venueSummary: "전주 한옥마을 경기전 일원",
      targetAudience: "MZ세대, 외국인 관광객, 전통문화 관심층",
      conceptSummary: "전통 공예, 음식, 공연이 어우러진 야간 전통문화 체험 장터",
      startDate: new Date("2027-09-20"),
      endDate: new Date("2027-09-22"),
      status: "in_review",
      createdById: planner.id,
    },
  });

  const assumptions3: IterationAssumptions = {
    targetAudienceSize: 8,
    localAwarenessLevel: 8,
    marketingIntensity: 7,
    viralPotential: 9,
    accessibilityConvenience: 9,
    nearbyTourismLinkage: 9,
    venueCapacityIndex: 4,
    staffingReadiness: 6,
    foodServiceReadiness: 7,
    overflowHandlingReadiness: 5,
    seasonalBoost: 8,
    plannerNotes:
      "한옥마을은 기존 인프라 활용. 행사장 수용 인원이 제한적이므로 분산 전략 필수.",
  };
  const simResult3 = runSimulation(assumptions3, "전주시", "traditional", new Date("2027-09-20"));

  const iter3 = await prisma.iteration.create({
    data: {
      projectId: project2.id,
      versionNumber: 1,
      title: "초안 — 한옥마을 야시장 1차 기획",
      summary: "경기전 일원 야간 운영. 수용 인원 제약 고려한 분산형 구성.",
      assumptionsJson: JSON.stringify(assumptions3),
      simulationResultJson: JSON.stringify(simResult3),
      scenarioJson: JSON.stringify(simResult3.scenarioSummary),
      status: "under_review",
      createdById: planner.id,
    },
  });

  await prisma.comment.create({
    data: {
      iterationId: iter3.id,
      authorId: reviewer.id,
      type: "assumption",
      content:
        "한옥마을 인근 덕진공원과 완산칠봉꽃동산을 연계 포인트로 지정해 분산을 유도해야 합니다. 오버플로우 처리 준비도를 5에서 최소 7 이상으로 높일 것을 권고합니다.",
      resolved: false,
    },
  });

  // ─── Project 3: 강릉 해변 음악축제 (draft) ────────────────────────────────
  const project3 = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      name: "2027 강릉 해변 여름 음악축제",
      municipality: "강릉시",
      region: "강원도",
      category: "music",
      venueSummary: "경포해변 특설 야외무대",
      targetAudience: "20-30대, 음악 팬, 여름 휴가객",
      conceptSummary: "인디/일렉트로닉 음악 중심의 3일간 해변 음악 축제",
      startDate: new Date("2027-07-25"),
      endDate: new Date("2027-07-27"),
      status: "draft",
      createdById: planner.id,
    },
  });

  const assumptions4: IterationAssumptions = {
    targetAudienceSize: 9,
    localAwarenessLevel: 6,
    marketingIntensity: 8,
    viralPotential: 9,
    accessibilityConvenience: 7,
    nearbyTourismLinkage: 8,
    venueCapacityIndex: 6,
    staffingReadiness: 5,
    foodServiceReadiness: 5,
    overflowHandlingReadiness: 4,
    seasonalBoost: 10,
    plannerNotes: "여름 성수기 해변 특성상 수요 집중 예상. 안전 관리 계획 필수.",
  };
  const simResult4 = runSimulation(assumptions4, "강릉시", "music", new Date("2027-07-25"));

  await prisma.iteration.create({
    data: {
      projectId: project3.id,
      versionNumber: 1,
      title: "초안 — 경포해변 여름 음악축제",
      summary: "해변 야외무대 중심 3일 음악 축제 1차 기획.",
      assumptionsJson: JSON.stringify(assumptions4),
      simulationResultJson: JSON.stringify(simResult4),
      scenarioJson: JSON.stringify(simResult4.scenarioSummary),
      status: "simulated",
      createdById: planner.id,
    },
  });

  console.log("✅ Seed completed.");
  console.log(`  Users: ${planner.name}, ${reviewer.name}, ${approver.name}`);
  console.log(`  Workspace: ${workspace.name}`);
  console.log(`  Projects: ${project1.name}, ${project2.name}, ${project3.name}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
