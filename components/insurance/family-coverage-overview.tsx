import type { InsurancePolicy } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { insuranceTypeLabels } from "@/lib/shared/labels";

type CoverageOverviewProps = {
  overview: {
    totalCoverage: number;
    annualPremium: number;
    annualExpense: number;
    gaps: string[];
    byPerson: Array<{ person: string; policies: InsurancePolicy[] }>;
  };
};

export function FamilyCoverageOverview({ overview }: CoverageOverviewProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <Metric title="家庭总保额" value={`¥${overview.totalCoverage.toLocaleString("zh-CN")}`} />
        <Metric title="家庭总保费" value={`¥${overview.annualPremium.toLocaleString("zh-CN")}`} />
        <Metric title="年度支出" value={`¥${overview.annualExpense.toLocaleString("zh-CN")}`} />
        <Metric title="保障缺口" value={`${overview.gaps.length} 项`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>家庭保障结构</CardTitle>
        </CardHeader>
        <CardContent>
          {overview.byPerson.length === 0 ? (
            <p className="text-sm text-muted-foreground">暂无保障数据。</p>
          ) : (
            <div className="space-y-5">
              {overview.byPerson.map((group) => (
                <section key={group.person}>
                  <h3 className="font-semibold">{group.person}</h3>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {group.policies.map((policy) => (
                      <div key={policy.id} className="rounded-md border p-3 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge>{insuranceTypeLabels[policy.insuranceType]}</Badge>
                          <span className="font-medium">¥{(policy.coverageAmount ?? 0).toLocaleString("zh-CN")}</span>
                        </div>
                        <p className="mt-2 text-muted-foreground">{policy.policyName}</p>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}
