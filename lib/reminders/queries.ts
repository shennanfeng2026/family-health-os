import { prisma } from "@/lib/db/prisma";

export async function getUpcomingReminders(limit = 20) {
  return prisma.reminder.findMany({
    where: { isCompleted: false },
    orderBy: { remindAt: "asc" },
    take: limit,
    include: { member: true }
  });
}
