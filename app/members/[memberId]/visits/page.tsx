import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { VisitForm } from "@/components/visits/visit-form";
import { VisitImportForm } from "@/components/visits/visit-import-form";
import { VisitList } from "@/components/visits/visit-list";
import { isAiConfigured } from "@/lib/ai/openai";
import { getMemberById } from "@/lib/members/queries";
import { createMedicalVisit, importMedicalVisitFromFile } from "@/lib/visits/actions";
import { getVisitsByMember } from "@/lib/visits/queries";

type VisitsPageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function VisitsPage({ params }: VisitsPageProps) {
  const { memberId } = await params;
  const [member, visits] = await Promise.all([getMemberById(memberId), getVisitsByMember(memberId)]);

  if (!member) {
    notFound();
  }

  const action = createMedicalVisit.bind(null, member.id);
  const importAction = importMedicalVisitFromFile.bind(null, member.id);
  const aiEnabled = isAiConfigured();

  return (
    <>
      <PageHeader title={`${member.name} 的就诊记录`} description="优先上传病历、处方或就诊截图识别，手动补录作为兜底；原始文件会保存在本地。" />
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <VisitList visits={visits} />
        <div className="grid gap-6">
          <VisitImportForm action={importAction} enabled={aiEnabled} />
          <VisitForm action={action} />
        </div>
      </section>
    </>
  );
}
