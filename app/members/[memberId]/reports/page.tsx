import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ReportForm } from "@/components/reports/report-form";
import { ReportList } from "@/components/reports/report-list";
import { ReportSetAnalysisForm } from "@/components/reports/report-set-analysis-form";
import { TreatmentEventList } from "@/components/reports/treatment-event-list";
import { isAiConfigured } from "@/lib/ai/openai";
import { getMemberById } from "@/lib/members/queries";
import { analyzeReportSet, createHealthReport } from "@/lib/reports/actions";
import { getReportsByMember, getTreatmentEventsByMember } from "@/lib/reports/queries";

type ReportsPageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function MemberReportsPage({ params }: ReportsPageProps) {
  const { memberId } = await params;
  const [member, reports, treatmentEvents] = await Promise.all([
    getMemberById(memberId),
    getReportsByMember(memberId),
    getTreatmentEventsByMember(memberId)
  ]);

  if (!member) {
    notFound();
  }

  const action = createHealthReport.bind(null, member.id);
  const setAnalysisAction = analyzeReportSet.bind(null, member.id);
  const aiEnabled = isAiConfigured();

  return (
    <>
      <PageHeader title={`${member.name} 的检查报告`} description="上传化验单、影像报告、病理报告等文件，按时间线集中管理。" />
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-6">
          <TreatmentEventList events={treatmentEvents} />
          <ReportList reports={reports} aiEnabled={aiEnabled} />
        </div>
        <div className="grid gap-6">
          <ReportSetAnalysisForm reports={reports} enabled={aiEnabled} action={setAnalysisAction} />
          <ReportForm action={action} treatmentEvents={treatmentEvents} />
        </div>
      </section>
    </>
  );
}
