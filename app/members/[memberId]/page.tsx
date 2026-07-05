import { notFound } from "next/navigation";
import Link from "next/link";
import { Activity, Edit3, FileText, HeartPulse, Layers3, Phone, Pill, Ruler, Scale, Sparkles, Stethoscope, Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HealthTimeline } from "@/components/health-profile/health-timeline";
import { ProfileEntryManager } from "@/components/health-profile/profile-entry-manager";
import { ProfileEntryForm } from "@/components/health-profile/profile-entry-form";
import { AvatarUploadForm } from "@/components/members/avatar-upload-form";
import { MemberAvatar } from "@/components/members/member-avatar";
import { MemberForm } from "@/components/members/member-form";
import { PageHeader } from "@/components/layout/page-header";
import { createHealthProfileEntry } from "@/lib/health-profile/actions";
import { uploadMemberAvatar } from "@/lib/members/avatar-actions";
import { updateMember } from "@/lib/members/actions";
import { getMemberById } from "@/lib/members/queries";
import {
  bloodTypeLabels,
  genderLabels,
  healthProfileCertaintyLabels,
  healthProfileFrequencyLabels,
  healthProfileSeverityLabels,
  healthProfileSourceLabels,
  healthProfileTimePrecisionLabels,
  healthProfileTypeLabels,
  relationshipLabels
} from "@/lib/shared/labels";
import { calculateAge, formatDate } from "@/lib/shared/utils";

type MemberDetailPageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function MemberDetailPage({ params }: MemberDetailPageProps) {
  const { memberId } = await params;
  const member = await getMemberById(memberId);

  if (!member) {
    notFound();
  }

  const age = calculateAge(member.birthDate);
  const profileAction = createHealthProfileEntry.bind(null, member.id);
  const editAction = updateMember.bind(null, member.id);
  const avatarAction = uploadMemberAvatar.bind(null, member.id);
  const healthTimelineEntries = [
    ...member.healthProfileEntries.map((entry) => ({
      id: `profile-${entry.id}`,
      source: healthProfileTypeLabels[entry.type],
      title: entry.title,
      description: [
        entry.description,
        `确认程度：${healthProfileCertaintyLabels[entry.certainty]}`,
        entry.source !== "UNKNOWN" ? `信息来源：${healthProfileSourceLabels[entry.source]}` : null,
        entry.timePrecision !== "UNKNOWN" ? `时间精度：${healthProfileTimePrecisionLabels[entry.timePrecision]}` : null,
        entry.approximateTime ? `大概时间：${entry.approximateTime}` : null,
        entry.frequency !== "UNKNOWN" ? `出现频率：${healthProfileFrequencyLabels[entry.frequency]}` : null,
        entry.severity !== "UNKNOWN" ? `严重程度：${healthProfileSeverityLabels[entry.severity]}` : null,
        entry.relatedPeople ? `相关家人：${entry.relatedPeople}` : null
      ]
        .filter(Boolean)
        .join("\n"),
      occurredAt: entry.occurredAt
    })),
    ...member.physicalExams.map((exam) => ({
      id: `exam-${exam.id}`,
      source: "体检记录",
      title: "体检记录",
      description: [
        exam.bmi ? `BMI ${exam.bmi}` : null,
        exam.weightKg ? `体重 ${exam.weightKg} kg` : null,
        exam.systolicBp && exam.diastolicBp ? `血压 ${exam.systolicBp}/${exam.diastolicBp}` : null,
        exam.fastingGlucose ? `空腹血糖 ${exam.fastingGlucose}` : null,
        exam.notes
      ]
        .filter(Boolean)
        .join("；") || "已记录体检数据。",
      occurredAt: exam.examDate
    })),
    ...member.medicalVisits.map((visit) => ({
      id: `visit-${visit.id}`,
      source: "医疗记录",
      title: [visit.hospital, visit.department].filter(Boolean).join(" · ") || "就诊记录",
      description: [
        visit.chiefComplaint ? `主诉：${visit.chiefComplaint}` : null,
        visit.diagnosis ? `诊断/结果：${visit.diagnosis}` : null,
        visit.treatmentPlan ? `方案：${visit.treatmentPlan}` : null,
        visit.notes
      ]
        .filter(Boolean)
        .join("\n") || "已记录一次就诊。",
      occurredAt: visit.visitDate
    })),
    ...member.healthReports.map((report) => ({
      id: `report-${report.id}`,
      source: "检查报告",
      title: report.title,
      description:
        [report.summary, report.reportText, report.files.length > 0 ? `${report.files.length} 个附件` : null].filter(Boolean).join("\n") ||
        "已上传检查报告。",
      occurredAt: report.reportDate
    })),
    ...member.treatmentEvents.map((event) => ({
      id: `event-${event.id}`,
      source: "治疗事件",
      title: event.title,
      description:
        [
          event.context,
          event.reports.length ? `${event.reports.length} 份报告` : null,
          event.visits.length ? `${event.visits.length} 条就诊` : null,
          event.exams.length ? `${event.exams.length} 条体检` : null,
          event.medications.length ? `${event.medications.length} 条用药` : null
        ]
          .filter(Boolean)
          .join("；") || "已保存治疗事件。",
      occurredAt: event.eventDate
    })),
    ...member.medications.map((medication) => ({
      id: `medication-${medication.id}`,
      source: "用药记录",
      title: medication.medicineName,
      description: [medication.dosage, medication.frequency, medication.notes].filter(Boolean).join(" · ") || "按说明/医嘱",
      occurredAt: medication.startDate
    })),
    ...member.vaccinations.map((vaccination) => ({
      id: `vaccination-${vaccination.id}`,
      source: "疫苗记录",
      title: vaccination.vaccineName,
      description: [vaccination.nextDueDate ? `下次接种：${formatDate(vaccination.nextDueDate)}` : null, vaccination.notes].filter(Boolean).join("\n") || "已接种。",
      occurredAt: vaccination.vaccinationDate
    }))
  ].sort((a, b) => (b.occurredAt?.getTime() ?? 0) - (a.occurredAt?.getTime() ?? 0));

  return (
    <>
      <PageHeader title={member.name} description={`${relationshipLabels[member.relationship]} · ${genderLabels[member.gender]}`} />

      <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <MemberAvatar
                  name={member.name}
                  src={member.avatarFile ? `/api/files/${member.avatarFile.id}` : null}
                  className="h-16 w-16 text-xl"
                />
                <div>
                  <h2 className="text-xl font-semibold">{member.name}</h2>
                  <p className="text-sm text-muted-foreground">{age === null ? "年龄未填写" : `${age} 岁`}</p>
                </div>
              </div>

              <dl className="mt-6 grid gap-4 text-sm">
                <div className="flex items-center gap-3">
                  <Activity className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">血型</span>
                  <span className="ml-auto font-medium">{bloodTypeLabels[member.bloodType]}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Ruler className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">身高</span>
                  <span className="ml-auto font-medium">{member.heightCm ? `${member.heightCm} cm` : "未填写"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Scale className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">体重</span>
                  <span className="ml-auto font-medium">{member.weightKg ? `${member.weightKg} kg` : "未填写"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">联系方式</span>
                  <span className="ml-auto font-medium">{member.phone || "未填写"}</span>
                </div>
              </dl>
            </CardContent>
          </Card>

          <AvatarUploadForm action={avatarAction} />
          <MemberForm action={editAction} member={member} submitLabel="保存资料" />
        </div>

        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Button variant="outline" asChild>
              <Link href={`/members/${member.id}/exams`}>
                <HeartPulse className="h-4 w-4" />
                体检记录
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/members/${member.id}/visits`}>
                <Stethoscope className="h-4 w-4" />
                就诊记录
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/members/${member.id}/reports`}>
                <FileText className="h-4 w-4" />
                检查报告
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/members/${member.id}/vaccinations`}>
                <Syringe className="h-4 w-4" />
                疫苗管理
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/members/${member.id}/medications`}>
                <Pill className="h-4 w-4" />
                用药管理
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/members/${member.id}/ai`}>
                <Sparkles className="h-4 w-4" />
                AI 总结
              </Link>
            </Button>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2">
                <Layers3 className="h-4 w-4 text-primary" />
                健康时间线
              </CardTitle>
              <Button variant="outline" size="sm">
                <Edit3 className="h-4 w-4" />
                {formatDate(member.updatedAt)}
              </Button>
            </CardHeader>
            <CardContent>
              <HealthTimeline entries={healthTimelineEntries} />
            </CardContent>
          </Card>

          <ProfileEntryForm action={profileAction} title="新增结构化健康档案" />
          <ProfileEntryManager memberId={member.id} entries={member.healthProfileEntries} />
        </div>
      </section>
    </>
  );
}
