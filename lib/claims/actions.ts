"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { saveUploadedFile } from "@/lib/files/storage";
import { insuranceClaimSchema } from "@/lib/claims/validators";

export type ClaimActionState = {
  error?: string;
};

export async function createInsuranceClaim(_: ClaimActionState, formData: FormData): Promise<ClaimActionState> {
  const parsed = insuranceClaimSchema.safeParse({
    incidentDate: String(formData.get("incidentDate") ?? ""),
    claimantName: String(formData.get("claimantName") ?? ""),
    insuranceCompany: String(formData.get("insuranceCompany") ?? ""),
    insuranceProduct: String(formData.get("insuranceProduct") ?? ""),
    requestedAmount: String(formData.get("requestedAmount") ?? ""),
    paidAmount: String(formData.get("paidAmount") ?? ""),
    notes: String(formData.get("notes") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "理赔信息不完整" };
  }

  try {
    const files = formData.getAll("attachments").filter((value): value is File => value instanceof File && value.size > 0);
    const savedFiles = await Promise.all(files.map((file) => saveUploadedFile(file, "insurance")));

    await prisma.insuranceClaim.create({
      data: {
        ...parsed.data,
        files: {
          create: savedFiles.map((file) => ({
            ...file,
            memberId: "insurance"
          }))
        }
      }
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "理赔档案保存失败" };
  }

  revalidatePath("/claims");
  return {};
}
