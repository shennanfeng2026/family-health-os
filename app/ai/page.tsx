import Link from "next/link";
import { Settings, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { getMembers } from "@/lib/members/queries";

export default async function AiPage() {
  const members = await getMembers();

  return (
    <>
      <PageHeader title="AI分析" description="选择健康总结或家庭保障分析。" />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI 设置</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/settings/ai">
                <Settings className="h-4 w-4" />
                配置模型路由
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>家庭保障分析</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/ai/insurance">
                <ShieldCheck className="h-4 w-4" />
                打开保障分析
              </Link>
            </Button>
          </CardContent>
        </Card>
        {members.map((member) => (
          <Card key={member.id}>
            <CardHeader>
              <CardTitle>{member.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={`/members/${member.id}/ai`}>
                  <Sparkles className="h-4 w-4" />
                  打开健康总结
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
