import Link from "next/link";
import { FileArchive, HeartPulse, Home, ShieldCheck, Sparkles, UsersRound } from "lucide-react";

export function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-6 border-t bg-card md:hidden">
      <Link className="flex flex-col items-center justify-center gap-1 text-xs font-medium" href="/">
        <Home className="h-5 w-5" />
        首页
      </Link>
      <Link className="flex flex-col items-center justify-center gap-1 text-xs font-medium" href="/members">
        <UsersRound className="h-5 w-5" />
        成员
      </Link>
      <Link className="flex flex-col items-center justify-center gap-1 text-xs font-medium" href="/insurance">
        <ShieldCheck className="h-5 w-5" />
        保险
      </Link>
      <Link className="flex flex-col items-center justify-center gap-1 text-xs font-medium" href="/exams">
        <HeartPulse className="h-5 w-5" />
        体检
      </Link>
      <Link className="flex flex-col items-center justify-center gap-1 text-xs font-medium" href="/ai">
        <Sparkles className="h-5 w-5" />
        AI
      </Link>
      <Link className="flex flex-col items-center justify-center gap-1 text-xs font-medium" href="/files">
        <FileArchive className="h-5 w-5" />
        文件
      </Link>
    </nav>
  );
}
