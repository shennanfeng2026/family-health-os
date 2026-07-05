"use client";

import { useActionState, useMemo, useState } from "react";
import type { ReportType, TreatmentEvent } from "@prisma/client";
import { Images, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { reportTypeLabels } from "@/lib/shared/labels";
import type { ReportActionState } from "@/lib/reports/actions";

const reportTypes: ReportType[] = ["LAB_TEST", "CT", "MRI", "ULTRASOUND", "PATHOLOGY", "PHYSICAL_EXAM", "OTHER"];

export function ReportForm({
  action,
  treatmentEvents = []
}: {
  action: (state: ReportActionState, formData: FormData) => Promise<ReportActionState>;
  treatmentEvents?: TreatmentEvent[];
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [files, setFiles] = useState<File[]>([]);
  const fileSummary = useMemo(() => {
    if (files.length === 0) return "支持一次选择多张图片，或上传一个 PDF";
    return files.map((file) => `${file.name} · ${formatFileSize(file.size)}`).join("\n");
  }, [files]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>上传检查报告</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="title">报告标题</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reportDate">报告日期</Label>
              <Input id="reportDate" name="reportDate" type="date" required />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="reportType">报告类型</Label>
            <Select id="reportType" name="reportType" defaultValue="LAB_TEST">
              {reportTypes.map((type) => (
                <option key={type} value={type}>
                  {reportTypeLabels[type]}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="treatmentEventId">归属治疗事件</Label>
            <Select id="treatmentEventId" name="treatmentEventId" defaultValue="">
              <option value="">不关联，先作为独立报告保存</option>
              {treatmentEvents.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="summary">摘要</Label>
            <Textarea id="summary" name="summary" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="reportText">报告文字 / 关键指标</Label>
            <Textarea id="reportText" name="reportText" placeholder="例如：空腹血糖 6.1 mmol/L，总胆固醇 5.4 mmol/L..." />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="attachment">报告文件</Label>
            <label
              htmlFor="attachment"
              className="grid min-h-28 cursor-pointer place-items-center rounded-md border border-dashed bg-background px-4 py-5 text-center transition-colors hover:border-primary hover:bg-muted/50 focus-within:ring-2 focus-within:ring-ring"
            >
              <Input
                id="attachment"
                name="attachment"
                type="file"
                accept="image/*,.pdf,.jpg,.jpeg,.png,application/pdf"
                multiple
                required
                className="sr-only"
                onChange={(event) => setFiles(Array.from(event.currentTarget.files ?? []))}
              />
              <span className="grid gap-2">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Images className="h-5 w-5" />
                </span>
                <span className="text-sm font-medium">{files.length > 0 ? `已选择 ${files.length} 个文件` : "点击上传报告图片/PDF"}</span>
                <span className="whitespace-pre-wrap text-xs leading-5 text-muted-foreground">{fileSummary}</span>
              </span>
            </label>
          </div>
          <Button className="w-full sm:w-fit" disabled={pending}>
            <Upload className="h-4 w-4" />
            {pending ? "上传中" : "上传报告"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function formatFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
