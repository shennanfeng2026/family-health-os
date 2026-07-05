"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";

export async function completeReminder(reminderId: string) {
  await prisma.reminder.update({
    where: { id: reminderId },
    data: { isCompleted: true }
  });

  revalidatePath("/");
  revalidatePath("/reminders");
}
