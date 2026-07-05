"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { healthProfileEntrySchema } from "@/lib/health-profile/validators";

export type HealthProfileActionState = {
  error?: string;
  success?: string;
};

export async function createHealthProfileEntry(
  memberId: string,
  _: HealthProfileActionState,
  formData: FormData
): Promise<HealthProfileActionState> {
  const parsed = healthProfileEntrySchema.safeParse({
    type: String(formData.get("type") ?? "OTHER"),
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    occurredAt: String(formData.get("occurredAt") ?? ""),
    approximateTime: String(formData.get("approximateTime") ?? ""),
    certainty: String(formData.get("certainty") ?? "UNCERTAIN"),
    source: String(formData.get("source") ?? "UNKNOWN"),
    timePrecision: String(formData.get("timePrecision") ?? "UNKNOWN"),
    severity: String(formData.get("severity") ?? "UNKNOWN"),
    frequency: String(formData.get("frequency") ?? "UNKNOWN"),
    relatedPeople: String(formData.get("relatedPeople") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "健康档案信息不完整" };
  }

  await prisma.healthProfileEntry.create({
    data: {
      ...parsed.data,
      memberId
    }
  });

  revalidatePath("/");
  revalidatePath("/members");
  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/profile`);

  return {};
}

export async function updateHealthProfileEntry(
  memberId: string,
  entryId: string,
  _: HealthProfileActionState,
  formData: FormData
): Promise<HealthProfileActionState> {
  const parsed = healthProfileEntrySchema.safeParse({
    type: String(formData.get("type") ?? "OTHER"),
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    occurredAt: String(formData.get("occurredAt") ?? ""),
    approximateTime: String(formData.get("approximateTime") ?? ""),
    certainty: String(formData.get("certainty") ?? "UNCERTAIN"),
    source: String(formData.get("source") ?? "UNKNOWN"),
    timePrecision: String(formData.get("timePrecision") ?? "UNKNOWN"),
    severity: String(formData.get("severity") ?? "UNKNOWN"),
    frequency: String(formData.get("frequency") ?? "UNKNOWN"),
    relatedPeople: String(formData.get("relatedPeople") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "健康档案信息不完整" };
  }

  try {
    await prisma.healthProfileEntry.update({
      where: {
        id: entryId,
        memberId
      },
      data: parsed.data
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "健康档案更新失败" };
  }

  revalidateHealthProfile(memberId);
  return { success: "健康档案已更新" };
}

export async function deleteHealthProfileEntry(memberId: string, entryId: string): Promise<HealthProfileActionState> {
  try {
    await prisma.healthProfileEntry.delete({
      where: {
        id: entryId,
        memberId
      }
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "健康档案删除失败" };
  }

  revalidateHealthProfile(memberId);
  return { success: "健康档案已删除" };
}

function revalidateHealthProfile(memberId: string) {
  revalidatePath("/");
  revalidatePath("/members");
  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/profile`);
  revalidatePath(`/members/${memberId}/ai`);
}
