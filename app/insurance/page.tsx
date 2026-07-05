import Link from "next/link";
import { Plus, ShieldCheck, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FamilyCoverageOverview } from "@/components/insurance/family-coverage-overview";
import { InsurancePolicyList } from "@/components/insurance/insurance-policy-list";
import { PremiumReminderList } from "@/components/insurance/premium-reminder-list";
import { PageHeader } from "@/components/layout/page-header";
import { getInsuranceOverview, getInsurancePolicies, getInsurancePremiumReminders, getInsuranceStats } from "@/lib/insurance/queries";

export default async function InsurancePage() {
  const [policies, stats, overview, premiumReminders] = await Promise.all([
    getInsurancePolicies(),
    getInsuranceStats(),
    getInsuranceOverview(),
    getInsurancePremiumReminders(30)
  ]);

  return (
    <>
      <PageHeader
        title="保险中心"
        description="集中管理家庭保单、保障状态、缴费信息和保单文件。"
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild>
              <Link href="/insurance/import">
                <UploadCloud className="h-4 w-4" />
                上传解析
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/insurance/new">
                <Plus className="h-4 w-4" />
                手动录入
              </Link>
            </Button>
          </div>
        }
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat title="保单总数" value={stats.policyCount} />
        <Stat title="保障中" value={stats.activeCount} />
        <Stat title="90 天内到期" value={stats.expiringSoonCount} />
      </section>

      <div className="space-y-6">
        <FamilyCoverageOverview overview={overview} />
        <PremiumReminderList reminders={premiumReminders} />
        <InsurancePolicyList policies={policies} />
      </div>
    </>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <ShieldCheck className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}
