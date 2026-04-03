export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateShort(date: Date | string) {
  return new Date(date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function formatNumber(n: number) {
  return n.toLocaleString("ko-KR");
}

export const PROJECT_STATUS_LABEL: Record<string, string> = {
  draft: "초안",
  in_review: "검토 중",
  revision_requested: "수정 요청",
  finalized: "확정",
  archived: "아카이브",
};

export const ITERATION_STATUS_LABEL: Record<string, string> = {
  draft: "초안",
  simulated: "시뮬레이션 완료",
  under_review: "검토 중",
  revised: "수정됨",
  final_candidate: "최종 후보",
  final: "최종 확정",
};

export const PROJECT_STATUS_COLOR: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  in_review: "bg-amber-100 text-amber-700",
  revision_requested: "bg-orange-100 text-orange-700",
  finalized: "bg-green-100 text-green-700",
  archived: "bg-purple-100 text-purple-700",
};

export const ITERATION_STATUS_COLOR: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  simulated: "bg-blue-100 text-blue-700",
  under_review: "bg-amber-100 text-amber-700",
  revised: "bg-cyan-100 text-cyan-700",
  final_candidate: "bg-violet-100 text-violet-700",
  final: "bg-green-100 text-green-700",
};

export const RISK_LABEL: Record<string, string> = {
  low: "낮음",
  medium: "보통",
  high: "높음",
  very_high: "매우 높음",
};

export const RISK_COLOR: Record<string, string> = {
  low: "bg-green-100 text-green-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-orange-100 text-orange-700",
  very_high: "bg-red-100 text-red-700",
};

export const CATEGORY_LABEL: Record<string, string> = {
  food: "음식",
  culture: "문화예술",
  traditional: "전통문화",
  music: "음악",
  outdoor: "야외활동",
  wellness: "웰니스",
  family: "가족",
  "local-specialty": "지역특산",
};

export const COMMENT_TYPE_LABEL: Record<string, string> = {
  assumption: "가정 검토",
  operations: "운영 우려",
  marketing: "마케팅 우려",
  data: "데이터 검토",
  approval: "승인 의견",
};
