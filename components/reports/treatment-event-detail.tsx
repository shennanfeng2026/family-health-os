import type {
  FileAsset,
  HealthReport,
  MedicalVisit,
  MedicationRecord,
  PhysicalExam,
  TreatmentEvent,
  TreatmentEventExam,
  TreatmentEventMedication,
  TreatmentEventReport,
  TreatmentEventVisit
} from "@prisma/client";
import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reportTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

type EventDetail = TreatmentEvent & {
  reports: Array<TreatmentEventReport & { report: HealthReport & { files: FileAsset[] } }>;
  visits: Array<TreatmentEventVisit & { visit: MedicalVisit & { files: FileAsset[] } }>;
  exams: Array<TreatmentEventExam & { exam: PhysicalExam }>;
  medications: Array<TreatmentEventMedication & { medication: MedicationRecord }>;
};

export function TreatmentEventDetail({ event }: { event: EventDetail }) {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{event.title}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <Badge>{formatDate(event.eventDate)}</Badge>
            <span>{event.reports.length} 份报告</span>
            <span>{event.visits.length} 条就诊</span>
            <span>{event.exams.length} 条体检</span>
            <span>{event.medications.length} 条用药</span>
          </div>
          {event.context ? <p className="text-sm text-muted-foreground">{event.context}</p> : null}
          {event.aiSummary ? <div className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm leading-6">{event.aiSummary}</div> : null}
        </CardContent>
      </Card>

      <LinkedSection title="检查报告">
        {event.reports.map(({ report }) => (
          <LinkedItem key={report.id} title={report.title} meta={`${reportTypeLabels[report.reportType]} · ${formatDate(report.reportDate)}`}>
            {report.summary || report.reportText || `${report.files.length} 个附件`}
          </LinkedItem>
        ))}
      </LinkedSection>

      <LinkedSection title="医疗记录">
        {event.visits.map(({ visit }) => (
          <LinkedItem
            key={visit.id}
            title={[visit.hospital, visit.department].filter(Boolean).join(" · ") || "就诊记录"}
            meta={formatDate(visit.visitDate)}
          >
            {[visit.chiefComplaint, visit.diagnosis, visit.treatmentPlan].filter(Boolean).join("\n") || `${visit.files.length} 个附件`}
          </LinkedItem>
        ))}
      </LinkedSection>

      <LinkedSection title="体检记录">
        {event.exams.map(({ exam }) => (
          <LinkedItem key={exam.id} title="体检记录" meta={formatDate(exam.examDate)}>
            {[
              exam.bmi ? `BMI ${exam.bmi}` : null,
              exam.weightKg ? `体重 ${exam.weightKg} kg` : null,
              exam.systolicBp && exam.diastolicBp ? `血压 ${exam.systolicBp}/${exam.diastolicBp}` : null,
              exam.fastingGlucose ? `空腹血糖 ${exam.fastingGlucose}` : null,
              exam.notes
            ]
              .filter(Boolean)
              .join("；") || "已记录体检数据。"}
          </LinkedItem>
        ))}
      </LinkedSection>

      <LinkedSection title="用药记录">
        {event.medications.map(({ medication }) => (
          <LinkedItem key={medication.id} title={medication.medicineName} meta={formatDate(medication.startDate)}>
            {[medication.dosage, medication.frequency, medication.notes].filter(Boolean).join(" · ") || "按说明/医嘱"}
          </LinkedItem>
        ))}
      </LinkedSection>
    </div>
  );
}

function LinkedSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">{children}</div>
      </CardContent>
    </Card>
  );
}

function LinkedItem({ title, meta, children }: { title: string; meta: string; children: React.ReactNode }) {
  return (
    <article className="rounded-md border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className="bg-muted text-muted-foreground">{meta}</Badge>
        <h3 className="font-medium">{title}</h3>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{children}</p>
    </article>
  );
}
