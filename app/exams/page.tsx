import { MemberModuleGateway } from "@/components/members/member-module-gateway";
import { PageHeader } from "@/components/layout/page-header";
import { getMembers } from "@/lib/members/queries";

export default async function ExamsCenterPage() {
  const members = await getMembers();
  return (
    <>
      <PageHeader title="体检中心" description="选择家庭成员，录入体检指标并查看趋势图和年度对比。" />
      <MemberModuleGateway members={members} path="/exams" />
    </>
  );
}
