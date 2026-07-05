import { PageHeader } from "@/components/layout/page-header";
import { ReportList } from "@/components/reports/report-list";
import { isAiConfigured } from "@/lib/ai/openai";
import { getAllReports } from "@/lib/reports/queries";

export default async function ReportsPage() {
  const reports = await getAllReports();

  return (
    <>
      <PageHeader title="检查报告中心" description="跨家庭成员查看全部本地检查报告。" />
      <ReportList reports={reports} aiEnabled={isAiConfigured()} />
    </>
  );
}
