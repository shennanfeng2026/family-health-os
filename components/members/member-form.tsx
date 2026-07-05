"use client";

import { useActionState } from "react";
import type { BloodType, FamilyMember, Gender, Relationship } from "@prisma/client";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { bloodTypeLabels, genderLabels, relationshipLabels } from "@/lib/shared/labels";
import type { MemberActionState } from "@/lib/members/actions";

type MemberFormProps = {
  action: (state: MemberActionState, formData: FormData) => Promise<MemberActionState>;
  member?: FamilyMember;
  submitLabel: string;
};

const genders: Gender[] = ["UNKNOWN", "MALE", "FEMALE", "OTHER"];
const bloodTypes: BloodType[] = ["UNKNOWN", "A", "B", "AB", "O"];
const relationships: Relationship[] = ["SELF", "SPOUSE", "CHILD", "FATHER", "MOTHER", "OTHER"];

function toDateInput(value?: Date | null) {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

export function MemberForm({ action, member, submitLabel }: MemberFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>{member ? "编辑成员资料" : "新增家庭成员"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}

          <div className="grid gap-2">
            <Label htmlFor="name">姓名</Label>
            <Input id="name" name="name" defaultValue={member?.name ?? ""} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="relationship">家庭关系</Label>
              <Select id="relationship" name="relationship" defaultValue={member?.relationship ?? "OTHER"}>
                {relationships.map((relationship) => (
                  <option key={relationship} value={relationship}>
                    {relationshipLabels[relationship]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="gender">性别</Label>
              <Select id="gender" name="gender" defaultValue={member?.gender ?? "UNKNOWN"}>
                {genders.map((gender) => (
                  <option key={gender} value={gender}>
                    {genderLabels[gender]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="birthDate">出生日期</Label>
              <Input id="birthDate" name="birthDate" type="date" defaultValue={toDateInput(member?.birthDate)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bloodType">血型</Label>
              <Select id="bloodType" name="bloodType" defaultValue={member?.bloodType ?? "UNKNOWN"}>
                {bloodTypes.map((bloodType) => (
                  <option key={bloodType} value={bloodType}>
                    {bloodTypeLabels[bloodType]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="heightCm">身高 cm</Label>
              <Input id="heightCm" name="heightCm" type="number" step="0.1" defaultValue={member?.heightCm ?? ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="weightKg">体重 kg</Label>
              <Input id="weightKg" name="weightKg" type="number" step="0.1" defaultValue={member?.weightKg ?? ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">联系方式</Label>
              <Input id="phone" name="phone" defaultValue={member?.phone ?? ""} />
            </div>
          </div>

          <Button className="w-full sm:w-fit" disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "保存中" : submitLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
