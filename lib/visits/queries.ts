import { prisma } from "@/lib/db/prisma";

export async function getVisitsByMember(memberId: string) {
  return prisma.medicalVisit.findMany({
    where: { memberId },
    orderBy: { visitDate: "desc" },
    include: { files: true }
  });
}
