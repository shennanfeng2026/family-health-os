import Link from "next/link";
import { Activity, CalendarClock, FileText, Pill, ShieldCheck, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { MemberCard } from "@/components/members/member-card";
import { PageHeader } from "@/components/layout/page-header";
import { getDashboardStats, getMembers } from "@/lib/members/queries";
import { getInsuranceOverview, getInsurancePremiumReminders } from "@/lib/insurance/queries";
import { formatDate } from "@/lib/shared/utils";

export default async function DashboardPage() {
  const [stats, members, insuranceOverview, premiumReminders] = await Promise.all([
    getDashboardStats(),
    getMembers(),
    getInsuranceOverview(),
    getInsurancePremiumReminders(30)
  ]);
  const recentMembers = members.slice(0, 3);

  return (
    <>
      <PageHeader
        title="家庭生活操作系统"
        description="集中管理家庭成员、健康、医疗、体检、保险、理赔和文件。当前为本地单机模式，数据只保存在本机。"
        action={
          <Button asChild>
            <Link href="/members/new">新增成员</Link>
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="家庭成员" value={stats.memberCount} icon={<UsersRound className="h-4 w-4" />} hint="已建立档案的人数" />
        <StatCard
          title="最近体检"
          value={stats.latestExam ? formatDate(stats.latestExam.examDate) : "暂无"}
          icon={<Activity className="h-4 w-4" />}
          hint={stats.latestExam ? stats.latestExam.member.name : "Phase 2 开始录入"}
        />
        <StatCard title="家庭总保额" value={`¥${insuranceOverview.totalCoverage.toLocaleString("zh-CN")}`} icon={<ShieldCheck className="h-4 w-4" />} hint="保障中和已缴清保单" />
        <StatCard title="未来30天" value={stats.upcomingReminderCount + stats.premiumTodoCount} icon={<CalendarClock className="h-4 w-4" />} hint="健康提醒 + 保费事项" />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">最近成员</h2>
            <Button variant="outline" asChild>
              <Link href="/members">查看全部</Link>
            </Button>
          </div>
          <div className="grid gap-4">
            {recentMembers.length > 0 ? (
              recentMembers.map((member) => <MemberCard key={member.id} member={member} />)
            ) : (
              <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">还没有家庭成员，先创建第一个健康档案。</CardContent>
              </Card>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>未来 30 天待处理事项</CardTitle>
            <CardDescription>避免漏缴、漏复查、漏接种</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {premiumReminders.length === 0 ? <p className="text-muted-foreground">暂无保费/续保事项。</p> : null}
            {premiumReminders.map((item) => (
              <div key={item.id} className="rounded-md border p-3">
                <div className="font-medium">{item.title}</div>
                <div className="mt-1 text-muted-foreground">{formatDate(item.dueDate)} · {item.amount ? `¥${item.amount}` : "金额未填"}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </>
  );
}
