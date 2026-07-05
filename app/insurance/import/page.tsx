import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InsuranceImportForm } from "@/components/insurance/insurance-import-form";
import { PageHeader } from "@/components/layout/page-header";
import { isAiConfigured } from "@/lib/ai/openai";
import { importInsurancePolicyFromFile } from "@/lib/insurance/actions";

export default function ImportInsurancePolicyPage() {
  return (
    <>
      <PageHeader
        title="上传保单解析"
        description="先上传保单文件，系统自动解析并创建保单档案；创建后可进入详情页复核修改。"
        action={
          <Button variant="outline" asChild>
            <Link href="/insurance/new">手动录入</Link>
          </Button>
        }
      />
      <InsuranceImportForm action={importInsurancePolicyFromFile} enabled={isAiConfigured()} />
    </>
  );
}
