"use client";

import { useState, useTransition } from "react";
import { updateIterationStatus, finalizeIteration } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, ClipboardList, ArrowRight } from "lucide-react";

const STATUS_TRANSITIONS: Record<string, { label: string; nextStatus: string }[]> = {
  draft: [{ label: "검토 요청", nextStatus: "under_review" }],
  simulated: [{ label: "검토 요청", nextStatus: "under_review" }],
  under_review: [
    { label: "수정 완료", nextStatus: "revised" },
    { label: "최종 후보로 지정", nextStatus: "final_candidate" },
  ],
  revised: [{ label: "검토 요청", nextStatus: "under_review" }],
  final_candidate: [{ label: "최종 확정", nextStatus: "final" }],
};

export function StatusActions({
  iterationId,
  projectId,
  currentStatus,
  hasSimulation,
}: {
  iterationId: string;
  projectId: string;
  currentStatus: string;
  hasSimulation: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [showFinalizeDialog, setShowFinalizeDialog] = useState(false);
  const [decisionReason, setDecisionReason] = useState("");

  const transitions = STATUS_TRANSITIONS[currentStatus] ?? [];

  function handleTransition(nextStatus: string) {
    if (nextStatus === "final") {
      setShowFinalizeDialog(true);
      return;
    }
    startTransition(async () => {
      await updateIterationStatus(iterationId, nextStatus);
    });
  }

  function handleFinalize() {
    if (!decisionReason.trim()) return;
    startTransition(async () => {
      await finalizeIteration(iterationId, decisionReason);
    });
  }

  if (currentStatus === "final") return null;

  return (
    <>
      <div className="flex items-center gap-2">
        {transitions.map(({ label, nextStatus }) => (
          <Button
            key={nextStatus}
            variant={nextStatus === "final_candidate" || nextStatus === "final" ? "default" : "outline"}
            size="sm"
            className="gap-1.5"
            onClick={() => handleTransition(nextStatus)}
            disabled={isPending || (nextStatus !== "under_review" && !hasSimulation)}
          >
            {nextStatus === "final_candidate" || nextStatus === "final" ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <ClipboardList className="w-3.5 h-3.5" />
            )}
            {label}
          </Button>
        ))}
      </div>

      <Dialog open={showFinalizeDialog} onOpenChange={setShowFinalizeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>반복안 최종 확정</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              이 반복안을 최종 계획으로 확정합니다. 프로젝트 아카이브가 생성됩니다.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="reason">최종 선택 사유 *</Label>
              <Textarea
                id="reason"
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                placeholder="이 반복안을 최종 계획으로 선택한 이유를 기술하세요."
                rows={4}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowFinalizeDialog(false)}
              >
                취소
              </Button>
              <Button
                onClick={handleFinalize}
                disabled={isPending || !decisionReason.trim()}
                className="gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isPending ? "확정 중..." : "최종 확정 및 아카이브"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
