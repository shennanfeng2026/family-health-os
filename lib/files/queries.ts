import { prisma } from "@/lib/db/prisma";

export async function getAllFiles() {
  return prisma.fileAsset.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      member: true,
      healthReport: true,
      medicalVisit: true,
      insurancePolicy: true,
      insuranceClaim: true
    }
  });
}
