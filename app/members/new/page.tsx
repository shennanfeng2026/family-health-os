import { MemberForm } from "@/components/members/member-form";
import { PageHeader } from "@/components/layout/page-header";
import { createMember } from "@/lib/members/actions";

export default function NewMemberPage() {
  return (
    <>
      <PageHeader title="新增家庭成员" description="先建立成员基本信息，后续再补充健康档案和体检趋势。" />
      <MemberForm action={createMember} submitLabel="创建成员" />
    </>
  );
}
