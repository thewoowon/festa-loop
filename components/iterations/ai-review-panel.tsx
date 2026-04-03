"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getMLAndAIReview, type MLAndAIReviewResult } from "@/lib/actions";
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, RefreshCw } from "lucide-react";

interface AIReviewPanelProps {
  iterationId: string;
}

const OUTLOOK_CONFIG = {
  positive: {
    label: "긍정적",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: "✅",
  },
  cautious: {
    label: "주의 필요",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    icon: "⚠️",
  },
  warning: {
    label: "위험 경고",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: "🚨",
  },
} as const;

export function AIReviewPanel({ iterationId }: AIReviewPanelProps) {
  const [result, setResult] = useState<MLAndAIReviewResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleRun() {
    startTransition(async () => {
      const data = await getMLAndAIReview(iterationId);
      setResult(data);
    });
  }

  const outlook = result?.aiReview?.outlook
    ? OUTLOOK_CONFIG[result.aiReview.outlook]
    : null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-500" />
            <CardTitle className="text-sm font-semibold">AI 기획 분석</CardTitle>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleRun}
            disabled={isPending}
            className="h-7 text-xs gap-1"
          >
            {isPending ? (
              <>
                <RefreshCw className="w-3 h-3 animate-spin" />
                분석 중…
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" />
                {result ? "재분석" : "AI 분석 실행"}
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {!result && !isPending && (
          <p className="text-xs text-muted-foreground text-center py-4">
            시뮬레이션 결과를 바탕으로 ML 예측과 AI 검토 의견을 생성합니다.
          </p>
        )}

        {isPending && (
          <div className="flex flex-col items-center gap-2 py-6">
            <RefreshCw className="w-5 h-5 animate-spin text-violet-400" />
            <p className="text-xs text-muted-foreground">Claude가 기획안을 검토하고 있습니다…</p>
          </div>
        )}

        {result?.error && (
          <p className="text-xs text-red-500 text-center py-2">{result.error}</p>
        )}

        {result && !result.error && (
          <>
            {/* ML Prediction */}
            {result.mlPrediction && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                  <span className="text-xs font-semibold">ML 회귀 예측</span>
                  {!result.mlPrediction.isReliable && (
                    <Badge variant="outline" className="text-[10px] h-4 px-1">
                      학습 데이터 부족
                    </Badge>
                  )}
                </div>
                <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                    {result.mlPrediction.predicted.toLocaleString()}명
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    신뢰 구간: {result.mlPrediction.confidenceRange.low.toLocaleString()}
                    {" — "}
                    {result.mlPrediction.confidenceRange.high.toLocaleString()}명
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    학습 데이터 {result.mlPrediction.trainedOn}건 기반
                  </div>
                </div>
              </div>
            )}

            {result.mlPrediction && result.aiReview && (
              <Separator />
            )}

            {/* AI Review */}
            {result.aiReview && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                    <span className="text-xs font-semibold">AI 기획 검토</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {outlook && (
                      <Badge
                        variant="outline"
                        className={`text-[10px] h-5 px-1.5 ${outlook.color}`}
                      >
                        {outlook.icon} {outlook.label}
                      </Badge>
                    )}
                    {!result.aiReview.generated && (
                      <Badge variant="outline" className="text-[10px] h-5 px-1.5 text-muted-foreground">
                        기본 검토
                      </Badge>
                    )}
                  </div>
                </div>

                <p className="text-sm leading-relaxed">{result.aiReview.summary}</p>

                {result.aiReview.concerns.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="w-3 h-3" />
                      주요 우려사항
                    </div>
                    <ul className="space-y-1">
                      {result.aiReview.concerns.map((c, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex gap-2">
                          <span className="text-amber-500 mt-0.5">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.aiReview.suggestions.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400">
                      <Lightbulb className="w-3 h-3" />
                      개선 제안
                    </div>
                    <ul className="space-y-1">
                      {result.aiReview.suggestions.map((s, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex gap-2">
                          <span className="text-green-500 mt-0.5">→</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
