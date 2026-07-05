import { MemberModuleGateway } from "@/components/members/member-module-gateway";
import { PageHeader } from "@/components/layout/page-header";
import { getMembers } from "@/lib/members/queries";

export default async function MedicationsCenterPage() {
  const members = await getMembers();
  return (
    <>
      <PageHeader title="用药管理" description="选择家庭成员，记录当前用药、剂量、频率和提醒。" />
      <MemberModuleGateway members={members} path="/medications" />
    </>
  );
}
