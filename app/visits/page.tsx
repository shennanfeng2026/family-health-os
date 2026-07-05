import { MemberModuleGateway } from "@/components/members/member-module-gateway";
import { PageHeader } from "@/components/layout/page-header";
import { getMembers } from "@/lib/members/queries";

export default async function VisitsPage() {
  const members = await getMembers();
  return (
    <>
      <PageHeader title="医疗记录" description="选择家庭成员，管理就诊记录、诊断、用药方案和附件。" />
      <MemberModuleGateway members={members} path="/visits" />
    </>
  );
}
