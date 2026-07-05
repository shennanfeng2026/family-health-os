import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InsuranceAnalysisButton } from "@/components/insurance/insurance-analysis-button";
import { InsuranceFileList } from "@/components/insurance/insurance-file-list";
import { InsurancePolicyForm } from "@/components/insurance/insurance-policy-form";
import { PageHeader } from "@/components/layout/page-header";
import { isAiConfigured } from "@/lib/ai/openai";
import { updateInsurancePolicy } from "@/lib/insurance/actions";
import { getInsurancePolicyById } from "@/lib/insurance/queries";
import { insuranceStatusLabels, insuranceTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

type InsurancePolicyPageProps = {
  params: Promise<{ policyId: string }>;
};

export default async function InsurancePolicyPage({ params }: InsurancePolicyPageProps) {
  const { policyId } = await params;
  const policy = await getInsurancePolicyById(policyId);

  if (!policy) {
    notFound();
  }

  const action = updateInsurancePolicy.bind(null, policy.id);

  return (
    <>
      <PageHeader title={policy.policyName} description={`${insuranceTypeLabels[policy.insuranceType]} · ${insuranceStatusLabels[policy.status]}`} />

      <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>保单摘要</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 text-sm">
                <Row label="保险公司" value={policy.insuranceCompany} />
                <Row label="投保人" value={policy.policyHolder} />
                <Row label="被保人" value={policy.insuredPerson} />
                <Row label="受益人" value={policy.beneficiary} />
                <Row label="保单号" value={policy.policyNumber} />
                <Row label="生效日期" value={formatDate(policy.effectiveDate)} />
                <Row label="到期日期" value={formatDate(policy.expiryDate)} />
                <Row label="缴费方式" value={policy.paymentMethod} />
                <Row label="年保费" value={policy.annualPremium ? `¥${policy.annualPremium}` : undefined} />
                <Row label="保额" value={policy.coverageAmount ? `¥${policy.coverageAmount}` : undefined} />
              </dl>
            </CardContent>
          </Card>

          <InsuranceFileList files={policy.files} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <CardTitle>AI 保单摘要</CardTitle>
              <InsuranceAnalysisButton policyId={policy.id} enabled={isAiConfigured()} />
            </CardHeader>
            <CardContent>
              {policy.aiSummary ? (
                <p className="whitespace-pre-wrap text-sm leading-6">{policy.aiSummary}</p>
              ) : (
                <p className="text-sm text-muted-foreground">上传保单后可生成保障责任、免责条款、等待期等摘要。</p>
              )}
            </CardContent>
          </Card>

          <InsurancePolicyForm action={action} policy={policy} submitLabel="保存保单" />
        </div>
      </section>
    </>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value || "未填写"}</dd>
    </div>
  );
}
