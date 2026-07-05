import Link from "next/link";
import type { FamilyMember, FileAsset, HealthProfileEntry, PhysicalExam } from "@prisma/client";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MemberAvatar } from "@/components/members/member-avatar";
import { bloodTypeLabels, genderLabels, relationshipLabels } from "@/lib/shared/labels";
import { calculateAge, formatDate } from "@/lib/shared/utils";

type MemberCardProps = {
  member: FamilyMember & {
    healthProfileEntries?: HealthProfileEntry[];
    physicalExams?: PhysicalExam[];
    avatarFile?: FileAsset | null;
  };
};

export function MemberCard({ member }: MemberCardProps) {
  const age = calculateAge(member.birthDate);
  const latestExam = member.physicalExams?.[0];

  return (
    <Link href={`/members/${member.id}`}>
      <Card className="transition-colors hover:border-primary">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <MemberAvatar name={member.name} src={member.avatarFile ? `/api/files/${member.avatarFile.id}` : null} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="truncate text-base font-semibold">{member.name}</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge>{relationshipLabels[member.relationship]}</Badge>
                    <Badge className="bg-muted text-muted-foreground">{genderLabels[member.gender]}</Badge>
                    <Badge className="bg-muted text-muted-foreground">{bloodTypeLabels[member.bloodType]}</Badge>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground" />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">年龄</dt>
                  <dd className="font-medium">{age === null ? "未填写" : `${age} 岁`}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">最近体检</dt>
                  <dd className="font-medium">{latestExam ? formatDate(latestExam.examDate) : "暂无"}</dd>
                </div>
              </dl>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
