import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { VaccinationForm } from "@/components/vaccinations/vaccination-form";
import { VaccinationImportForm } from "@/components/vaccinations/vaccination-import-form";
import { VaccinationList } from "@/components/vaccinations/vaccination-list";
import { isAiConfigured } from "@/lib/ai/openai";
import { getMemberById } from "@/lib/members/queries";
import { createVaccinationRecord, importVaccinationsFromFile } from "@/lib/vaccinations/actions";
import { getVaccinationsByMember } from "@/lib/vaccinations/queries";

type VaccinationsPageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function VaccinationsPage({ params }: VaccinationsPageProps) {
  const { memberId } = await params;
  const [member, vaccinations] = await Promise.all([getMemberById(memberId), getVaccinationsByMember(memberId)]);

  if (!member) {
    notFound();
  }

  const action = createVaccinationRecord.bind(null, member.id);
  const importAction = importVaccinationsFromFile.bind(null, member.id);
  const aiEnabled = isAiConfigured();

  return (
    <>
      <PageHeader title={`${member.name} 的疫苗管理`} description="优先上传接种本或疫苗截图识别，少量缺漏再手动补录；下次接种日期会自动生成提醒。" />
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <VaccinationList vaccinations={vaccinations} />
        <div className="grid gap-6">
          <VaccinationImportForm action={importAction} enabled={aiEnabled} />
          <VaccinationForm action={action} />
        </div>
      </section>
    </>
  );
}
