import { notFound } from "next/navigation";
import { ExamForm } from "@/components/exams/exam-form";
import { ExamImportForm } from "@/components/exams/exam-import-form";
import { ExamTable } from "@/components/exams/exam-table";
import { ExamTrendChart } from "@/components/exams/exam-trend-chart";
import { YearlyComparison } from "@/components/exams/yearly-comparison";
import { PageHeader } from "@/components/layout/page-header";
import { isAiConfigured } from "@/lib/ai/openai";
import { createPhysicalExam, importPhysicalExamFromFile } from "@/lib/exams/actions";
import { getExamsByMember } from "@/lib/exams/queries";
import { getMemberById } from "@/lib/members/queries";

type ExamsPageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function ExamsPage({ params }: ExamsPageProps) {
  const { memberId } = await params;
  const [member, exams] = await Promise.all([getMemberById(memberId), getExamsByMember(memberId)]);

  if (!member) {
    notFound();
  }

  const action = createPhysicalExam.bind(null, member.id);
  const importAction = importPhysicalExamFromFile.bind(null, member.id);
  const aiEnabled = isAiConfigured();

  return (
    <>
      <PageHeader title={`${member.name} 的体检记录`} description="优先上传体检报告识别关键指标，自动计算 BMI，并生成长期趋势图。" />

      <section className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-3">
            <ExamTrendChart exams={exams} metric="bmi" title="BMI 趋势" unit="" />
            <ExamTrendChart exams={exams} metric="weightKg" title="体重趋势" unit="kg" />
            <ExamTrendChart exams={exams} metric="fastingGlucose" title="血糖趋势" unit="" />
          </div>
          <YearlyComparison exams={exams} />
          <ExamTable exams={exams} />
        </div>
        <div className="grid gap-6">
          <ExamImportForm action={importAction} enabled={aiEnabled} />
          <ExamForm action={action} />
        </div>
      </section>
    </>
  );
}
