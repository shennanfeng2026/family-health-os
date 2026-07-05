"use client";

import { useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { runInsuranceAnalysis } from "@/lib/insurance/analysis-actions";

export function InsuranceAnalysisPanel({ enabled }: { enabled: boolean }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI 保障分析</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="rounded-md border bg-muted p-3 text-sm text-muted-foreground">仅供参考，不构成保险建议。</p>
        {error ? <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
        {result ? <p className="whitespace-pre-wrap text-sm leading-6">{result}</p> : null}
        <Button
          disabled={pending || !enabled}
          onClick={() => {
            startTransition(async () => {
              const response = await runInsuranceAnalysis();
              setError(response.error ?? "");
              setResult(response.result ?? "");
            });
          }}
        >
          <Sparkles className="h-4 w-4" />
          {enabled ? (pending ? "分析中" : "生成保障分析") : "未配置 Key"}
        </Button>
      </CardContent>
    </Card>
  );
}
