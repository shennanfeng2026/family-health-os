import Link from "next/link";
import type { FamilyMember, FileAsset, HealthProfileEntry, PhysicalExam } from "@prisma/client";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { MemberAvatar } from "@/components/members/member-avatar";
import { relationshipLabels } from "@/lib/shared/labels";

type GatewayMember = FamilyMember & {
  avatarFile?: FileAsset | null;
  healthProfileEntries?: HealthProfileEntry[];
  physicalExams?: PhysicalExam[];
};

export function MemberModuleGateway({ members, path }: { members: GatewayMember[]; path: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {members.map((member) => (
        <Link key={member.id} href={`/members/${member.id}${path}`}>
          <Card className="transition-colors hover:border-primary">
            <CardContent className="flex items-center gap-4 p-4">
              <MemberAvatar name={member.name} src={member.avatarFile ? `/api/files/${member.avatarFile.id}` : null} />
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">{member.name}</h2>
                <p className="text-sm text-muted-foreground">{relationshipLabels[member.relationship]}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
