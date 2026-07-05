import Link from "next/link";
import {
  Activity,
  Brain,
  CalendarClock,
  DatabaseBackup,
  FileArchive,
  FileHeart,
  FileText,
  HeartPulse,
  Home,
  Pill,
  ShieldCheck,
  Sparkles,
  Settings,
  Stethoscope,
  Syringe,
  UsersRound
} from "lucide-react";
import { MemberAvatar } from "@/components/members/member-avatar";
import { getMembers } from "@/lib/members/queries";
import { relationshipLabels } from "@/lib/shared/labels";

const navItems = [
  { href: "/", label: "首页", icon: Home },
  { href: "/members", label: "家庭成员", icon: UsersRound },
  { href: "/insurance", label: "保险中心", icon: ShieldCheck },
  { href: "/claims", label: "理赔中心", icon: FileText },
  { href: "/files", label: "文件中心", icon: FileArchive },
  { href: "/reminders", label: "提醒", icon: CalendarClock },
  { href: "/ai", label: "AI分析", icon: Sparkles },
  { href: "/settings/ai", label: "AI设置", icon: Settings },
  { href: "/export", label: "备份导出", icon: DatabaseBackup }
];

const memberModules = [
  { href: "", label: "总览", icon: FileHeart },
  { href: "/exams", label: "体检", icon: HeartPulse },
  { href: "/visits", label: "就诊", icon: Stethoscope },
  { href: "/reports", label: "报告", icon: FileText },
  { href: "/vaccinations", label: "疫苗", icon: Syringe },
  { href: "/medications", label: "用药", icon: Pill },
  { href: "/ai", label: "AI", icon: Brain }
];

export async function AppSidebar() {
  const members = await getMembers();

  return (
    <aside className="sticky top-0 hidden h-screen border-r bg-card md:block">
      <div className="flex h-full flex-col overflow-y-auto px-4 py-5">
        <Link href="/" className="flex items-center gap-3 rounded-md px-2 py-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Activity className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold">Family Life OS</span>
            <span className="text-xs text-muted-foreground">家庭生活操作系统</span>
          </span>
        </Link>

        <nav className="mt-8 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-7 border-t pt-5">
          <div className="px-3 text-xs font-semibold text-muted-foreground">按家庭成员管理</div>
          <div className="mt-3 space-y-3">
            {members.map((member) => (
              <details key={member.id} className="group rounded-md border bg-background open:border-primary/30" open={member.relationship === "SELF"}>
                <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3">
                  <MemberAvatar name={member.name} src={member.avatarFile ? `/api/files/${member.avatarFile.id}` : null} className="h-9 w-9" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{member.name}</span>
                    <span className="text-xs text-muted-foreground">{relationshipLabels[member.relationship]}</span>
                  </span>
                  <span className="text-xs text-muted-foreground group-open:hidden">展开</span>
                  <span className="hidden text-xs text-muted-foreground group-open:inline">收起</span>
                </summary>
                <div className="grid grid-cols-2 gap-1 border-t p-2">
                  {memberModules.map((module) => (
                    <Link
                      key={module.href || "overview"}
                      href={`/members/${member.id}${module.href}`}
                      className="flex items-center gap-2 rounded-md px-2 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <module.icon className="h-3.5 w-3.5" />
                      {module.label}
                    </Link>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
