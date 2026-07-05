import { prisma } from "@/lib/db/prisma";

export async function getAiSummariesByMember(memberId: string) {
  return prisma.aiHealthSummary.findMany({
    where: { memberId },
    orderBy: { generatedAt: "desc" }
  });
}
