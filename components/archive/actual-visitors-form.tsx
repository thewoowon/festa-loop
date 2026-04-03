"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { recordActualVisitors } from "@/lib/actions";
import { CheckCircle2, Database } from "lucide-react";

interface ActualVisitorsFormProps {
  archiveId: string;
  currentValue: number | null;
  baselineEstimate: number | null;
}

export function ActualVisitorsForm({
  archiveId,
  currentValue,
  baselineEstimate,
}: ActualVisitorsFormProps) {
  const [value, setValue] = useState(currentValue?.toString() ?? "");
  const [saved, setSaved] = useState(!!currentValue);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    const num = parseInt(value.replace(/,/g, ""), 10);
    if (isNaN(num) || num < 0) return;

    startTransition(async () => {
      await recordActualVisitors(archiveId, num);
      setSaved(true);
    });
  }

  const diff =
    saved && value && baselineEstimate
      ? parseInt(value.replace(/,/g, ""), 10) - baselineEstimate
      : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400">
        <Database className="w-3.5 h-3.5" />
        실제 방문자 수 입력 (ML 학습 데이터)
      </div>

      <div className="flex items-center gap-2">
        <Input
          type="text"
          placeholder="예: 14200"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
          }}
          className="h-8 text-sm w-40"
        />
        <span className="text-sm text-muted-foreground">명</span>
        <Button
          size="sm"
          variant="outline"
          onClick={handleSave}
          disabled={isPending || !value}
          className="h-8 text-xs"
        >
          {isPending ? "저장 중…" : saved ? "수정" : "저장"}
        </Button>
        {saved && (
          <span className="flex items-center gap-1 text-xs text-green-600">
            <CheckCircle2 className="w-3.5 h-3.5" />
            ML 학습 데이터로 등록됨
          </span>
        )}
      </div>

      {diff !== null && baselineEstimate && (
        <p className="text-xs text-muted-foreground">
          예측 대비{" "}
          <span className={diff >= 0 ? "text-orange-600 font-medium" : "text-blue-600 font-medium"}>
            {diff >= 0 ? "+" : ""}
            {diff.toLocaleString()}명
          </span>{" "}
          ({Math.round((diff / baselineEstimate) * 100) > 0 ? "+" : ""}
          {Math.round((diff / baselineEstimate) * 100)}%)
        </p>
      )}
    </div>
  );
}
