"use client";

import { useActionState } from "react";
import type { FileAsset, HealthReport } from "@prisma/client";
import { Layers3, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ReportActionState } from "@/lib/reports/actions";
import { reportTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

type ReportSetAnalysisFormProps = {
  reports: Array<HealthReport & { files: FileAsset[] }>;
  enabled: boolean;
  action: (state: ReportActionState, formData: FormData) => Promise<ReportActionState>;
};

export function ReportSetAnalysisForm({ reports, enabled, action }: ReportSetAnalysisFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers3 className="h-4 w-4 text-primary" />
          一次治疗组合解读
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          <p className="rounded-md border bg-muted p-3 text-sm leading-6 text-muted-foreground">
            勾选同一次就诊、治疗或复查相关的多份报告，AI 会把它们放在一起整理关联变化和就医沟通问题。
          </p>
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          {state.success ? <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{state.success}</p> : null}

          <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
            <div className="grid gap-2">
              <Label htmlFor="eventTitle">事件名称</Label>
              <Input id="eventTitle" name="eventTitle" placeholder="例如：2026-06 贲门 ESD 治疗" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="eventDate">事件日期</Label>
              <Input id="eventDate" name="eventDate" type="date" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="context">本次背景</Label>
            <Textarea id="context" name="context" className="min-h-20" placeholder="例如：本次是发烧后复查、术后复查、年度体检异常后进一步检查。" />
          </div>

          <div className="grid gap-3">
            <Label>选择报告</Label>
            {reports.length < 2 ? (
              <p className="rounded-md border bg-muted p-3 text-sm text-muted-foreground">至少需要 2 份报告才能组合解读。</p>
            ) : (
              <div className="grid max-h-80 gap-2 overflow-auto rounded-md border p-2">
                {reports.map((report, index) => (
                  <label key={report.id} className="flex cursor-pointer items-start gap-3 rounded-md p-2 hover:bg-muted">
                    <input
                      type="checkbox"
                      name="reportIds"
                      value={report.id}
                      defaultChecked={index < 3}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{report.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge className="bg-muted text-muted-foreground">{reportTypeLabels[report.reportType]}</Badge>
                        <span>{formatDate(report.reportDate)}</span>
                        <span>{report.files.length} 个附件</span>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <Button className="h-11 w-full sm:w-fit" disabled={pending || !enabled || reports.length < 2}>
            <Sparkles className="h-4 w-4" />
            {enabled ? (pending ? "保存中" : "生成并保存治疗事件") : "未配置 Key"}
          </Button>

          {state.analysis ? <div className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm leading-6">{state.analysis}</div> : null}
        </form>
      </CardContent>
    </Card>
  );
}
