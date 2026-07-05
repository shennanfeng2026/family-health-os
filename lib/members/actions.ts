"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { memberSchema } from "@/lib/members/validators";

export type MemberActionState = {
  error?: string;
};

function formDataToObject(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    gender: String(formData.get("gender") ?? "UNKNOWN"),
    birthDate: String(formData.get("birthDate") ?? ""),
    bloodType: String(formData.get("bloodType") ?? "UNKNOWN"),
    heightCm: String(formData.get("heightCm") ?? ""),
    weightKg: String(formData.get("weightKg") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    relationship: String(formData.get("relationship") ?? "OTHER")
  };
}

export async function createMember(_: MemberActionState, formData: FormData): Promise<MemberActionState> {
  const parsed = memberSchema.safeParse(formDataToObject(formData));

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "成员信息不完整" };
  }

  const member = await prisma.familyMember.create({
    data: parsed.data
  });

  revalidatePath("/");
  revalidatePath("/members");
  redirect(`/members/${member.id}`);
}

export async function updateMember(memberId: string, _: MemberActionState, formData: FormData): Promise<MemberActionState> {
  const parsed = memberSchema.safeParse(formDataToObject(formData));

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "成员信息不完整" };
  }

  await prisma.familyMember.update({
    where: { id: memberId },
    data: parsed.data
  });

  revalidatePath("/");
  revalidatePath("/members");
  revalidatePath(`/members/${memberId}`);
  redirect(`/members/${memberId}`);
}
