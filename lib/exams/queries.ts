import { prisma } from "@/lib/db/prisma";

export async function getExamsByMember(memberId: string) {
  return prisma.physicalExam.findMany({
    where: { memberId },
    orderBy: { examDate: "desc" }
  });
}
