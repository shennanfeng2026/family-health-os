import { InsuranceAnalysisPanel } from "@/components/insurance/insurance-analysis-panel";
import { PageHeader } from "@/components/layout/page-header";
import { isAiConfigured } from "@/lib/ai/openai";
import { getInsuranceOverview } from "@/lib/insurance/queries";
import { FamilyCoverageOverview } from "@/components/insurance/family-coverage-overview";

export default async function InsuranceAiPage() {
  const overview = await getInsuranceOverview();

  return (
    <>
      <PageHeader title="AI 保障分析" description="基于家庭保单档案分析保障结构、缺口和保费支出。" />
      <div className="space-y-6">
        <FamilyCoverageOverview overview={overview} />
        <InsuranceAnalysisPanel enabled={isAiConfigured()} />
      </div>
    </>
  );
}
