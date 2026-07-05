import { InsurancePolicyForm } from "@/components/insurance/insurance-policy-form";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { createInsurancePolicy } from "@/lib/insurance/actions";
import Link from "next/link";

export default function NewInsurancePolicyPage() {
  return (
    <>
      <PageHeader
        title="新增保单"
        description="录入保单基础信息，并上传保单 PDF、条款、截图或缴费记录。"
        action={
          <Button variant="outline" asChild>
            <Link href="/insurance/import">上传解析</Link>
          </Button>
        }
      />
      <InsurancePolicyForm action={createInsurancePolicy} submitLabel="创建保单" />
    </>
  );
}
