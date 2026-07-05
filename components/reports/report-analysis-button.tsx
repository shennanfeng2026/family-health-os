"use client";

import { useTransition } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { analyzeHealthReport } from "@/lib/reports/actions";

export function ReportAnalysisButton({ reportId, enabled }: { reportId: string; enabled: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={pending || !enabled}
      onClick={() => {
        startTransition(async () => {
          await analyzeHealthReport(reportId);
        });
      }}
    >
      <Sparkles className="h-4 w-4" />
      {enabled ? (pending ? "解读中" : "AI 解读") : "未配置 Key"}
    </Button>
  );
}
