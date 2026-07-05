import { notFound } from "next/navigation";
import { AiHealthSummaryForm } from "@/components/ai/ai-health-summary";
import { AiSummaryList } from "@/components/ai/ai-summary-list";
import { PageHeader } from "@/components/layout/page-header";
import { isAiConfigured } from "@/lib/ai/openai";
import { createAiHealthSummary } from "@/lib/ai/actions";
import { getAiSummariesByMember } from "@/lib/ai/queries";
import { getMemberById } from "@/lib/members/queries";

type MemberAiPageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function MemberAiPage({ params }: MemberAiPageProps) {
  const { memberId } = await params;
  const [member, summaries] = await Promise.all([getMemberById(memberId), getAiSummariesByMember(memberId)]);

  if (!member) {
    notFound();
  }

  const action = createAiHealthSummary.bind(null, member.id);

  return (
    <>
      <PageHeader title={`${member.name} 的 AI 健康总览`} description="基于健康时间线生成阶段性摘要、风险提示、资料缺口和就医沟通清单。" />
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <AiSummaryList summaries={summaries} />
        <AiHealthSummaryForm action={action} enabled={isAiConfigured()} />
      </section>
    </>
  );
}
