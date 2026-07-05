"use client";

import { useTransition } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { analyzeInsurancePolicy } from "@/lib/insurance/actions";

export function InsuranceAnalysisButton({ policyId, enabled }: { policyId: string; enabled: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending || !enabled}
      onClick={() => {
        startTransition(async () => {
          await analyzeInsurancePolicy(policyId);
        });
      }}
    >
      <Sparkles className="h-4 w-4" />
      {enabled ? (pending ? "生成中" : "AI 保单摘要") : "未配置 Key"}
    </Button>
  );
}
