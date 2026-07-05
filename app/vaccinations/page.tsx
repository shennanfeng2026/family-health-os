import { MemberModuleGateway } from "@/components/members/member-module-gateway";
import { PageHeader } from "@/components/layout/page-header";
import { getMembers } from "@/lib/members/queries";

export default async function VaccinationsCenterPage() {
  const members = await getMembers();
  return (
    <>
      <PageHeader title="疫苗管理" description="选择家庭成员，记录接种和下次接种提醒。" />
      <MemberModuleGateway members={members} path="/vaccinations" />
    </>
  );
}
