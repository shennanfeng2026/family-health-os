"use client";

import { useActionState } from "react";
import type React from "react";
import type { FileAsset, HealthReport, MedicalVisit, MedicationRecord, PhysicalExam } from "@prisma/client";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { ReportActionState } from "@/lib/reports/actions";
import { reportTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

type AttachOptions = {
  reports: Array<HealthReport & { files: FileAsset[] }>;
  visits: Array<MedicalVisit & { files: FileAsset[] }>;
  exams: PhysicalExam[];
  medications: MedicationRecord[];
};

export function TreatmentEventAttachForm({
  action,
  options,
  attached
}: {
  action: (state: ReportActionState, formData: FormData) => Promise<ReportActionState>;
  options: AttachOptions;
  attached: {
    reportIds: string[];
    visitIds: string[];
    examIds: string[];
    medicationIds: string[];
  };
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>追加资料</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          {state.success ? <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{state.success}</p> : null}

          <AttachGroup title="检查报告">
            {options.reports.map((report) => (
              <CheckRow key={report.id} name="reportIds" value={report.id} disabled={attached.reportIds.includes(report.id)}>
                {reportTypeLabels[report.reportType]} · {formatDate(report.reportDate)} · {report.title}
              </CheckRow>
            ))}
          </AttachGroup>

          <AttachGroup title="医疗记录">
            {options.visits.map((visit) => (
              <CheckRow key={visit.id} name="visitIds" value={visit.id} disabled={attached.visitIds.includes(visit.id)}>
                {formatDate(visit.visitDate)} · {[visit.hospital, visit.department].filter(Boolean).join(" · ") || "就诊记录"}
              </CheckRow>
            ))}
          </AttachGroup>

          <AttachGroup title="体检记录">
            {options.exams.map((exam) => (
              <CheckRow key={exam.id} name="examIds" value={exam.id} disabled={attached.examIds.includes(exam.id)}>
                {formatDate(exam.examDate)} · {exam.bmi ? `BMI ${exam.bmi}` : "体检记录"}
              </CheckRow>
            ))}
          </AttachGroup>

          <AttachGroup title="用药记录">
            {options.medications.map((medication) => (
              <CheckRow key={medication.id} name="medicationIds" value={medication.id} disabled={attached.medicationIds.includes(medication.id)}>
                {formatDate(medication.startDate)} · {medication.medicineName}
              </CheckRow>
            ))}
          </AttachGroup>

          <Button className="h-11 w-full sm:w-fit" disabled={pending}>
            <PlusCircle className="h-4 w-4" />
            {pending ? "追加中" : "追加到治疗事件"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function AttachGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label>{title}</Label>
      <div className="grid max-h-44 gap-1 overflow-auto rounded-md border p-2 text-sm">{children}</div>
    </div>
  );
}

function CheckRow({ name, value, disabled, children }: { name: string; value: string; disabled: boolean; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 rounded-md p-2 hover:bg-muted has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
      <input type="checkbox" name={name} value={value} disabled={disabled} className="mt-1 h-4 w-4 accent-primary" />
      <span>{disabled ? "已关联 · " : ""}{children}</span>
    </label>
  );
}
