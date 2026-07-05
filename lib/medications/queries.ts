import { prisma } from "@/lib/db/prisma";

export async function getMedicationsByMember(memberId: string) {
  return prisma.medicationRecord.findMany({
    where: { memberId },
    orderBy: [{ isActive: "desc" }, { startDate: "desc" }]
  });
}
