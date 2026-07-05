import Link from "next/link";
import type { FileAsset, InsurancePolicy } from "@prisma/client";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { insuranceStatusLabels, insuranceTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

type InsurancePolicyListProps = {
  policies: Array<InsurancePolicy & { files: FileAsset[] }>;
};

export function InsurancePolicyList({ policies }: InsurancePolicyListProps) {
  if (policies.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">暂无保单。</CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {policies.map((policy) => (
        <Link key={policy.id} href={`/insurance/${policy.id}`}>
          <Card className="transition-colors hover:border-primary">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="truncate text-base font-semibold">{policy.policyName}</h2>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge>{insuranceTypeLabels[policy.insuranceType]}</Badge>
                        <Badge className="bg-muted text-muted-foreground">{insuranceStatusLabels[policy.status]}</Badge>
                        {policy.files.length > 0 ? <Badge className="bg-muted text-muted-foreground">{policy.files.length} 个文件</Badge> : null}
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground" />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-muted-foreground">被保人</dt>
                      <dd className="font-medium">{policy.insuredPerson || "未填写"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">到期日期</dt>
                      <dd className="font-medium">{formatDate(policy.expiryDate)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">年保费</dt>
                      <dd className="font-medium">{policy.annualPremium ? `¥${policy.annualPremium}` : "未填写"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">保额</dt>
                      <dd className="font-medium">{policy.coverageAmount ? `¥${policy.coverageAmount}` : "未填写"}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
