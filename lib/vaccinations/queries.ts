import { prisma } from "@/lib/db/prisma";

export async function getVaccinationsByMember(memberId: string) {
  return prisma.vaccinationRecord.findMany({
    where: { memberId },
    orderBy: [{ nextDueDate: "asc" }, { vaccinationDate: "desc" }]
  });
}
