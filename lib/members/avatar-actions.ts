"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { saveUploadedFile } from "@/lib/files/storage";

export type AvatarActionState = {
  error?: string;
};

export async function uploadMemberAvatar(
  memberId: string,
  _: AvatarActionState,
  formData: FormData
): Promise<AvatarActionState> {
  const file = formData.get("avatar");

  if (!(file instanceof File) || file.size === 0) {
    return { error: "请选择头像文件" };
  }

  try {
    const savedFile = await saveUploadedFile(file, "avatars");
    const asset = await prisma.fileAsset.create({
      data: {
        ...savedFile,
        memberId
      }
    });

    await prisma.familyMember.update({
      where: { id: memberId },
      data: { avatarFileId: asset.id }
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "头像上传失败" };
  }

  revalidatePath("/");
  revalidatePath("/members");
  revalidatePath(`/members/${memberId}`);
  return {};
}
