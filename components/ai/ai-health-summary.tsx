"use client";

import { useActionState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiSummaryActionState } from "@/lib/ai/actions";

export function AiHealthSummaryForm({
  action,
  enabled
}: {
  action: (state: AiSummaryActionState, formData: FormData) => Promise<AiSummaryActionState>;
  enabled: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI 健康时间线总览</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="rounded-md border bg-muted p-3 text-sm leading-6 text-muted-foreground">
          基于健康档案、体检、就诊、检查报告、治疗事件、用药和疫苗记录生成阶段性总览。本分析仅供参考，不能替代专业医生意见。
        </p>
        {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
        {state.success ? <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{state.success}</p> : null}
        <form action={formAction}>
          <Button className="w-full sm:w-fit" disabled={pending || !enabled}>
            <Sparkles className="h-4 w-4" />
            {pending ? "生成中" : enabled ? "基于健康时间线生成总览" : "未配置 AI Key"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
