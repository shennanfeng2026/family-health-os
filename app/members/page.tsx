import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MemberCard } from "@/components/members/member-card";
import { PageHeader } from "@/components/layout/page-header";
import { getMembers } from "@/lib/members/queries";

export default async function MembersPage() {
  const members = await getMembers();

  return (
    <>
      <PageHeader
        title="家庭成员"
        description="为本人、配偶、子女和父母建立独立健康档案。"
        action={
          <Button asChild>
            <Link href="/members/new">
              <Plus className="h-4 w-4" />
              新增成员
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {members.length > 0 ? (
          members.map((member) => <MemberCard key={member.id} member={member} />)
        ) : (
          <Card className="md:col-span-2">
            <CardContent className="p-6 text-sm text-muted-foreground">暂无成员。</CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
