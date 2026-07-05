import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { MedicationForm } from "@/components/medications/medication-form";
import { MedicationImportForm } from "@/components/medications/medication-import-form";
import { MedicationList } from "@/components/medications/medication-list";
import { isAiConfigured } from "@/lib/ai/openai";
import { getMedicationsByMember } from "@/lib/medications/queries";
import { getMemberById } from "@/lib/members/queries";
import { createMedicationRecord, importMedicationsFromFile } from "@/lib/medications/actions";

type MedicationsPageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function MedicationsPage({ params }: MedicationsPageProps) {
  const { memberId } = await params;
  const [member, medications] = await Promise.all([getMemberById(memberId), getMedicationsByMember(memberId)]);

  if (!member) {
    notFound();
  }

  const action = createMedicationRecord.bind(null, member.id);
  const importAction = importMedicationsFromFile.bind(null, member.id);
  const aiEnabled = isAiConfigured();

  return (
    <>
      <PageHeader title={`${member.name} 的用药管理`} description="优先记录药名即可，剂量和频率默认按说明或医嘱；需要提醒时再补充开始时间。" />
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <MedicationList medications={medications} />
        <div className="grid gap-6">
          <MedicationImportForm action={importAction} enabled={aiEnabled} />
          <MedicationForm action={action} />
        </div>
      </section>
    </>
  );
}
