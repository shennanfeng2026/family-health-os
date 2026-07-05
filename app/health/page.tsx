import { MemberModuleGateway } from "@/components/members/member-module-gateway";
import { PageHeader } from "@/components/layout/page-header";
import { getMembers } from "@/lib/members/queries";

export default async function HealthPage() {
  const members = await getMembers();
  return (
    <>
      <PageHeader title="健康档案" description="选择家庭成员，查看病史、过敏史、手术史、家族病史和长期用药时间轴。" />
      <MemberModuleGateway members={members} path="" />
    </>
  );
}
