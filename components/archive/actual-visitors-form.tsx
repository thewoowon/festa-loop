"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { recordActualVisitors, fetchAndRecordActualVisitors } from "@/lib/actions";
import { CheckCircle2, Database, RefreshCw } from "lucide-react";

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
  const [autoMsg, setAutoMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isAutoFetching, startAutoTransition] = useTransition();

  function handleSave() {
    const num = parseInt(value.replace(/,/g, ""), 10);
    if (isNaN(num) || num < 0) return;
    startTransition(async () => {
      await recordActualVisitors(archiveId, num);
      setSaved(true);
      setAutoMsg(null);
    });
  }

  function handleAutoFetch() {
    startAutoTransition(async () => {
      const result = await fetchAndRecordActualVisitors(archiveId);
      if (result.visitors) {
        setValue(result.visitors.toString());
        setSaved(true);
        setAutoMsg(`관광공사 빅데이터 기준 외지인 방문자 수 자동 조회됨`);
      } else {
        setAutoMsg("API 데이터 없음 — 수동으로 입력해주세요");
      }
    });
  }

  const numVal = parseInt(value.replace(/,/g, ""), 10);
  const diff = saved && !isNaN(numVal) && baselineEstimate
    ? numVal - baselineEstimate
    : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400">
          <Database className="w-3.5 h-3.5" />
          실제 방문자 수 (ML 학습 데이터)
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleAutoFetch}
          disabled={isAutoFetching}
          className="h-7 text-xs gap-1 text-blue-600 hover:text-blue-700"
        >
          {isAutoFetching ? (
            <><RefreshCw className="w-3 h-3 animate-spin" />조회 중…</>
          ) : (
            <><RefreshCw className="w-3 h-3" />관광공사 자동 조회</>
          )}
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Input
          type="text"
          placeholder="예: 14200"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
            setAutoMsg(null);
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
            ML 학습 데이터 등록됨
          </span>
        )}
      </div>

      {autoMsg && (
        <p className="text-xs text-blue-600">{autoMsg}</p>
      )}

      {diff !== null && baselineEstimate && (
        <p className="text-xs text-muted-foreground">
          예측 대비{" "}
          <span className={diff >= 0 ? "text-orange-600 font-medium" : "text-blue-600 font-medium"}>
            {diff >= 0 ? "+" : ""}{diff.toLocaleString()}명
          </span>{" "}
          ({diff >= 0 ? "+" : ""}{Math.round((diff / baselineEstimate) * 100)}%)
        </p>
      )}
    </div>
  );
}
